import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsGetSearchEntryPath } from './search-entry-path';

describe('daffDocsGetSearchEntryPath', () => {
  it('should map a guide to its entry', () => {
    expect(daffDocsGetSearchEntryPath('/docs/guides/essentials/drivers')).toEqual('docs/search-index/guides/essentials/drivers.json');
  });

  it('should make the capital letters of an API page safe', () => {
    expect(daffDocsGetSearchEntryPath('/docs/api/cart/DaffCart')).toEqual('docs/search-index/api/cart/d_affc_art.json');
  });

  it('should keep the folders of a design page', () => {
    expect(daffDocsGetSearchEntryPath('/docs/design/components/button')).toEqual('docs/search-index/design/components/button.json');
  });

  it('should put the entry of a page outside the docs in the search index of its first folder', () => {
    expect(daffDocsGetSearchEntryPath('/handbook/Intro')).toEqual('handbook/search-index/i_ntro.json');
  });

  it('should throw for a path that is not a page', () => {
    expect(() => daffDocsGetSearchEntryPath('/handbook')).toThrowError();
    expect(() => daffDocsGetSearchEntryPath('/docs/../secrets')).toThrowError();
    expect(() => daffDocsGetSearchEntryPath('docs/guides')).toThrowError();
  });
});
