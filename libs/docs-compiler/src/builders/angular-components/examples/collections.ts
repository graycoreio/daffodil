
import { EXAMPLE_FILE_TYPE } from './record';
import type { ExampleSection } from './section';
import type { DaffDocsCollection } from '../../../model/public_api';

/**
 * The files of the example folders, like `button/src/basic-button/basic-button.component.ts`.
 */
const EXAMPLE_FILES = ['*/src/*/*.*'];

/**
 * One collection for each examples library. Each file is its own record,
 * so that editing one file only reads that file again.
 * The examples plugin groups the files into examples.
 */
export const exampleCollections = (sections: ReadonlyArray<ExampleSection>): Array<DaffDocsCollection> =>
  sections.map((section) => ({
    name: section.collection,
    base: section.base,
    include: EXAMPLE_FILES,
    type: EXAMPLE_FILE_TYPE,
  }));
