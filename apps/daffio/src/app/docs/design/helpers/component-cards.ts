import { DaffDocsDesignGuideNavList } from '@daffodil/docs';

/**
 * Lists the components of a folder of a design nav index, for the cards of an overview page.
 *
 * Entries without an `id` are left out, and a sub-folder is listed as its children.
 * A folder that isn't in the index lists nothing.
 */
export const daffioDocsDesignComponentCards = (index: DaffDocsDesignGuideNavList, folder: string): Array<DaffDocsDesignGuideNavList> =>
  (index.children.find(({ id }) => id === folder)?.children ?? [])
    .filter(({ id }) => !!id)
    .flatMap((d) => d.children.length ? d.children : d);
