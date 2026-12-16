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

import {
  type DaffDocsFileWatcher,
  daffDocsWatchFiles,
} from './watch-files.ts';

describe('daffDocsWatchFiles', () => {
  let root: string;
  let watcher: DaffDocsFileWatcher | undefined;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-watch-files-'));
    watcher = undefined;
  });

  afterEach(async () => {
    await watcher?.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('calls onChange once for changes that come in quick succession', async () => {
    fs.writeFileSync(path.join(root, 'docs.config.ts'), 'export default {};\n');
    fs.writeFileSync(path.join(root, 'paths.ts'), 'export const paths = [];\n');
    let changes = 0;
    watcher = await daffDocsWatchFiles([path.join(root, 'docs.config.ts'), path.join(root, 'paths.ts')], () => changes++, { debounceMs: 100 });

    fs.writeFileSync(path.join(root, 'docs.config.ts'), 'export default { outDir: \'out\' };\n');
    fs.writeFileSync(path.join(root, 'paths.ts'), 'export const paths = [\'a\'];\n');
    fs.writeFileSync(path.join(root, 'docs.config.ts'), 'export default { outDir: \'dist\' };\n');

    await expect.poll(() => changes, { timeout: 5000 }).toEqual(1);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(changes).toEqual(1);
  });

  it('ignores files that it does not watch, and watches the files that it is set to', async () => {
    fs.writeFileSync(path.join(root, 'docs.config.ts'), 'export default {};\n');
    fs.writeFileSync(path.join(root, 'paths.ts'), 'export const paths = [];\n');
    let changes = 0;
    watcher = await daffDocsWatchFiles([path.join(root, 'docs.config.ts')], () => changes++);

    fs.writeFileSync(path.join(root, 'paths.ts'), 'export const paths = [\'a\'];\n');
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(changes).toEqual(0);

    watcher.set([path.join(root, 'paths.ts')]);
    await new Promise((resolve) => setTimeout(resolve, 300));
    fs.writeFileSync(path.join(root, 'paths.ts'), 'export const paths = [\'b\'];\n');
    await expect.poll(() => changes, { timeout: 5000 }).toEqual(1);
    fs.writeFileSync(path.join(root, 'docs.config.ts'), 'export default { outDir: \'out\' };\n');
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(changes).toEqual(1);
  });

  it('sees a file that it watches when it is created', async () => {
    let changes = 0;
    watcher = await daffDocsWatchFiles([path.join(root, 'docs.config.ts')], () => changes++);

    fs.writeFileSync(path.join(root, 'docs.config.ts'), 'export default {};\n');

    await expect.poll(() => changes, { timeout: 5000 }).toEqual(1);
  });
});
