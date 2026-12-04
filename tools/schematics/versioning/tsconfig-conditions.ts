import type { BuilderContext } from '@angular-devkit/architect';
import {
  existsSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import {
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
} from 'node:path';
import * as ts from 'typescript';

import { daffVersioningIsDriverCondition } from './driver-condition';

const findProperty = (object: ts.ObjectLiteralExpression, name: string): ts.PropertyAssignment | undefined =>
  object.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && ts.isStringLiteral(p.name) && p.name.text === name);

const lineIndent = (text: string, position: number): string => {
  const lineStart = text.lastIndexOf('\n', position - 1) + 1;
  return text.slice(lineStart).match(/^[ \t]*/)?.[0] ?? '';
};

const formatArray = (items: Array<string>, indent: string, unit: string): string =>
  items.length
    ? `[\n${items.map((item) => `${indent}${unit}${JSON.stringify(item)}`).join(',\n')}\n${indent}]`
    : '[]';

const splice = (text: string, start: number, end: number, insert: string) => text.slice(0, start) + insert + text.slice(end);

/**
 * Sets `compilerOptions.customConditions` in the text of a tsconfig file to the given driver conditions,
 * keeping any conditions that are not driver conditions. Comments and formatting elsewhere in the file are preserved.
 *
 * @returns the new text, or `undefined` when the file already has these conditions.
 */
export const daffVersioningUpdateTsConfigText = (text: string, conditions: Array<string>): string | undefined => {
  const source = ts.parseJsonText('tsconfig.json', text);
  const statement = source.statements[0];
  const root = statement?.expression;
  if (!root || !ts.isObjectLiteralExpression(root)) {
    throw new Error('The tsconfig does not contain a JSON object.');
  }
  const compilerOptionsProperty = findProperty(root, 'compilerOptions');
  const compilerOptions = compilerOptionsProperty && ts.isObjectLiteralExpression(compilerOptionsProperty.initializer)
    ? compilerOptionsProperty.initializer
    : undefined;
  const customConditionsProperty = compilerOptions && findProperty(compilerOptions, 'customConditions');
  const existing = customConditionsProperty && ts.isArrayLiteralExpression(customConditionsProperty.initializer)
    ? customConditionsProperty.initializer.elements.filter(ts.isStringLiteral).map((e) => e.text)
    : [];

  const next = [...conditions, ...existing.filter((c) => !daffVersioningIsDriverCondition(c) && !conditions.includes(c))];
  if (customConditionsProperty && existing.length === next.length && existing.every((c, i) => c === next[i])) {
    return undefined;
  }

  const unit = text.includes('\n\t') ? '\t' : '  ';

  if (customConditionsProperty) {
    const indent = lineIndent(text, customConditionsProperty.getStart(source));
    return splice(text, customConditionsProperty.initializer.getStart(source), customConditionsProperty.initializer.end, formatArray(next, indent, unit));
  }

  const insertProperty = (object: ts.ObjectLiteralExpression, objectIndent: string, name: string, value: (indent: string) => string) => {
    const last = object.properties[object.properties.length - 1];
    if (last) {
      const indent = lineIndent(text, last.getStart(source));
      return splice(text, last.end, last.end, `,\n${indent}${JSON.stringify(name)}: ${value(indent)}`);
    }
    const indent = objectIndent + unit;
    return splice(text, object.getStart(source), object.end, `{\n${indent}${JSON.stringify(name)}: ${value(indent)}\n${objectIndent}}`);
  };

  if (compilerOptions) {
    return insertProperty(compilerOptions, lineIndent(text, compilerOptionsProperty.getStart(source)), 'customConditions', (indent) => formatArray(next, indent, unit));
  }
  return insertProperty(root, '', 'compilerOptions', (indent) => `{\n${indent}${unit}"customConditions": ${formatArray(next, indent + unit, unit)}\n${indent}}`);
};

/**
 * Whether the effective `moduleResolution` of a tsconfig supports `customConditions` (`bundler`, `node16` or `nodenext`).
 */
export const daffVersioningSupportsCustomConditions = (path: string): boolean => {
  const parsed = ts.getParsedCommandLineOfConfigFile(path, {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: () => {},
  });
  const options = parsed?.options ?? {};
  const resolution = options.moduleResolution ?? (
    options.module === ts.ModuleKind.Preserve
      ? ts.ModuleResolutionKind.Bundler
      : options.module === ts.ModuleKind.Node16 || options.module === ts.ModuleKind.Node18 || options.module === ts.ModuleKind.Node20
        ? ts.ModuleResolutionKind.Node16
        : options.module === ts.ModuleKind.NodeNext
          ? ts.ModuleResolutionKind.NodeNext
          : undefined
  );
  return resolution === ts.ModuleResolutionKind.Bundler
    || resolution === ts.ModuleResolutionKind.Node16
    || resolution === ts.ModuleResolutionKind.NodeNext;
};

/**
 * Returns a tsconfig file followed by the local files it extends, closest first.
 * Files extended from packages are not followed.
 */
