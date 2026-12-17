import type {
  DaffDocsGenericNavList,
  DaffNavDoc,
} from '../../../contract';

/**
 * The navigation item of a component page, with the description of the component, if its README has one.
 */
export interface DaffDesignGuideNavDoc extends DaffNavDoc {
  description?: string;
}

/**
 * The navigation index of component pages.
 */
export type DaffDocsDesignGuideNavList = DaffDocsGenericNavList<DaffDesignGuideNavDoc>;
