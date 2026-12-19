import type { DaffDocExampleSourceFile } from '../../../contract';

/**
 * Matches the path of an example file relative to its library, such as
 * `button/src/basic-button/basic-button.component.ts`, and captures the example's folder name.
 */
const EXAMPLE_FILE = /^[^/]+\/src\/([^/]+)\/[^/]+$/;

/**
 * Returns the name of the example that a file belongs to, or `undefined` if the file isn't in an example folder.
 *
 * @param relativePath the path of the file relative to its examples library.
 */
export const exampleName = (relativePath: string): string | undefined =>
  relativePath.match(EXAMPLE_FILE)?.[1];

/**
 * Returns the language that daff.io highlights a file in, from its extension.
 * Styles are shown as CSS. Any other kind of file has no language.
 */
export const exampleFileLanguage = (fileName: string): DaffDocExampleSourceFile['language'] => {
  switch (fileName.slice(fileName.lastIndexOf('.') + 1)) {
    case 'ts':
      return 'typescript';
    case 'html':
      return 'html';
    case 'scss':
      return 'css';
    default:
      return '';
  }
};
