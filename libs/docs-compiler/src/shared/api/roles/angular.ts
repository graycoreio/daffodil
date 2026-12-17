import type { DaffDocsApiRoleRule } from './type';
import {
  DaffDocsApiRole,
  DaffDocsApiType,
} from '../../../contract';
import type { DaffDocsTsDocument } from '../ts/symbol/public_api';

/**
 * Whether a symbol is a class with the Angular decorator, such as `Injectable`.
 */
export const hasDecorator = (symbol: DaffDocsTsDocument, decorator: string): boolean =>
  symbol.docType === DaffDocsApiType.CLASS && !!symbol.decorators?.some(({ name }) => name === decorator);

/**
 * Whether a symbol is a function or a constant, which are both called the same way when the constant is a function.
 */
export const isCallable = ({ docType }: DaffDocsTsDocument): boolean =>
  docType === DaffDocsApiType.FUNCTION || docType === DaffDocsApiType.CONST;

/**
 * The roles of Angular code, from its decorators and the names that Angular uses.
 */
export const daffDocsAngularApiRoles: ReadonlyArray<DaffDocsApiRoleRule> = [
  { role: DaffDocsApiRole.COMPONENT, fields: 'directive', matches: (symbol) => hasDecorator(symbol, 'Component') },
  { role: DaffDocsApiRole.DIRECTIVE, fields: 'directive', matches: (symbol) => hasDecorator(symbol, 'Directive') },
  { role: DaffDocsApiRole.PIPE, matches: (symbol) => hasDecorator(symbol, 'Pipe') },
  { role: DaffDocsApiRole.MODULE, matches: (symbol) => hasDecorator(symbol, 'NgModule') },
  { role: DaffDocsApiRole.GUARD, fields: 'service', matches: (symbol) => hasDecorator(symbol, 'Injectable') && symbol.name.endsWith('Guard') },
  { role: DaffDocsApiRole.RESOLVER, fields: 'service', matches: (symbol) => hasDecorator(symbol, 'Injectable') && symbol.name.endsWith('Resolver') },
  { role: DaffDocsApiRole.SERVICE, fields: 'service', matches: (symbol) => hasDecorator(symbol, 'Injectable') },
  {
    role: DaffDocsApiRole.TOKEN,
    matches: (symbol) => symbol.docType === DaffDocsApiType.CONST
      && symbol.typeChecker.getTypeOfSymbolAtLocation(symbol.symbol, symbol.variableDeclaration).symbol?.escapedName === 'InjectionToken',
  },
  { role: DaffDocsApiRole.PROVIDER, fields: 'function', matches: (symbol) => isCallable(symbol) && symbol.name.startsWith('provide') },
];
