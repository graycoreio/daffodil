import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsGetAssetPath } from './asset-path';

describe('@daffodil/docs-compiler/contract | daffDocsGetAssetPath', () => {
  it('should map a guide to its file', () => {
    expect(daffDocsGetAssetPath('/docs/guides/essentials/drivers')).toEqual('docs/guides/essentials/drivers.json');
  });

  it('should map a package to its file', () => {
    expect(daffDocsGetAssetPath('/docs/packages/cart')).toEqual('docs/packages/cart.json');
  });

  it('should make the capital letters of an API doc safe', () => {
    expect(daffDocsGetAssetPath('/docs/api/cart/DaffCart')).toEqual('docs/api/cart/d_affc_art.json');
  });

  it('should keep the folders of the API doc of a subpackage', () => {
    expect(daffDocsGetAssetPath('/docs/api/cart/state/DaffCartFacade'))
      .toEqual('docs/api/cart/state/d_affc_artf_acade.json');
  });

  it('should throw for a path without a leading slash', () => {
    expect(() => daffDocsGetAssetPath('docs/guides/getting-started')).toThrowError();
  });

  it('should map a page outside /docs to the file at its path', () => {
    expect(daffDocsGetAssetPath('/handbook/intro')).toEqual('handbook/intro.json');
  });

  it('should map a page at the top of the site to its file', () => {
    expect(daffDocsGetAssetPath('/welcome')).toEqual('welcome.json');
  });

  it('should throw for the root path', () => {
    expect(() => daffDocsGetAssetPath('/')).toThrowError();
  });

  it('should throw for an empty path', () => {
    expect(() => daffDocsGetAssetPath('')).toThrowError();
  });

  it('should throw for a path with an empty segment', () => {
    expect(() => daffDocsGetAssetPath('/docs/')).toThrowError();
    expect(() => daffDocsGetAssetPath('/docs//guides')).toThrowError();
  });

  it('should throw for a path that leaves the docs assets folder', () => {
    expect(() => daffDocsGetAssetPath('/docs/../../package')).toThrowError();
    expect(() => daffDocsGetAssetPath('/..')).toThrowError();
  });

  it('should throw for a path with a segment that is a dot', () => {
    expect(() => daffDocsGetAssetPath('/docs/./guides')).toThrowError();
  });
});
