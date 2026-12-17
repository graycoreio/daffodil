/**
 * The fields that every doc read from the TS sources has.
 */
export interface DaffDocsTsBaseDoc {
  /**
   * The kind of doc, like `class` or `member`.
   */
  docType: string;
  name: string;
  id: string;
  aliases: Array<string>;
}
