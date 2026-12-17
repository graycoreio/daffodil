/**
 * A library of example components and the docs that show its examples.
 */
export interface ExampleSection {
  /**
   * The name of the collection that reads the example files.
   */
  collection: string;
  /**
   * The folder of the examples library, relative to the root.
   */
  base: string;
  /**
   * The name of the collection of the docs that show the examples.
   * A doc embeds the examples that its contents show, so they have no file of their own.
   */
  docs: string;
}
