import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import { createRequire } from 'node:module';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  fileURLToPath,
  pathToFileURL,
} from 'node:url';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { DAFF_DOCS_FINGERPRINT_FILE } from './fingerprint';
import { daffDocsCreateCompiler } from '../pipeline/compile';
import { daffDocsLoadConfig } from '../watch/load-config';

/**
 * Writes files, by their paths relative to the root.
 */
const write = (root: string, files: Record<string, string>): void => {
  Object.entries(files).forEach(([file, content]) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content);
  });
};

const CLI = fileURLToPath(new URL('../cli.ts', import.meta.url));
const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;

/**
 * The import of a builder of the compiler as `builder`, by the folder of the builder, for a config that a test writes.
 * A builder that loads as CommonJS, as it does when the CLI runs with tsx, has its exports in `default`.
 */
const importBuilder = (name: 'markdown' | 'typescript-api'): string => {
  const exported = name === 'markdown' ? 'daffDocsMarkdownBuilder' : 'daffDocsTypeScriptApiBuilder';
  const file = JSON.stringify(new URL(`../builders/${name}/builder.ts`, import.meta.url).href);
  return `import * as module from ${file};\nconst builder = module.${exported} ?? module.default.${exported};\n`;
};

describe('the fingerprint of a build', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-fingerprint-'));
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('should skip a build when no input changed, and return what the build that wrote the docs returned', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);

    const first = await daffDocsCreateCompiler(config).build();
    const second = await daffDocsCreateCompiler(config).build();

    expect(first.upToDate).toBe(false);
    expect(fs.existsSync(path.join(root, 'out', DAFF_DOCS_FINGERPRINT_FILE))).toBe(true);
    expect(second.upToDate).toBe(true);
    expect(second.written).toEqual([]);
    expect(second.removed).toEqual([]);
    expect(second.files).toEqual(first.files);
    expect(second.stats.outputs).toEqual(first.stats.outputs);
  });

  it('should skip a build when an input was touched without a change to its content', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    const later = new Date(Date.now() + 60_000);
    fs.utimesSync(path.join(root, 'docs/a.md'), later, later);
    fs.utimesSync(path.join(root, 'package-lock.json'), later, later);

    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(true);
  });

  it('should replay the warnings of the build that wrote the docs', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSee [nowhere](/docs/nowhere).\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);

    const first = await daffDocsCreateCompiler(config).build();
    const second = await daffDocsCreateCompiler(config).build();

    expect(first.warnings.length).toBeGreaterThan(0);
    expect(second.upToDate).toBe(true);
    expect(second.warnings).toEqual(first.warnings);
  });

  it('should build when a markdown file changed and kept its size', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();
    const stat = fs.statSync(path.join(root, 'docs/a.md'));

    fs.writeFileSync(path.join(root, 'docs/a.md'), '# A\n\nSome test.\n');
    fs.utimesSync(path.join(root, 'docs/a.md'), stat.atime, stat.mtime);
    const result = await daffDocsCreateCompiler(config).build();

    expect(result.upToDate).toBe(false);
    expect(result.written.length).toBeGreaterThan(0);
  });

  it('should build when a TypeScript source of the API docs changed', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('typescript-api') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/api\', sources: [{ builder, source: \'libs/*\' }] }] };\n',
      'libs/greeting/package.json': '{ "name": "@example/greeting" }\n',
      'libs/greeting/src/index.ts': '/**\n * Says hi.\n */\nexport const hi = 1;\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();
    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(true);

    fs.writeFileSync(path.join(root, 'libs/greeting/src/index.ts'), '/**\n * Says ho.\n */\nexport const hi = 1;\n');
    const result = await daffDocsCreateCompiler(config).build();

    expect(result.upToDate).toBe(false);
    expect(result.written.length).toBeGreaterThan(0);
  });

  it('should build when a file that a glob of a source matches was added', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    write(root, { 'docs/b.md': '# B\n\nMore text.\n' });
    const result = await daffDocsCreateCompiler(config).build();

    expect(result.upToDate).toBe(false);
    expect(result.stats.files).toEqual(2);
  });

  it('should build when an input was removed', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
      'docs/b.md': '# B\n\nMore text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    fs.rmSync(path.join(root, 'docs/b.md'));
    const result = await daffDocsCreateCompiler(config).build();

    expect(result.upToDate).toBe(false);
    expect(result.removed.length).toBeGreaterThan(0);
  });

  it('should build when the lockfile changed', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    fs.writeFileSync(path.join(root, 'package-lock.json'), '{ "lockfileVersion": 2 }\n');

    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(false);
  });

  it('should build every time when there is no lockfile', async () => {
    write(root, {
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(false);
    expect(fs.existsSync(path.join(root, 'out', DAFF_DOCS_FINGERPRINT_FILE))).toBe(false);
  });

  it('should build when the compiler changed', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    const file = path.join(root, 'out', DAFF_DOCS_FINGERPRINT_FILE);
    const fingerprint = JSON.parse(fs.readFileSync(file, 'utf8'));
    fs.writeFileSync(file, JSON.stringify({ ...fingerprint, compiler: { ...fingerprint.compiler, code: 'another build of the compiler' }}));

    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(false);
  });

  it('should build when an option of the config changed', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    expect((await daffDocsCreateCompiler({ ...config, deadLinks: 'ignore' }).build()).upToDate).toBe(false);
  });

  it('should build when an output is missing or was changed', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    const [output] = (await daffDocsCreateCompiler(config).build()).written;
    const content = fs.readFileSync(path.join(root, 'out', output), 'utf8');

    fs.rmSync(path.join(root, 'out', output));
    expect((await daffDocsCreateCompiler(config).build()).written).toEqual([output]);

    fs.writeFileSync(path.join(root, 'out', output), content.replace('Some text', 'Hand edit'));
    expect((await daffDocsCreateCompiler(config).build()).written).toEqual([output]);
    expect(fs.readFileSync(path.join(root, 'out', output), 'utf8')).toEqual(content);
  });

  it('should build when the fingerprint can not be read, and save a new one', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    fs.writeFileSync(path.join(root, 'out', DAFF_DOCS_FINGERPRINT_FILE), '{ "format": 1, "files": ');
    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(false);

    fs.writeFileSync(path.join(root, 'out', DAFF_DOCS_FINGERPRINT_FILE), '{ "format": 0 }');
    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(false);
    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(true);
  });

  it('should build when asked to, even when the docs are up to date', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    expect((await daffDocsCreateCompiler(config, { force: true }).build()).upToDate).toBe(false);
  });

  it('should save no fingerprint for a build that fails', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();
    const saved = fs.readFileSync(path.join(root, 'out', DAFF_DOCS_FINGERPRINT_FILE), 'utf8');

    write(root, { 'docs/a.md': '# A\n\nSee [nowhere](/docs/nowhere).\n' });
    await expect(daffDocsCreateCompiler({ ...config, deadLinks: 'error' }).build()).rejects.toThrow();

    expect(fs.readFileSync(path.join(root, 'out', DAFF_DOCS_FINGERPRINT_FILE), 'utf8')).toEqual(saved);
    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(false);
  });

  it('should not write the fingerprint again when a build changed nothing', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();
    const file = path.join(root, 'out', DAFF_DOCS_FINGERPRINT_FILE);
    const { mtimeMs } = fs.statSync(file);
    const content = fs.readFileSync(file, 'utf8');

    await new Promise((resolve) => setTimeout(resolve, 20));
    await daffDocsCreateCompiler(config, { force: true }).build();

    expect(fs.statSync(file).mtimeMs).toEqual(mtimeMs);
    expect(fs.readFileSync(file, 'utf8')).toEqual(content);
  });

  it('should build every time when a plugin is not cacheable', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs.config.mjs': 'export default {\n'
        + `  root: ${JSON.stringify(root)},\n`
        + '  outDir: \'out\',\n'
        + '  trees: [{\n'
        + '    path: \'/docs\',\n'
        + '    sources: [{\n'
        + '      builder: {\n'
        + '        name: \'reads-anything\',\n'
        + '        cacheable: true,\n'
        + '        setup: () => ({ plugins: [{ name: \'reads-anything\', emit: () => [{ path: \'extra.json\', content: \'{}\' }] }] }),\n'
        + '      },\n'
        + '      source: \'docs\',\n'
        + '    }],\n'
        + '  }],\n'
        + '};\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = await daffDocsLoadConfig(undefined, root);
    await daffDocsCreateCompiler(config).build();

    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(false);
  });

  it('should build every time a config that was not loaded from a file', async () => {
    write(root, {
      'package-lock.json': '{ "lockfileVersion": 3 }\n',
      'docs/a.md': '# A\n\nSome text.\n',
    });
    const config = { root, outDir: 'out', collections: [{ name: 'docs', base: 'docs', include: ['**/*.md']}]};
    await daffDocsCreateCompiler(config).build();

    expect((await daffDocsCreateCompiler(config).build()).upToDate).toBe(false);
  });

  describe('in a new process', () => {
    /**
     * Runs `daff-docs-compiler build` from the sources in the root, and returns what it printed.
     */
    const build = (): string => execFileSync(process.execPath, ['--import', TSX, CLI, 'build', '--config', 'docs.config.mjs'], { cwd: root, encoding: 'utf8' });

    it('should build when the config file changed, and skip the build after', () => {
      write(root, {
        'package-lock.json': '{ "lockfileVersion": 3 }\n',
        'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', title: \'Docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
        'docs/a.md': '# A\n\nSome text.\n',
      });
      build();
      expect(build()).toContain('docs: up to date');

      write(root, {
        'docs.config.mjs': importBuilder('markdown') + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', title: \'Pages\', sources: [{ builder, source: \'docs\' }] }] };\n',
      });

      expect(build()).not.toContain('docs: up to date');
      expect(build()).toContain('docs: up to date');
    }, 60_000);

    it('should build when a module that the config imports changed, though no option did', () => {
      write(root, {
        'package-lock.json': '{ "lockfileVersion": 3 }\n',
        'docs.config.mjs': 'import builder from \'./builder.mjs\';\n'
          + 'export default { root: \'.\', outDir: \'out\', trees: [{ path: \'/docs\', sources: [{ builder, source: \'docs\' }] }] };\n',
        'builder.mjs': 'import { transform } from \'./transform.mjs\';\n'
          + 'export default {\n'
          + '  name: \'local\',\n'
          + '  cacheable: true,\n'
          + '  setup: (input) => ({ collections: [{ name: \'docs\', base: input.source, include: [\'**/*.md\'], transform }] }),\n'
          + '};\n',
        'transform.mjs': 'export const transform = (record) => ({ ...record, sourceName: \'docs\', tableOfContents: [], path: `/docs/${record.id}`, outputPath: `docs/${record.id}.json`, title: \'One\' });\n',
        'docs/a.md': '# A\n\nSome text.\n',
      });
      build();
      expect(build()).toContain('docs: up to date');

      write(root, {
        'transform.mjs': 'export const transform = (record) => ({ ...record, sourceName: \'docs\', tableOfContents: [], path: `/docs/${record.id}`, outputPath: `docs/${record.id}.json`, title: \'Two\' });\n',
      });

      expect(build()).not.toContain('docs: up to date');
      expect(build()).toContain('docs: up to date');
    }, 60_000);
  });
});
