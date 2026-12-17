import {
  describe,
  expect,
  it,
} from 'vitest';

import { highlightExampleFile } from './highlight';

describe('highlightExampleFile', () => {
  it('should highlight TypeScript', () => {
    expect(highlightExampleFile('const a = 1;', 'typescript')).toEqual('<span class="hljs-keyword">const</span> a = <span class="hljs-number">1</span>;');
  });

  it('should highlight styles as CSS', () => {
    expect(highlightExampleFile('.a { color: red; }', 'css')).toEqual('<span class="hljs-selector-class">.a</span> { <span class="hljs-attribute">color</span>: red; }');
  });

  it('should escape a file without a language', () => {
    expect(highlightExampleFile('<b>x</b>', '')).toEqual('&lt;b&gt;x&lt;/b&gt;');
  });
});
