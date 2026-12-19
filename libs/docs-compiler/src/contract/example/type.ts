import { DaffDocsRenderedContent } from '../doc/public_api';

/**
 * A usage example.
 */
export interface DaffDocExample {
  /**
   * The ID of the example.
   * Since not all examples will have captions, a unique is useful for fragment anchor scrolling.
   */
  id: string;
  /**
   * The short caption describing the example.
   * This should be just plain text.
   */
  caption: string;
  /**
   * The body of the example.
   * Can be HTML and should be rendered as such.
   */
  body: DaffDocsRenderedContent;
}

/**
 * One source file of an example, highlighted as HTML.
 */
export interface DaffDocExampleSourceFile {
  name: string;
  content: DaffDocsRenderedContent;
  // TODO: extract into enum
  language: 'typescript' | 'html' | 'css' | '';
}

/**
 * The source of a live example, which an `example` element in a page's contents shows.
 * It has no page of its own. The pages whose contents show it embed it in their `exampleSources`.
 */
export interface DaffDocExampleSource {
  /**
   * The id of the example, which is the name of its folder and the `name` attribute of its `example` element.
   */
  id: string;
  name: string;
  element: string;
  files: Array<DaffDocExampleSourceFile>;
}

/**
 * The sources of the examples that a page shows, by id.
 */
export type DaffDocExampleSources = Record<string, DaffDocExampleSource>;
