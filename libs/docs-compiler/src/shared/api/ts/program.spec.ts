import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { setImmediate } from 'node:timers/promises';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import * as ts from 'typescript';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { createTsProgram } from './program';
import {
  daffDocsCreateInputLog,
  daffDocsLogInputs,
} from '../../../inputs/inputs';

describe('createTsProgram', () => {
  it('should share the files in node_modules between programs with the same options, and type them in each', () => {
    const sources: Record<string, string> = {
      '/share-1/libs/cart/src/index.ts': 'import { Money } from \'money\';\nexport const total: Money = { amount: 1 };\n',
      '/share-1/libs/order/src/index.ts': 'import { Money } from \'money\';\nexport const paid: Money = { amount: 2 };\n',
      '/share-1/libs/node_modules/money/index.d.ts': 'export interface Money {\n  amount: number;\n}\n',
    };
    const options = {
      basePath: '/share-1/libs',
      compilerOptions: { noLib: true, types: [], moduleResolution: ts.ModuleResolutionKind.Node10 },
      fileExists: (file: string) => file in sources,
      readFile: (file: string) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    };

    const cart = createTsProgram(ts, { ...options, fileNames: ['cart/src/index.ts']});
    const order = createTsProgram(ts, { ...options, basePath: '/share-1/libs/order', fileNames: ['src/index.ts']});
    const other = createTsProgram(ts, { ...options, compilerOptions: { ...options.compilerOptions, strict: true }, fileNames: ['order/src/index.ts']});

    const money = (program: ts.Program) => program.getSourceFiles().find((file) => file.fileName.endsWith('money/index.d.ts'));
    expect(money(cart)).toBeDefined();
    expect(money(order)).toBe(money(cart));
    expect(money(other)).not.toBe(money(cart));
    expect(money(order)?.fileName).toEqual('/share-1/libs/node_modules/money/index.d.ts');
    expect(other.getSourceFile('order/src/index.ts')).not.toBe(order.getSourceFile('src/index.ts'));
    const typeOf = (program: ts.Program, file: string) => {
      const checker = program.getTypeChecker();
      const statement = <ts.VariableStatement>program.getSourceFile(file)?.statements[1];
      return checker.typeToString(checker.getTypeAtLocation(statement.declarationList.declarations[0].name));
    };
    expect(typeOf(cart, 'cart/src/index.ts')).toEqual('Money');
    expect(typeOf(order, 'src/index.ts')).toEqual('Money');
    expect(typeOf(other, 'order/src/index.ts')).toEqual('Money');
  });

  it('should not share a file in node_modules whose text changed', () => {
    const sources: Record<string, string> = {
      '/share-2/libs/cart/src/index.ts': 'import { Money } from \'money\';\nexport const total: Money = { amount: 1 };\n',
      '/share-2/libs/node_modules/money/index.d.ts': 'export interface Money {\n  amount: number;\n}\n',
    };
    const options = {
      basePath: '/share-2/libs',
      compilerOptions: { noLib: true, types: [], moduleResolution: ts.ModuleResolutionKind.Node10 },
      fileNames: ['cart/src/index.ts'],
      fileExists: (file: string) => file in sources,
      readFile: (file: string) => sources[file],
    };

    const first = createTsProgram(ts, options);
    sources['/share-2/libs/node_modules/money/index.d.ts'] = 'export interface Money {\n  cents: number;\n}\n';
    const second = createTsProgram(ts, options);

    const money = (program: ts.Program) => program.getSourceFiles().find((file) => file.fileName.endsWith('money/index.d.ts'));
    expect(money(second)).not.toBe(money(first));
    expect(money(second)?.text).toContain('cents');
  });

  it('should create a program after a file of the old program was removed', () => {
    const sources: Record<string, string> = {
      '/repo/libs/cart/src/index.ts': 'export * from \'./cart\';\nexport * from \'./coupon\';\n',
      '/repo/libs/cart/src/cart.ts': 'export const cart = 1;\n',
      '/repo/libs/cart/src/coupon.ts': 'export const coupon = 2;\n',
    };
    const options = {
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileNames: ['cart/src/index.ts'],
      fileExists: (file: string) => file in sources,
      readFile: (file: string) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    };

    const oldProgram = createTsProgram(ts, options);
    delete sources['/repo/libs/cart/src/coupon.ts'];
    sources['/repo/libs/cart/src/index.ts'] = 'export * from \'./cart\';\n';
    const program = createTsProgram(ts, { ...options, oldProgram });

    expect(oldProgram.getSourceFiles().map((file) => file.fileName)).toEqual(['/repo/libs/cart/src/cart.ts', '/repo/libs/cart/src/coupon.ts', 'cart/src/index.ts']);
    expect(program.getSourceFiles().map((file) => file.fileName)).toEqual(['/repo/libs/cart/src/cart.ts', 'cart/src/index.ts']);
  });

  it('should not keep the old program', async () => {
    const sources: Record<string, string> = {
      '/repo/libs/cart/src/index.ts': 'export * from \'./cart\';\n',
      '/repo/libs/cart/src/cart.ts': 'export const cart = 1;\n',
    };
    const options = {
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileNames: ['cart/src/index.ts'],
      fileExists: (file: string) => file in sources,
      readFile: (file: string) => sources[file],
    };
    // the old program is only in scope here, so that nothing else keeps it
    const update = () => {
      const oldProgram = createTsProgram(ts, options);
      oldProgram.getTypeChecker();
      sources['/repo/libs/cart/src/cart.ts'] = 'export const cart = 2;\n';
      return {
        program: createTsProgram(ts, { ...options, oldProgram }),
        old: new WeakRef(oldProgram),
        replaced: new WeakRef(<ts.SourceFile>oldProgram.getSourceFile('/repo/libs/cart/src/cart.ts')),
      };
    };

    const { program, old, replaced } = update();
    setFlagsFromString('--expose-gc');
    const gc: () => void = runInNewContext('gc');
    // a weak reference keeps its target until the end of the task that created it
    await setImmediate();
    gc();

    expect(old.deref()).toBeUndefined();
    expect(replaced.deref()).toBeUndefined();
    expect(program.getSourceFile('/repo/libs/cart/src/cart.ts')?.text).toEqual('export const cart = 2;\n');
  });

  it('should throw for a file that does not exist and was in no old program', () => {
    expect(() => createTsProgram(ts, {
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileNames: ['cart/src/index.ts'],
      fileExists: () => false,
      readFile: (file) => {
        throw new Error(`${file} doesn't exist`);
      },
    })).toThrow('No SourceFile found with path cart/src/index.ts');
  });

  it('should look again for a folder that did not exist for the last program, and log it as an input', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-program-'));
    fs.mkdirSync(path.join(root, 'cart/src'), { recursive: true });
    fs.writeFileSync(path.join(root, 'cart/src/index.ts'), 'import { total } from \'./totals/total\';\nexport const cart = total;\n');
    const options = {
      basePath: root,
      compilerOptions: { noLib: true, types: [], moduleResolution: ts.ModuleResolutionKind.Node10 },
      fileNames: ['cart/src/index.ts'],
    };
    const log = daffDocsCreateInputLog();

    const first = daffDocsLogInputs(log, () => createTsProgram(ts, options));
    fs.mkdirSync(path.join(root, 'cart/src/totals'));
    fs.writeFileSync(path.join(root, 'cart/src/totals/total.ts'), 'export const total = 1;\n');
    const second = createTsProgram(ts, options);
    fs.rmSync(root, { recursive: true, force: true });

    expect(first.getSourceFiles().map((file) => file.fileName)).toEqual(['cart/src/index.ts']);
    expect(second.getSourceFiles()).toHaveLength(2);
    expect(log.files.get(path.join(root, 'cart/src/totals'))).toBeNull();
    expect(log.files.has(path.join(root, 'cart/src/totals/total.ts'))).toBe(false);
  });
});
