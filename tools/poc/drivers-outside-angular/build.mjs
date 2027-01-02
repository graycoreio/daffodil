import {
  cpSync,
  mkdirSync,
} from 'node:fs';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';

import { resolveDaffodil } from './resolve-dist.mjs';

export const outdir = process.env.OUT_DIR ?? fileURLToPath(new URL('../../../dist/poc/drivers-outside-angular', import.meta.url));
const src = fileURLToPath(new URL('./src', import.meta.url));
const frameworks = ['react', 'vue'];

/**
 * Bundles the page of each framework. The framework itself stays out of the bundle,
 * so a bundle's size is what the drivers and Angular cost.
 */
export const bundle = async () => {
  const result = await build({
    entryPoints: { 'react/main': `${src}/react/main.tsx`, 'vue/main': `${src}/vue/main.ts` },
    outdir,
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    jsx: 'automatic',
    external: ['react', 'react/jsx-runtime', 'react-dom/client', 'vue'],
    define: { ngDevMode: 'false' },
    metafile: true,
    plugins: [{
      name: 'daffodil-dist',
      setup: ({ onResolve }) => {
        onResolve({ filter: /^@daffodil\// }, ({ path }) => ({ path: fileURLToPath(resolveDaffodil(path, ['import'])) }));
      },
    }],
  });

  for (const framework of frameworks) {
    mkdirSync(`${outdir}/${framework}`, { recursive: true });
    cpSync(`${src}/${framework}/index.html`, `${outdir}/${framework}/index.html`);
  }

  return result.metafile;
};

/**
 * Sums the bytes of a bundle by the package that they come from.
 */
const sizesByPackage = (output) => {
  const sizes = {};
  for (const [file, { bytesInOutput }] of Object.entries(output.inputs)) {
    const name = file.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]
      ?? file.match(/dist\/([^/]+)\//)?.[1].replace(/^/, '@daffodil/')
      ?? 'this proof of concept';
    sizes[name] = (sizes[name] ?? 0) + bytesInOutput;
  }
  return Object.entries(sizes).sort(([, a], [, b]) => b - a);
};

if (import.meta.main) {
  const metafile = await bundle();
  for (const [file, output] of Object.entries(metafile.outputs)) {
    console.log(`\n${file}: ${Math.round(output.bytes / 1024)} kB`);
    for (const [name, bytes] of sizesByPackage(output)) {
      console.log(`${String(Math.round(bytes / 1024)).padStart(6)} kB  ${name}`);
    }
  }
}
