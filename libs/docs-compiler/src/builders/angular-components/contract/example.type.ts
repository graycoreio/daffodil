import type { DaffDocsRenderedContent } from '../../../contract';

/**
 * One source file of an example, highlighted as HTML.
 */
export interface DaffDocsDesignExampleFile {
  name: string;
  content: DaffDocsRenderedContent;
  // TODO: extract into enum
  language: 'typescript' | 'html' | 'css' | '';
}

/**
 * A live example and the source of its files.
 * It has no page of its own. The component pages whose contents show it embed it in their `examples`.
 */
export interface DaffDocsDesignExample {
  /**
   * The id of the example, which is the name of its folder and the `example` attribute of its viewer.
   */
  id: string;
  docType: 'design-example';
  name: string;
  element: string;
  files: Array<DaffDocsDesignExampleFile>;
}

/**
 * The examples that a component page shows, by id.
 */
export type DaffDocsDesignExamples = Record<string, DaffDocsDesignExample>;
