import { createSitemap } from './index';

describe('@daffodil/builders | createSitemap', () => {
  const base = 'https://domain.test';

  it('omits changefreq and lastmod when they are not configured', () => {
    expect(createSitemap(['/first', '/second'], base)).toEqual(
      [
        '<?xml version="1.0"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        '    <loc>https://domain.test/first</loc>',
        '  </url>',
        '  <url>',
        '    <loc>https://domain.test/second</loc>',
        '  </url>',
        '</urlset>',
      ].join('\n'),
    );
  });

  it('emits lastmod before changefreq when both are configured', () => {
    expect(createSitemap(['/first', '/second'], base, { lastmod: '2026-12-20', changefreq: 'weekly' })).toEqual(
      [
        '<?xml version="1.0"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        '    <loc>https://domain.test/first</loc>',
        '    <lastmod>2026-12-20</lastmod>',
        '    <changefreq>weekly</changefreq>',
        '  </url>',
        '  <url>',
        '    <loc>https://domain.test/second</loc>',
        '    <lastmod>2026-12-20</lastmod>',
        '    <changefreq>weekly</changefreq>',
        '  </url>',
        '</urlset>',
      ].join('\n'),
    );
  });

  it('emits changefreq without lastmod when only changefreq is configured', () => {
    expect(createSitemap(['/first'], base, { changefreq: 'daily' })).toEqual(
      [
        '<?xml version="1.0"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        '    <loc>https://domain.test/first</loc>',
        '    <changefreq>daily</changefreq>',
        '  </url>',
        '</urlset>',
      ].join('\n'),
    );
  });
});
