import * as fs from 'node:fs';
import { createRequire } from 'node:module';
import * as os from 'node:os';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import type { DaffDocsBuildResult } from '@daffodil/docs-compiler';

import {
  daffDocsStartDocsWorker,
  type DaffDocsThread,
  daffDocsWorkerFile,
} from './docs-thread.ts';

/**
 * The import of the built markdown builder as `builder`, for a config that a test writes.
 * The CommonJS build of the builder has its exports in `default` when a config imports it.
 */
const importBuilder = (name: 'markdown'): string => {
  const file = createRequire(path.join(process.cwd(), 'index.js')).resolve(`@daffodil/docs-compiler/${name}`);
  return `import * as module from ${JSON.stringify(pathToFileURL(file).href)};\nconst builder = module.daffDocsMarkdownBuilder ?? module.default.daffDocsMarkdownBuilder;\n`;
};

// these tests run the worker from its sources, with the built compiler that the test target builds first
describe('daffDocsStartDocsWorker', () => {
  let root: string;
  let docs: DaffDocsThread | undefined;
  let builds: Array<DaffDocsBuildResult>;
  let errors: Array<string>;
  let notices: Array<string>;
  const events = {
    onBuild: (result: DaffDocsBuildResult) => builds.push(result),
    onError: (message: string) => errors.push(message),
    onReload: () => notices.push('reload'),
    onNotice: (level: 'info' | 'warn', message: string) => notices.push(`${level}: ${message}`),
  };

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-worker-'));
    builds = [];
    errors = [];
    notices = [];
    docs = undefined;
  });

  afterEach(async () => {
    await docs?.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('runs the worker from the file next to it', () => {
    expect(path.basename(daffDocsWorkerFile())).toEqual('docs-worker.ts');
    expect(fs.existsSync(daffDocsWorkerFile())).toBe(true);
  });

  it('loads the config in the worker, reports its folders and its builds, and watches the sources', async () => {
    fs.mkdirSync(path.join(root, 'docs'));
    fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nSome text.\n');
    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
    );

    docs = daffDocsStartDocsWorker({ file: 'docs.config.mjs', cwd: root, workspaceRoot: root }, events);

    expect(await docs.config).toEqual({ outDir: path.join(root, 'out'), routesFile: 'docs/renderableRoutes.txt' });
    await expect.poll(() => builds.length, { timeout: 10_000 }).toEqual(1);
    expect(builds[0].upToDate).toBe(false);
    expect(builds[0].written.length).toBeGreaterThan(0);
    // a change before the app is served is built once it is
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nOther text.\n');
    docs.served();
    await expect.poll(() => builds.length, { timeout: 10_000 }).toEqual(2);
    expect(builds[1].written.some((file) => file.endsWith('a.json'))).toBe(true);

    // wait for the watcher, whose scan of the files takes a moment
    await new Promise((resolve) => setTimeout(resolve, 500));
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nMore text.\n');
    await expect.poll(() => builds.length, { timeout: 10_000 }).toEqual(3);
    expect(builds[2].stats.extracted).toEqual(1);
    expect(errors).toEqual([]);
  }, 30_000);

  it('skips the first build when the docs are up to date', async () => {
    fs.mkdirSync(path.join(root, 'docs'));
    fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nSome text.\n');
    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
    );
    const first = daffDocsStartDocsWorker({ file: 'docs.config.mjs', cwd: root, workspaceRoot: root }, events);
    await expect.poll(() => builds.length, { timeout: 10_000 }).toEqual(1);
    await first.close();

    docs = daffDocsStartDocsWorker({ file: 'docs.config.mjs', cwd: root, workspaceRoot: root }, events);
    docs.served();

    await expect.poll(() => builds.length, { timeout: 10_000 }).toEqual(2);
    expect(builds[1].upToDate).toBe(true);
    // the build that fills the caches writes nothing, so it is not reported
    await new Promise((resolve) => setTimeout(resolve, 1000));
    expect(builds.length).toEqual(2);
    expect(errors).toEqual([]);
  }, 30_000);

  it('reports a config that can not be loaded', async () => {
    docs = daffDocsStartDocsWorker({ file: 'missing.config.mjs', cwd: root, workspaceRoot: root }, events);

    await expect(docs.config).rejects.toThrow('Config file not found');
    expect(errors).toEqual([`Config file not found: ${path.join(root, 'missing.config.mjs')}`]);
  }, 30_000);

  it('reloads the config and builds the docs again when the config file changes', async () => {
    fs.mkdirSync(path.join(root, 'docs'));
    fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nSome text.\n');
    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
    );
    docs = daffDocsStartDocsWorker({ file: 'docs.config.mjs', cwd: root, workspaceRoot: root }, events);
    docs.served();
    await expect.poll(() => builds.length, { timeout: 10_000 }).toEqual(1);
    expect(fs.existsSync(path.join(root, 'out/docs/a.json'))).toBe(true);

    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/guides\', sources: [{ builder, source: \'docs\' }] }] };\n',
    );

    await expect.poll(() => fs.existsSync(path.join(root, 'out/guides/a.json')), { timeout: 10_000 }).toBe(true);
    // the build removes the files that the old config wrote after it writes the new ones
    await expect.poll(() => fs.existsSync(path.join(root, 'out/docs/a.json')), { timeout: 10_000 }).toBe(false);
    expect(notices).toEqual(['reload']);
    expect(errors).toEqual([]);

    // the new worker watches the sources
    await new Promise((resolve) => setTimeout(resolve, 500));
    const count = builds.length;
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nOther text.\n');
    await expect.poll(() => builds.length, { timeout: 10_000 }).toBeGreaterThan(count);
    expect(fs.readFileSync(path.join(root, 'out/guides/a.json'), 'utf8')).toContain('Other text.');
  }, 30_000);

  it('reloads the config when a module that it imports changes, and watches a module that it starts to import', async () => {
    fs.mkdirSync(path.join(root, 'docs'));
    fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nSome text.\n');
    fs.writeFileSync(path.join(root, 'path.mjs'), 'export const docsPath = \'/docs\';\n');
    fs.writeFileSync(path.join(root, 'other-path.mjs'), 'export const docsPath = \'/other\';\n');
    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      'import { docsPath } from \'./path.mjs\';\n'
      + importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: docsPath, sources: [{ builder, source: \'docs\' }] }] };\n',
    );
    docs = daffDocsStartDocsWorker({ file: 'docs.config.mjs', cwd: root, workspaceRoot: root }, events);
    docs.served();
    await expect.poll(() => builds.length, { timeout: 10_000 }).toEqual(1);

    fs.writeFileSync(path.join(root, 'path.mjs'), 'export const docsPath = \'/guides\';\n');
    await expect.poll(() => fs.existsSync(path.join(root, 'out/guides/a.json')), { timeout: 10_000 }).toBe(true);

    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      'import { docsPath } from \'./other-path.mjs\';\n'
      + importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: docsPath, sources: [{ builder, source: \'docs\' }] }] };\n',
    );
    await expect.poll(() => fs.existsSync(path.join(root, 'out/other/a.json')), { timeout: 10_000 }).toBe(true);

    fs.writeFileSync(path.join(root, 'other-path.mjs'), 'export const docsPath = \'/moved\';\n');
    await expect.poll(() => fs.existsSync(path.join(root, 'out/moved/a.json')), { timeout: 10_000 }).toBe(true);
    expect(errors).toEqual([]);
  }, 30_000);

  it('keeps the docs of the last config that loaded when the config breaks, and reloads it once it is fixed', async () => {
    fs.mkdirSync(path.join(root, 'docs'));
    fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nSome text.\n');
    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
    );
    docs = daffDocsStartDocsWorker({ file: 'docs.config.mjs', cwd: root, workspaceRoot: root }, events);
    docs.served();
    await expect.poll(() => builds.length, { timeout: 10_000 }).toEqual(1);

    fs.writeFileSync(path.join(root, 'docs.config.mjs'), 'export default { root: \'.\', outDir: \'out\', trees: [{\n');
    await expect.poll(() => errors.length, { timeout: 10_000 }).toEqual(1);
    expect(notices).toEqual([
      'reload',
      'warn: The docs keep the last config that loaded until it loads again.',
    ]);
    // the old worker still watches the sources
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nOther text.\n');
    await expect.poll(() => fs.readFileSync(path.join(root, 'out/docs/a.json'), 'utf8'), { timeout: 10_000 }).toContain('Other text.');

    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/guides\', sources: [{ builder, source: \'docs\' }] }] };\n',
    );
    await expect.poll(() => fs.existsSync(path.join(root, 'out/guides/a.json')), { timeout: 10_000 }).toBe(true);
    expect(errors.length).toEqual(1);
  }, 30_000);

  it('does not apply a config whose outDir changed, and says to restart', async () => {
    fs.mkdirSync(path.join(root, 'docs'));
    fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nSome text.\n');
    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
    );
    docs = daffDocsStartDocsWorker({ file: 'docs.config.mjs', cwd: root, workspaceRoot: root }, events);
    docs.served();
    await expect.poll(() => builds.length, { timeout: 10_000 }).toEqual(1);

    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      importBuilder('markdown') + 'export default { root: \'.\', outDir: \'other-out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
    );

    await expect.poll(() => notices.length, { timeout: 10_000 }).toEqual(2);
    expect(notices[1]).toEqual('warn: The outDir of the docs config changed from out to other-out. Restart to serve the docs from there.');
    // the old worker keeps the docs in the old folder
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nOther text.\n');
    await expect.poll(() => fs.readFileSync(path.join(root, 'out/docs/a.json'), 'utf8'), { timeout: 10_000 }).toContain('Other text.');
    expect(fs.existsSync(path.join(root, 'other-out'))).toBe(false);
    expect(errors).toEqual([]);
  }, 30_000);

  it('starts the docs once a config that was not found is created', async () => {
    fs.mkdirSync(path.join(root, 'docs'));
    fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 3 }\n');
    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nSome text.\n');
    docs = daffDocsStartDocsWorker({ file: 'docs.config.mjs', cwd: root, workspaceRoot: root }, events);
    docs.served();
    await expect(docs.config).rejects.toThrow('Config file not found');
    // wait for the watcher of the config file
    await new Promise((resolve) => setTimeout(resolve, 500));

    fs.writeFileSync(
      path.join(root, 'docs.config.mjs'),
      importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
    );

    await expect.poll(() => fs.existsSync(path.join(root, 'out/docs/a.json')), { timeout: 10_000 }).toBe(true);
  }, 30_000);
});
