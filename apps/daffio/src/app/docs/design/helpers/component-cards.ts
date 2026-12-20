import { DaffDocsAngularComponentNavList } from '@daffodil/docs-compiler/angular-components/contract';

/**
 * Lists the components of a folder of a design nav index, for the cards of an overview page.
 *
 * Entries without an `id` are left out, and a sub-folder is listed as its children.
 * A folder that isn't in the index lists nothing.
 */
export const daffioDocsComponentCards = (index: DaffDocsAngularComponentNavList, folder: string): Array<DaffDocsAngularComponentNavList> =>
  (index.children.find(({ id }) => id === folder)?.children ?? [])
    .filter(({ id }) => !!id)
    .flatMap((d) => d.children.length ? d.children : d);
