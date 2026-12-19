import {
  deriveExamples,
  embedExamples,
  exampleFileExtractor,
  ExampleSection,
} from './index';
import type { DaffDocsPlugin } from '../../../model/public_api';


/**
 * The examples plugin, which every angular-components source adds.
 */
export interface ExamplesPlugin extends DaffDocsPlugin {
  /**
   * Adds a library of examples. Call it while the sections are set up, before the first build.
   */
  add: (section: ExampleSection) => void;
}

/**
 * Reads the examples, with the highlighted source of their files,
 * and embeds them in the docs whose contents show them, as `exampleSources`.
 * Add {@link exampleCollections} for the same sections, so that the example files are read.
 *
 * Examples have no page or file of their own. The build fails when a doc shows an example that does not exist.
 */
export const examples = (initial: ReadonlyArray<ExampleSection> = []): ExamplesPlugin => {
  const sections = [...initial];
  return {
    name: 'examples',
    cacheable: true,
    add: (section) => {
      sections.push(section);
    },
    extractors: [exampleFileExtractor(sections)],
    derive: (records) => deriveExamples(records, sections),
    link: (graph) => ({ records: embedExamples(graph.records, sections) }),
  };
};
