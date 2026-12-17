import {
  DaffDocsApiRole,
  DaffDocsApiType,
} from '../../contract';
import {
  hasDecorator,
  isCallable,
} from '../../shared/api/roles/angular';
import {
  daffDocsAngularApiRoles,
  type DaffDocsApiRoleRule,
} from '../../shared/api/roles/public_api';

const TYPES: ReadonlyArray<string> = [DaffDocsApiType.INTERFACE, DaffDocsApiType.TYPE_ALIAS, DaffDocsApiType.ENUM];

/**
 * The roles of packages in the Daffodil ecosystem, from the names and base types that Daffodil uses for them.
 * They include the roles of Angular, since some of Daffodil's are tried before them and some after.
 * Nothing else in the compiler depends on them.
 */
export const daffDocsDaffodilApiRoles: ReadonlyArray<DaffDocsApiRoleRule> = [
  { role: DaffDocsApiRole.FACADE, fields: 'service', matches: (symbol) => hasDecorator(symbol, 'Injectable') && symbol.name.endsWith('Facade') },
  { role: DaffDocsApiRole.MODEL_FACTORY, matches: (symbol) => hasDecorator(symbol, 'Injectable') && symbol.name.endsWith('Factory') },
  ...daffDocsAngularApiRoles,
  {
    role: DaffDocsApiRole.ERROR,
    matches: (symbol) => symbol.docType === DaffDocsApiType.CLASS && (
      symbol.name.endsWith('Error')
      || symbol.extendsClauses.some(({ text }) => text === 'DaffInheritableError')
      || symbol.implementsClauses.some(({ text }) => text === 'DaffError')
    ),
  },
  {
    role: DaffDocsApiRole.ACTION,
    matches: (symbol) => symbol.docType === DaffDocsApiType.CLASS && symbol.implementsClauses.some(({ text }) => text.includes('Action')),
  },
  { role: DaffDocsApiRole.MOCK, matches: (symbol) => symbol.docType === DaffDocsApiType.CLASS && symbol.name.startsWith('Mock') },
  { role: DaffDocsApiRole.REDUCER, fields: 'function', matches: (symbol) => isCallable(symbol) && symbol.name.endsWith('Reducer') },
  // only symbols with the tag have these
  { role: DaffDocsApiRole.SELECTOR, fields: 'function' },
  { role: DaffDocsApiRole.OPERATOR, fields: 'function' },
  { role: DaffDocsApiRole.TYPE, matches: ({ docType }) => TYPES.includes(docType) },
  { role: DaffDocsApiRole.HELPER, matches: ({ docType }) => docType === DaffDocsApiType.FUNCTION },
  {
    role: DaffDocsApiRole.HELPER,
    matches: (symbol) => {
      if (symbol.docType !== DaffDocsApiType.CLASS) {
        return false;
      }
      console.warn(`${symbol.name} was assigned a fallback API role`);
      return true;
    },
  },
];
