
import {
  EXAMPLE_TYPE,
  ExampleFileRecord,
  ExampleRecord,
  isExampleFile,
} from './record';
import type { ExampleSection } from './section';
import type { DaffDocsRecord } from '../../../model/public_api';

/**
 * Builds the example of one section from its files.
 * It has no output path, since the docs that show it embed it.
 */
const buildExample = (section: ExampleSection, name: string, files: Array<ExampleFileRecord>): ExampleRecord => ({
  collection: section.collection,
  type: EXAMPLE_TYPE,
  id: name,
  title: name,
  example: {
    id: name,
    docType: 'design-example',
    name,
    element: `${name}-example`,
    // the order that daff.io has always shown, which is how Dgeni's glob sorted the paths
    files: [...files]
      .sort((a, b) => (<string>a.relativePath).localeCompare(<string>b.relativePath, 'en'))
      .map((record) => record.file),
  },
});

/**
 * Groups the example files of each section into one record per example.
 * Files are grouped by the name of their folder, so an example's name must be unique in its section.
 */
export const deriveExamples = (records: ReadonlyArray<DaffDocsRecord>, sections: ReadonlyArray<ExampleSection>): Array<ExampleRecord> =>
  sections.flatMap((section) => {
    const groups = records
      .filter(isExampleFile)
      .filter((record) => record.collection === section.collection)
      .reduce((acc, record) => acc.set(record.example, [...acc.get(record.example) ?? [], record]), new Map<string, Array<ExampleFileRecord>>());

    return Array.from(groups, ([name, files]) => buildExample(section, name, files));
  });
