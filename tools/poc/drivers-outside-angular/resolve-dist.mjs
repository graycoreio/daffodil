import { readFileSync } from 'node:fs';

const dist = new URL('../../../dist/', import.meta.url);

/**
 * Picks the file that an `exports` entry points to for a set of conditions.
 */
const pickTarget = (target, conditions) => {
  if (typeof target === 'string') {
    return target;
  }
  for (const [condition, value] of Object.entries(target ?? {})) {
    if (condition === 'default' || conditions.includes(condition)) {
      const picked = pickTarget(value, conditions);
      if (picked) {
        return picked;
      }
    }
  }
  return undefined;
};

/**
 * Resolves an import of a `@daffodil` package to the file of its build in `dist`.
 * The workspace's tsconfig paths point at the sources, which only Angular's compiler can build.
 */
export const resolveDaffodil = (specifier, conditions = []) => {
  const [, name, ...rest] = specifier.split('/');
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(new URL(`${name}/package.json`, dist), 'utf8'));
  } catch {
    throw new Error(`${specifier} is not built. Build @daffodil/${name} first, this reads it from dist/${name}.`);
  }
  const target = pickTarget(manifest.exports[rest.length ? `./${rest.join('/')}` : '.'], conditions);
  if (!target) {
    throw new Error(`dist/${name} has no export for ${specifier}.`);
  }
  return new URL(`${name}/${target}`, dist).href;
};

/**
 * A Node module resolution hook, for the scripts that run a Daffodil package in Node.
 * Register it with `register.mjs`.
 */
export function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith('@daffodil/')) {
    return { url: resolveDaffodil(specifier, context.conditions), shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
