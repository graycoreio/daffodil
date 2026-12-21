import { daffioGetCanonicalUrl } from './url';

describe('daffioGetCanonicalUrl', () => {
  it('should append the path to the site URL', () => {
    expect(daffioGetCanonicalUrl('https://www.daff.io', '/docs/guides/essentials/drivers')).toEqual('https://www.daff.io/docs/guides/essentials/drivers');
  });

  it('should drop the query string', () => {
    expect(daffioGetCanonicalUrl('https://www.daff.io', '/docs/api?kind=class')).toEqual('https://www.daff.io/docs/api');
  });

  it('should drop the fragment', () => {
    expect(daffioGetCanonicalUrl('https://www.daff.io', '/docs/guides/essentials/drivers#overview')).toEqual('https://www.daff.io/docs/guides/essentials/drivers');
  });

  it('should drop a trailing slash', () => {
    expect(daffioGetCanonicalUrl('https://www.daff.io', '/docs/guides/')).toEqual('https://www.daff.io/docs/guides');
  });

  it('should keep the slash of the home page', () => {
    expect(daffioGetCanonicalUrl('https://www.daff.io', '/')).toEqual('https://www.daff.io/');
  });

  it('should keep the slash of the home page when it has a query string', () => {
    expect(daffioGetCanonicalUrl('https://www.daff.io', '/?ref=github')).toEqual('https://www.daff.io/');
  });
});
