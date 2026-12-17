
import {
  exampleFileLanguage,
  exampleName,
} from './file';
import { highlightExampleFile } from './highlight';
import {
  EXAMPLE_FILE_TYPE,
  ExampleFileRecord,
} from './record';
import type { ExampleSection } from './section';
import type {
  DaffDocsExtractor,
  DaffDocsSourceFile,
} from '../../../model/public_api';

/**
 * Turns one example file into a record with its highlighted source.
 * Highlighting happens here so that it is cached with the file.
 * A file outside an example folder has no record.
 */
export const extractExampleFile = (file: DaffDocsSourceFile): Array<ExampleFileRecord> => {
  const example = exampleName(file.relativePath);
  if (!example) {
    return [];
  }
  const name = file.relativePath.slice(file.relativePath.lastIndexOf('/') + 1);
  const language = exampleFileLanguage(name);

  return [{
    collection: file.collection,
    type: EXAMPLE_FILE_TYPE,
    id: file.relativePath,
    title: name,
    sourcePath: file.path,
    relativePath: file.relativePath,
    example,
    file: {
      name,
      content: highlightExampleFile(file.content, language),
      language,
    },
  }];
};

/**
 * Handles the files of example folders in the examples libraries.
 * Other files, like markdown docs, are left to the other extractors.
 */
export const exampleFileExtractor = (sections: ReadonlyArray<ExampleSection>): DaffDocsExtractor => {
  // read the bases in each test, since a section can be added after the extractor is created
  const bases = (): Array<string> => sections.map((section) => `/${section.base}/`);

  return {
    name: 'example-file',
    test: (path) => bases().some((base) => path.startsWith(base) && !!exampleName(path.slice(base.length))),
    extract: extractExampleFile,
  };
};