const extendsChain = (path: string, seen = new Set<string>()): Array<string> => {
  if (seen.has(path) || !existsSync(path)) {
    return [];
  }
  seen.add(path);
  const { config } = ts.readConfigFile(path, ts.sys.readFile);
  const parents: Array<unknown> = Array.isArray(config?.extends) ? config.extends : [config?.extends];
  return [
    path,
    ...parents
      .filter((parent): parent is string => typeof parent === 'string' && (parent.startsWith('.') || isAbsolute(parent)))
      .map((parent) => resolve(dirname(path), parent))
      .map((parent) => existsSync(parent) || parent.endsWith('.json') ? parent : `${parent}.json`)
      .flatMap((parent) => extendsChain(parent, seen)),
  ];
};

/**
 * Finds the tsconfig files that receive the driver `customConditions` for a project.
 *
 * The project's tsconfig files are the `tsconfig*.json` files in the project root and the build target's `tsConfig`,
 * e.g. `tsconfig.json`, `tsconfig.app.json` and `tsconfig.spec.json`.
 * When they all extend a file inside the project root, only that file is returned, so the conditions are written once.
 * Otherwise, e.g. when they only share the workspace's `tsconfig.json`, which other projects extend too,
 * each of the project's tsconfig files is returned.
 */
export const daffVersioningFindTsConfigs = (workspaceRoot: string, projectRoot: string, buildTsConfig?: string): Array<string> => {
  const projectDir = resolve(workspaceRoot, projectRoot);
  const local = existsSync(projectDir)
    ? readdirSync(projectDir).filter((file) => /^tsconfig.*\.json$/.test(file)).map((file) => join(projectDir, file))
    : [];
  const files = [...new Set([...local, ...buildTsConfig ? [resolve(workspaceRoot, buildTsConfig)] : []])].filter((file) => existsSync(file));
  if (files.length === 0) {
    return [];
  }

  const chains = files.map((file) => extendsChain(file));
  const shared = chains[0].find((file) => chains.every((chain) => chain.includes(file)));
  const insideProject = (file: string) => {
    const path = relative(projectDir, file);
    return !path.startsWith('..') && !isAbsolute(path);
  };

  return shared && insideProject(shared) ? [shared] : files;
};

/**
 * Writes the driver conditions to `compilerOptions.customConditions` of a tsconfig file,
 * so that TypeScript tools outside the build (`tsc`, editors, the Angular language service, type-aware lint)
 * resolve `driver/<platform>/auto` types to the selected driver versions.
 */
export const daffVersioningSyncTsConfig = (path: string, conditions: Array<string>): 'updated' | 'unchanged' | 'unsupported' => {
  if (!daffVersioningSupportsCustomConditions(path)) {
    return 'unsupported';
  }
  const text = readFileSync(path, 'utf-8');
  const next = daffVersioningUpdateTsConfigText(text, conditions);
  if (next === undefined) {
    return 'unchanged';
  }
  writeFileSync(path, next);
  return 'updated';
};

/**
 * Whether the effective `customConditions` of a tsconfig, including what it inherits through `extends`,
 * contain exactly the given driver conditions.
 */
export const daffVersioningTsConfigMatches = (path: string, conditions: Array<string>): boolean => {
  const parsed = ts.getParsedCommandLineOfConfigFile(path, {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: () => {},
  });
  const current = (parsed?.options.customConditions ?? []).filter(daffVersioningIsDriverCondition);
  return current.length === conditions.length && conditions.every((condition) => current.includes(condition));
};

/**
 * Checks the tsconfig files of a project from a builder and warns when their `customConditions` do not match the driver conditions.
 * Builders do not write the files; the `@daffodil/commerce:sync` builder does.
 */
export const daffVersioningCheckProjectTsConfig = async (
  context: BuilderContext,
  project: string,
  buildTsConfig: string | undefined,
  conditions: Array<string>,
): Promise<void> => {
  const metadata = await context.getProjectMetadata(project);
  const paths = daffVersioningFindTsConfigs(context.workspaceRoot, String(metadata.root ?? ''), buildTsConfig);
  const name = (path: string) => relative(context.workspaceRoot, path);

  const unsupported = paths.filter((path) => !daffVersioningSupportsCustomConditions(path));
  if (unsupported.length) {
    context.logger.warn(`The moduleResolution of ${unsupported.map(name).join(', ')} is not bundler, node16 or nodenext, so TypeScript ignores customConditions. `
      + 'TypeScript tools outside the build will resolve auto driver imports to their empty default types.');
  }

  const outdated = paths.filter((path) => !unsupported.includes(path) && !daffVersioningTsConfigMatches(path, conditions));
  if (outdated.length) {
    context.logger.warn(`The customConditions in ${outdated.map(name).join(', ')} do not match the selected driver versions (${conditions.join(', ')}). `
      + 'TypeScript tools outside the build (tsc, editors, lint) may resolve the wrong driver types. Run your @daffodil/commerce:sync target to update them.');
  }
};
