// Links the built @daffodil packages into node_modules folders that only the demo reads,
// so that the demo resolves them as installed packages and not through the `paths` of a tsconfig.
// The conditions that the @daffodil/commerce builders set only apply to installed packages.
//
// The links are not in the node_modules of the workspace root, because Nx would then load
// the executors of @daffodil/docs, @daffodil/driver and @daffodil/seo from dist and not from their sources.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import {
  dirname,
  join,
  relative,
  resolve,
} from 'node:path';

const root = resolve(import.meta.dirname, '../../..');
const dist = join(root, 'dist');
const SCOPE = '@daffodil/';

// the packages import each other, and those imports resolve from their real location in dist
const targets = [
  join(root, 'apps/demo/node_modules'),
  join(dist, 'node_modules'),
];

const packages = existsSync(dist)
  ? readdirSync(dist, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(dist, entry.name, 'package.json')))
    .map((entry) => ({
      directory: join(dist, entry.name),
      name: JSON.parse(readFileSync(join(dist, entry.name, 'package.json'), 'utf-8')).name,
    }))
    .filter(({ name }) => typeof name === 'string' && name.startsWith(SCOPE))
  : [];

targets.forEach((target) => {
  rmSync(join(target, SCOPE), { recursive: true, force: true });
  packages.forEach(({ directory, name }) => {
    const link = join(target, name);
    mkdirSync(dirname(link), { recursive: true });
    symlinkSync(relative(dirname(link), directory), link, 'dir');
  });
});

console.log(`Linked ${packages.length} packages for the demo.`);
