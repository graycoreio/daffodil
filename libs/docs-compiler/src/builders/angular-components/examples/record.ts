import type {
  DaffDocExampleSource,
  DaffDocExampleSourceFile,
} from '../../../contract';
import type { DaffDocsRecord } from '../../../model/public_api';

/**
 * The record type of one source file of an example.
 */
export const EXAMPLE_FILE_TYPE = 'example-file';

/**
 * The record type of an example, which groups its files.
 */
export const EXAMPLE_TYPE = 'example';

/**
 * One source file of an example, such as its component class or template.
 * It has no output path, since it is only written as part of its example.
 */
export interface ExampleFileRecord extends DaffDocsRecord {
  type: typeof EXAMPLE_FILE_TYPE;
  /**
   * The name of the example that the file belongs to, which is its folder name.
   */
  example: string;
  file: DaffDocExampleSourceFile;
}

/**
 * An example and all of its files.
 */
export interface ExampleRecord extends DaffDocsRecord {
  type: typeof EXAMPLE_TYPE;
  example: DaffDocExampleSource;
}

export const isExampleFile = (record: DaffDocsRecord): record is ExampleFileRecord =>
  record.type === EXAMPLE_FILE_TYPE;

export const isExample = (record: DaffDocsRecord): record is ExampleRecord =>
  record.type === EXAMPLE_TYPE;
