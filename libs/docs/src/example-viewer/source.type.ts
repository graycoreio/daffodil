/**
 * One source file of an example, which the example viewer shows below the live example.
 */
export interface DaffDocsExampleViewerSourceFile {
  /**
   * The name of the file, such as `basic-button.component.ts`.
   * The viewer shows the file whose name ends with `.html` in its template tab and the one that ends with `.ts` in its script tab.
   */
  name: string;
  /**
   * The highlighted source of the file. This is renderable HTML.
   */
  content: string;
  /**
   * The language of the file, such as `typescript`.
   */
  language: string;
}

/**
 * The source files of an example, which the example viewer shows below the live example.
 */
export interface DaffDocsExampleViewerSource {
  files: Array<DaffDocsExampleViewerSourceFile>;
}
