import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  exampleFileLanguage,
  exampleName,
} from './file';

describe('exampleName', () => {
  it('should be the folder of the example', () => {
    expect(exampleName('button/src/basic-button/basic-button.component.ts')).toEqual('basic-button');
  });

  it('should be undefined for a file next to the example folders', () => {
    expect(exampleName('button/src/public_api.ts')).toBeUndefined();
  });

  it('should be undefined for a file nested deeper in an example folder', () => {
    expect(exampleName('button/src/basic-button/assets/logo.svg')).toBeUndefined();
  });
});

describe('exampleFileLanguage', () => {
  it('should map TypeScript, HTML and styles to the languages daff.io highlights', () => {
    expect(exampleFileLanguage('basic-button.component.ts')).toEqual('typescript');
    expect(exampleFileLanguage('basic-button.component.html')).toEqual('html');
    expect(exampleFileLanguage('basic-button.component.scss')).toEqual('css');
  });

  it('should have no language for other files', () => {
    expect(exampleFileLanguage('data.json')).toEqual('');
  });
});
