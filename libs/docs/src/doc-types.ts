import type {
  DaffDesignGuideNavDoc,
  DaffDocsDesignGuideNavList,
  DaffPackageGuideDoc,
} from '@daffodil/docs-compiler/angular-components/contract';
import type {
  DaffApiDoc,
  DaffApiNavDoc,
  DaffApiNavPackageDoc,
  DaffApiPackageDoc,
  DaffArticleDoc,
  DaffDoc,
  DaffDocsApiNavList,
  DaffDocsNavList,
} from '@daffodil/docs-compiler/contract';

/**
 * Any page doc of the built-in builders. `type` says which one it is.
 */
export type DaffPageDoc =
  | DaffArticleDoc
  | DaffPackageGuideDoc
  | DaffApiDoc
  | DaffApiPackageDoc;

/**
 * Any doc or navigation list that the built-in builders write.
 */
export type DaffDocsItem = DaffDoc
  | DaffPackageGuideDoc
  | DaffApiDoc
  | DaffApiNavDoc
  | DaffApiNavPackageDoc
  | DaffDesignGuideNavDoc
  | DaffDocsNavList
  | DaffDocsDesignGuideNavList
  | DaffDocsApiNavList
  | DaffApiPackageDoc;
