import * as ts from 'typescript';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { createTsProgram } from './program';
import { readTsModules } from './read-modules';

describe('readTsModules', () => {
  it('should read the exports of a module with their members and comments', () => {
    const sources: Record<string, string> = {
      '/repo/libs/cart/src/index.ts': 'export * from \'./cart\';\n',
      '/repo/libs/cart/src/cart.ts': [
        '/**',
        ' * A cart.',
        ' */',
        'export interface DaffCart {',
        '  /**',
        '   * The id of the cart.',
        '   */',
        '  id: string;',
        '  total(currency: string): number;',
        '}',
        '',
        'export const DAFF_CART_ID = \'cart\';',
        '',
      ].join('\n'),
    };
    const program = createTsProgram(ts, {
      fileNames: ['cart/src/index.ts'],
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileExists: (file) => file in sources,
      readFile: (file) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    });

    const result = readTsModules({ ts, checker: program.getTypeChecker() }, program, {
      fileNames: ['cart/src/index.ts'],
      basePath: '/repo/libs',
      hidePrivateMembers: true,
    });

    expect(result.docs.map((doc) => [doc.docType, doc.id])).toEqual([
      ['module', 'cart/src'],
      ['member', 'cart/src/DaffCart.id'],
      ['member', 'cart/src/DaffCart.total_0()'],
      ['parameter', 'cart/src/DaffCart.total_0()~currency'],
      ['interface', 'cart/src/DaffCart'],
      ['const', 'cart/src/DAFF_CART_ID'],
    ]);
    const cart = result.docs.find((doc) => doc.name === 'DaffCart');
    expect(cart?.content).toEqual('A cart.');
    expect(cart?.fileInfo.projectRelativePath).toEqual('cart/src/cart.ts');
    expect(result.docs.find((doc) => doc.name === 'id')).toEqual(expect.objectContaining({
      content: 'The id of the cart.',
      type: 'string',
    }));
    expect(result.exportSymbolsToDocs.size).toEqual(2);
  });

  it('should document an aliased export under its export name', () => {
    const sources: Record<string, string> = {
      '/repo/libs/cart/src/index.ts': 'export { cartId as daffCartId } from \'./id\';\n',
      '/repo/libs/cart/src/id.ts': 'export function cartId(): string {\n  return \'cart\';\n}\n',
    };
    const program = createTsProgram(ts, {
      fileNames: ['cart/src/index.ts'],
      basePath: '/repo/libs',
      compilerOptions: { noLib: true, types: []},
      fileExists: (file) => file in sources,
      readFile: (file) => {
        if (!(file in sources)) {
          throw new Error(`${file} doesn't exist`);
        }
        return sources[file];
      },
    });

    const result = readTsModules({ ts, checker: program.getTypeChecker() }, program, {
      fileNames: ['cart/src/index.ts'],
      basePath: '/repo/libs',
      hidePrivateMembers: true,
    });

    expect(result.docs.map((doc) => [doc.docType, doc.name])).toEqual([
      ['module', 'src'],
      ['function', 'daffCartId'],
    ]);
  });
});
