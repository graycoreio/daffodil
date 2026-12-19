import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsLoadConfig } from './load-config';
import { DaffDocsWatcher } from './watch';
import { daffDocsCreateCompiler } from '../pipeline/compile';
import type { DaffDocsBuildResult } from '../pipeline/compile';

/**
 * The import of a builder of the compiler as `builder`, by the folder of the builder, for a config that a test writes.
 * A builder that loads as CommonJS, as it does when the CLI runs with tsx, has its exports in `default`.
 */
const importBuilder = (name: 'markdown' | 'typescript-api'): string => {
  const exported = name === 'markdown' ? 'daffDocsMarkdownBuilder' : 'daffDocsTypeScriptApiBuilder';
  const file = JSON.stringify(new URL(`../builders/${name}/builder.ts`, import.meta.url).href);
  return `import * as module from ${file};\nconst builder = module.${exported} ?? module.default.${exported};\n`;
};

type WatchEvent = { type: 'build'; result: DaffDocsBuildResult } | { type: 'error'; error: unknown };

describe('compiler.watch', () => {
  let root: string;
  let watcher: DaffDocsWatcher | undefined;
  let events: Array<WatchEvent>;
  let waiting: ((event: WatchEvent) => void) | undefined;

  const record = (event: WatchEvent) => {
    if (waiting) {
      const resolve = waiting;
      waiting = undefined;
      resolve(event);
    } else {
      events.push(event);
    }
  };

  const options = {
    onBuild: (result: DaffDocsBuildResult) => record({ type: 'build', result }),
    onError: (error: unknown) => record({ type: 'error', error }),
  };

  /**
   * Resolves with the next build or error, or rejects if none comes in time.
   */
  const nextEvent = (timeoutMs = 3000): Promise<WatchEvent> => {
    const queued = events.shift();
    if (queued) {
      return Promise.resolve(queued);
    }
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        waiting = undefined;
        reject(new Error(`No build or error within ${timeoutMs}ms`));
      }, timeoutMs);
      waiting = (event) => {
        clearTimeout(timeout);
        resolve(event);
      };
    });
  };

  /**
   * Resolves with the events that came in the given time.
   */
  const eventsWithin = async (ms: number): Promise<Array<WatchEvent>> => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    return events.splice(0);
  };

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-watch-'));
    fs.mkdirSync(path.join(root, 'docs/guides'), { recursive: true });
    events = [];
    waiting = undefined;
    watcher = undefined;
  });

  afterEach(async () => {
    await watcher?.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should report the first build before it resolves', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');

    watcher = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    }).watch(options);

    expect(events.length).toEqual(1);
    const event = await nextEvent();
    expect(event.type).toEqual('build');
    expect(event.type === 'build' && event.result.written).toEqual(['guides/drivers.json']);
  });

  it('should build once when a file changes, and only write that file', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
    fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');
    watcher = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    }).watch(options);
    await nextEvent();

    fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n\nMore text.\n');
    const event = await nextEvent();

    expect(event.type === 'build' && event.result.written).toEqual(['guides/state.json']);
    expect(event.type === 'build' && event.result.stats.extracted).toEqual(1);
    expect(await eventsWithin(300)).toEqual([]);
  });

  it('should build when a file is added', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
    watcher = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    }).watch(options);
    await nextEvent();

    fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');
    const event = await nextEvent();

    expect(event.type === 'build' && event.result.written).toEqual(['guides/state.json']);
    expect(fs.existsSync(path.join(root, 'dist/guides/state.json'))).toBe(true);
  });

  it('should not build when a file with another extension changes', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
    watcher = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    }).watch(options);
    await nextEvent();

    fs.writeFileSync(path.join(root, 'docs/guides/drivers.ts'), 'export const drivers = 1;\n');

    expect(await eventsWithin(300)).toEqual([]);
  });

  it('should build when a file outside the collections that a plugin watches changes', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
    fs.writeFileSync(path.join(root, 'symbols.json'), '{}');
    let setups = 0;
    watcher = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
      plugins: [{
        name: 'symbols',
        setup: () => {
          setups++;
        },
        watch: () => ['symbols.json'],
      }],
    }).watch(options);
    await nextEvent();

    fs.writeFileSync(path.join(root, 'symbols.json'), '{"DaffCart":"/api/DaffCart"}');
    const event = await nextEvent();

    expect(event.type).toEqual('build');
    expect(setups).toEqual(2);
  });

  it('should report a failed build and build again after a fix', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
    watcher = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    }).watch(options);
    await nextEvent();

    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), 'No title here.\n');
    const failed = await nextEvent();
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\nFixed.\n');
    const fixed = await nextEvent();

    expect(failed.type === 'error' && String(failed.error)).toContain('/docs/guides/drivers.md is missing a title');
    expect(fixed.type === 'build' && fixed.result.written).toEqual(['guides/drivers.json']);
  });

  it('should keep watching if the first build fails', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), 'No title here.\n');
    watcher = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    }).watch(options);
    const failed = await nextEvent();

    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
    const fixed = await nextEvent();

    expect(failed.type).toEqual('error');
    expect(fixed.type === 'build' && fixed.result.written).toEqual(['guides/drivers.json']);
  });

  it('should reuse the work of an earlier build of the compiler', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
    const compiler = daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    });
    await compiler.build();

    watcher = await compiler.watch(options);

    expect(await nextEvent()).toMatchObject({ type: 'build', result: { written: [], stats: { files: 1, extracted: 0, rendered: 0 }}});
  });

  it('should fail to build or watch again while it watches, and allow both after it is closed', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
    const compiler = daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    });

    const starting = compiler.watch(options);
    await expect(compiler.build()).rejects.toThrowError('The compiler is watching the docs');
    watcher = await starting;
    await expect(compiler.build()).rejects.toThrowError('The compiler is watching the docs');
    await expect(compiler.watch(options)).rejects.toThrowError('The compiler is already watching the docs');

    await watcher.close();
    expect((await compiler.build()).stats.files).toEqual(1);
    watcher = await compiler.watch(options);
  });

  it('should not build after it is closed', async () => {
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
    watcher = await daffDocsCreateCompiler({
      root,
      outDir: 'dist',
      collections: [{ name: 'guides', base: 'docs/guides', include: ['**/*.md']}],
    }).watch(options);
    await nextEvent();

    await watcher.close();
    fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\nMore text.\n');

    expect(await eventsWithin(300)).toEqual([]);
    expect(fs.readFileSync(path.join(root, 'dist/guides/drivers.json'), 'utf8')).not.toContain('More text.');
  });

  describe('when the docs are up to date', () => {
    it('should report the skipped first build, then fill its caches without a report, so that a change is built incrementally', async () => {
      fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');
      fs.writeFileSync(
        path.join(root, 'docs.config.mjs'),
        importBuilder('markdown') + `export default { root: ${JSON.stringify(root)}, outDir: 'dist', trees: [{ path: '/guides', sources: [{ builder, source: 'docs/guides' }] }] };\n`,
      );
      const config = await daffDocsLoadConfig(undefined, root);
      await daffDocsCreateCompiler(config).build();

      watcher = await daffDocsCreateCompiler(config).watch(options);
      const first = await nextEvent();
      expect(first.type === 'build' && first.result.upToDate).toBe(true);
      expect(await eventsWithin(500)).toEqual([]);

      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n\nMore text.\n');
      const event = await nextEvent();

      expect(event.type === 'build' && event.result.written).toEqual(['guides/state.json', 'guides/search-index/state.json']);
      expect(event.type === 'build' && event.result.stats.extracted).toEqual(1);
    });

    it('should build a change that comes in while it fills its caches', async () => {
      fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(
        path.join(root, 'docs.config.mjs'),
        importBuilder('markdown') + `export default { root: ${JSON.stringify(root)}, outDir: 'dist', trees: [{ path: '/guides', sources: [{ builder, source: 'docs/guides' }] }] };\n`,
      );
      const config = await daffDocsLoadConfig(undefined, root);
      await daffDocsCreateCompiler(config).build();

      watcher = await daffDocsCreateCompiler(config).watch(options);
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\nMore text.\n');
      await nextEvent();
      const event = await nextEvent();

      expect(event.type === 'build' && event.result.written).toEqual(['guides/drivers.json', 'guides/search-index/drivers.json']);
      expect(fs.readFileSync(path.join(root, 'dist/guides/drivers.json'), 'utf8')).toContain('More text.');
      // the watcher also sees the change if the first build after it already read it, and then builds again without a difference
      expect((await eventsWithin(300)).flatMap((later) => later.type === 'build' ? later.result.written : [later.error])).toEqual([]);
    });

    it('should build first when asked to', async () => {
      fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(
        path.join(root, 'docs.config.mjs'),
        importBuilder('markdown') + `export default { root: ${JSON.stringify(root)}, outDir: 'dist', trees: [{ path: '/guides', sources: [{ builder, source: 'docs/guides' }] }] };\n`,
      );
      const config = await daffDocsLoadConfig(undefined, root);
      await daffDocsCreateCompiler(config).build();

      watcher = await daffDocsCreateCompiler(config, { force: true }).watch(options);
      const first = await nextEvent();

      expect(first.type === 'build' && first.result.upToDate).toBe(false);
      expect(await eventsWithin(300)).toEqual([]);
    });
  });

  describe('when it watches after something else', () => {
    it('should build a change that came in before it watched, and only report that build if it differs', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n');
      fs.writeFileSync(
        path.join(root, 'docs.config.mjs'),
        importBuilder('markdown') + `export default { root: ${JSON.stringify(root)}, outDir: 'dist', trees: [{ path: '/guides', sources: [{ builder, source: 'docs/guides' }] }] };\n`,
      );
      const config = await daffDocsLoadConfig(undefined, root);
      let served: () => void = () => undefined;

      const watching = daffDocsCreateCompiler(config).watch({ ...options, watchAfter: new Promise<void>((resolve) => {
        served = resolve;
      }) });
      const first = await nextEvent();
      expect(first.type === 'build' && first.result.upToDate).toBe(false);
      fs.writeFileSync(path.join(root, 'docs/guides/state.md'), '# State\n\nMore text.\n');
      served();
      watcher = await watching;
      const event = await nextEvent();

      expect(event.type === 'build' && event.result.written).toEqual(['guides/state.json', 'guides/search-index/state.json']);
      expect(await eventsWithin(300)).toEqual([]);
    });

    it('should not report the build after it watched when nothing changed', async () => {
      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n');
      fs.writeFileSync(
        path.join(root, 'docs.config.mjs'),
        importBuilder('markdown') + `export default { root: ${JSON.stringify(root)}, outDir: 'dist', trees: [{ path: '/guides', sources: [{ builder, source: 'docs/guides' }] }] };\n`,
      );
      const config = await daffDocsLoadConfig(undefined, root);

      watcher = await daffDocsCreateCompiler(config).watch({ ...options, watchAfter: Promise.resolve() });
      const first = await nextEvent();
      expect(first.type === 'build' && first.result.written).toContain('guides/drivers.json');
      expect(await eventsWithin(500)).toEqual([]);

      fs.writeFileSync(path.join(root, 'docs/guides/drivers.md'), '# Drivers\n\nMore text.\n');
      const event = await nextEvent();
      expect(event.type === 'build' && event.result.stats.extracted).toEqual(1);
    });
  });
});
