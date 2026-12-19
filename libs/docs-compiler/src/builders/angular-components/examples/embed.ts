
import {
  type ExampleRecord,
  isExample,
} from './record';
import {
  oldExampleTags,
  sourceExampleIds,
} from './references';
import type { ExampleSection } from './section';
import type { DaffDocExampleSources } from '../../../contract';
import type { DaffDocsRecord } from '../../../model/public_api';

/**
 * A component page whose contents show the source of examples, with those examples.
 */
export interface DocWithExamples extends DaffDocsRecord {
  exampleSources?: DaffDocExampleSources;
}

/**
 * Embeds in each component page the examples whose source its contents show, by id,
 * so that a page needs no request of its own for each example.
 * A component page only finds the examples of the sections whose `docs` is its collection.
 * Any other doc, such as a guide, can show the examples of every section, and embeds no source.
 *
 * Throws when a doc shows an example that does not exist, with every doc and id that is missing,
 * and when a doc uses the old `<daff-docs-example-viewer>` tag, with the `<example>` element to write instead.
 */
export const embedExamples = (records: ReadonlyArray<DaffDocsRecord>, sections: ReadonlyArray<ExampleSection>): Array<DaffDocsRecord> => {
  const bySection = new Map(sections.map((section) => [section.collection, new Map<string, ExampleRecord>()]));
  records.filter(isExample).forEach((record) => bySection.get(record.collection)?.set(record.id, record));

  const missing: Array<string> = [];
  const old: Array<string> = [];
  const embedded = records.map((record): DaffDocsRecord => {
    if (typeof record.contents !== 'string') {
      return record;
    }
    oldExampleTags(record.contents).forEach(({ tag, replacement }) =>
      old.push(`${record.sourcePath ?? record.id} uses ${tag}, which is no longer read. Write ${replacement} instead`),
    );
    const ids = sourceExampleIds(record.contents);
    if (!ids.length) {
      return record;
    }
    const own = sections.filter((section) => section.docs === record.collection);
    const libraries = (own.length ? own : sections)
      .map((section) => bySection.get(section.collection) ?? new Map<string, ExampleRecord>());
    const exampleSources: DaffDocExampleSources = {};
    ids.forEach((id) => {
      const example = libraries.map((library) => library.get(id)).find((found) => found !== undefined);
      if (example) {
        exampleSources[id] = example.example;
      } else {
        missing.push(`${record.sourcePath ?? record.id} shows the example "${id}", which does not exist`);
      }
    });
    return own.length ? <DocWithExamples>{ ...record, exampleSources } : record;
  });

  const errors = [
    ...old.length ? [`Docs use the old example tag:\n${old.map((line) => `  ${line}`).join('\n')}`] : [],
    ...missing.length ? [`Docs show examples that do not exist:\n${missing.map((line) => `  ${line}`).join('\n')}`] : [],
  ];
  if (errors.length) {
    throw new Error(errors.join('\n'));
  }
  return embedded;
};
