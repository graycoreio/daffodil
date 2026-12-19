import type {
  DaffDoc,
  DaffDocType,
  DaffEmbeddedApiDoc,
} from '../../../contract';

/**
 * The page of a component, from its README.
 */
export interface DaffPackageGuideDoc extends DaffDoc {
  type: DaffDocType.COMPONENT;
  /**
   * The API docs of the component's package, grouped by role, which the API tab of the page shows.
   * Within a role, they are in the order the package exports them.
   */
  api: {
    [role: string]: Array<DaffEmbeddedApiDoc>;
  };
  /**
   * A description of the package. This is renderable HTML.
   */
  longDescription: string;
  /**
   * The package that contains this guide.
   * The docs build does not write it for component docs.
   */
  package?: string;
}
