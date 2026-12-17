import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { resolveApiLinks } from './resolve-links';

describe('resolveApiLinks', () => {
  const resolveLink = (href: string) => href === '/libs/design/toast/README.md' ? '/docs/design/components/toast' : undefined;
  const isApiRecord = (record: { collection: string }) => record.collection === 'api';

  it('should replace a link in the files of an API record that resolves, and keep its anchor', () => {
    const deadLink = vi.fn();
    const content = JSON.stringify({
      sourcePath: '/libs/cart/src/facade.ts',
      description: '<p>Use <a href="/libs/design/toast/README.md">Toast</a> or <a href="/libs/design/toast/README.md#usage">its usage</a>.</p>',
    }, null, 2);

    const graph = resolveApiLinks({
      records: [{
        collection: 'api',
        type: 'class',
        id: 'docs/api/cart/d_affc_artf_acade.json',
        title: 'DaffCartFacade',
        apiFiles: [{ path: 'docs/api/cart/d_affc_artf_acade.json', content }],
      }],
    }, new Set(['/libs/design/toast/README.md']), { resolveLink, deadLink }, isApiRecord);

    expect(JSON.parse(<string>(<any>graph.records[0]).apiFiles[0].content).description).toEqual(
      '<p>Use <a href="/docs/design/components/toast">Toast</a> or <a href="/docs/design/components/toast#usage">its usage</a>.</p>',
    );
    expect(deadLink).not.toHaveBeenCalled();
  });

  it('should keep a link that does not resolve as it is written and report it with the source file of the doc', () => {
    const deadLink = vi.fn();
    const content = JSON.stringify({
      sourcePath: '/libs/driver/shopify/src/types.ts',
      description: '<p>Refer to <a href="/docs/apps/build/custom-data">custom data</a>.</p>',
    });

    const graph = resolveApiLinks({
      records: [{
        collection: 'api',
        type: 'interface',
        id: 'docs/api/driver/shopify/s_hopifyc_ustomer.json',
        title: 'ShopifyCustomer',
        apiFiles: [
          {
            path: 'docs/search-index/api/driver/shopify/s_hopifyc_ustomer.json',
            content: JSON.stringify({ id: '/docs/api/driver/shopify/ShopifyCustomer', contents: '<a href="/docs/apps/build/custom-data">' }),
          },
          { path: 'docs/api/driver/shopify/s_hopifyc_ustomer.json', content },
        ],
      }],
    }, new Set(['/docs/apps/build/custom-data']), { resolveLink, deadLink }, isApiRecord);

    expect((<any>graph.records[0]).apiFiles[1].content).toEqual(content);
    expect(deadLink.mock.calls).toEqual([['/libs/driver/shopify/src/types.ts', '/docs/apps/build/custom-data']]);
  });

  it('should resolve a link with the source file of the doc that has it', () => {
    const content = JSON.stringify({
      sourcePath: '/libs/driver/shopify/src/codegen/generated-shopify-types.ts',
      description: '<p>Refer to <a href="/docs/apps/build/custom-data">custom data</a>.</p>',
    });
    const bySource = (href: string, _from: unknown, source?: string) =>
      source === '/libs/driver/shopify/src/codegen/generated-shopify-types.ts' ? `https://shopify.dev${href}` : undefined;

    const graph = resolveApiLinks({
      records: [{
        collection: 'api',
        type: 'interface',
        id: 'docs/api/driver/shopify/c_ollection.json',
        title: 'Collection',
        apiFiles: [{ path: 'docs/api/driver/shopify/c_ollection.json', content }],
      }],
    }, new Set(['/docs/apps/build/custom-data']), { resolveLink: bySource, deadLink: vi.fn() }, isApiRecord);

    expect(JSON.parse(<string>(<any>graph.records[0]).apiFiles[0].content).description).toEqual(
      '<p>Refer to <a href="https://shopify.dev/docs/apps/build/custom-data">custom data</a>.</p>',
    );
  });

  it('should replace a link in the API docs that a component record embeds', () => {
    const deadLink = vi.fn();

    const graph = resolveApiLinks({
      records: [{
        collection: 'design',
        type: 'component',
        id: 'components/notification',
        title: 'Notification',
        sourcePath: '/libs/design/notification/README.md',
        api: {
          component: [{
            name: 'DaffNotificationComponent',
            sourcePath: '/libs/design/notification/src/notification.component.ts',
            description: '<p>Use <a href="/libs/design/toast/README.md">Toast</a> for app-level alerts.</p>',
          }],
        },
      }],
    }, new Set(['/libs/design/toast/README.md']), { resolveLink, deadLink }, isApiRecord);

    expect((<any>graph.records[0]).api.component[0].description)
      .toEqual('<p>Use <a href="/docs/design/components/toast">Toast</a> for app-level alerts.</p>');
    expect(deadLink).not.toHaveBeenCalled();
  });

  it('should leave a link alone that only starts with an unresolved link', () => {
    const deadLink = vi.fn();
    const description = '<p>See <a href="/libs/design/toast/README.mdx">Toast</a>.</p>';

    const graph = resolveApiLinks({
      records: [{
        collection: 'design',
        type: 'component',
        id: 'components/notification',
        title: 'Notification',
        api: { component: [{ name: 'DaffNotificationComponent', description }]},
      }],
    }, new Set(['/libs/design/toast/README.md']), { resolveLink, deadLink }, isApiRecord);

    expect((<any>graph.records[0]).api.component[0].description).toEqual(description);
    expect(deadLink).not.toHaveBeenCalled();
  });

  it('should link to a symbol that was not known when the doc was rendered', () => {
    const deadLink = vi.fn();
    const content = JSON.stringify({
      sourcePath: '/libs/cart/src/cart.ts',
      description: '<p>Shown by <a href="DaffCartButton">DaffCartButton</a>, see <a href="DaffCartButton#size">its size</a>, in a <a href="DaffCartPage#title"><code>title</code></a>.</p>',
    }, null, 2);

    const graph = resolveApiLinks({
      records: [{
        collection: 'api',
        type: 'interface',
        id: 'docs/api/cart/d_affc_art.json',
        title: 'DaffCart',
        apiFiles: [{ path: 'docs/api/cart/d_affc_art.json', content }],
      }],
    }, new Set(), { resolveLink, deadLink }, isApiRecord, {
      names: new Set(['DaffCartButton', 'DaffCartPage']),
      resolve: (name) => ({
        DaffCartButton: '/docs/design/components/cart-button?tab=api-tab#daffcartbutton',
        DaffCartPage: '/docs/api/cart/DaffCartPage',
      })[name],
    });

    expect(JSON.parse(<string>(<any>graph.records[0]).apiFiles[0].content).description).toEqual(
      '<p>Shown by <a href="/docs/design/components/cart-button?tab=api-tab#daffcartbutton">DaffCartButton</a>, '
      + 'see <a href="/docs/design/components/cart-button?tab=api-tab#daffcartbutton">its size</a>, '
      + 'in a <a href="/docs/api/cart/DaffCartPage#title"><code>title</code></a>.</p>',
    );
    expect(deadLink).not.toHaveBeenCalled();
  });

  it('should leave only the text of a link to a symbol that does not exist, and report it', () => {
    const deadLink = vi.fn();
    const content = JSON.stringify({
      sourcePath: '/libs/search/src/search.module.ts',
      description: '<p>Mocks <a href="DaffSearchFacade">DaffSearchFacade</a>, not <a href="DaffSearchFacades">others</a>.</p>',
    });

    const graph = resolveApiLinks({
      records: [
        {
          collection: 'api',
          type: 'class',
          id: 'docs/api/search/d_affs_earchm_odule.json',
          title: 'DaffSearchModule',
          apiFiles: [{ path: 'docs/api/search/d_affs_earchm_odule.json', content }],
        },
        {
          collection: 'design',
          type: 'component',
          id: 'components/search',
          title: 'Search',
          api: { component: [{ name: 'DaffSearchComponent', sourcePath: '/libs/design/search/src/search.component.ts', description: '<a href="DaffSearchFacade#search">the search</a>' }]},
        },
      ],
    }, new Set(), { resolveLink, deadLink }, isApiRecord, { names: new Set(['DaffSearchFacade']), resolve: () => undefined });

    expect(JSON.parse(<string>(<any>graph.records[0]).apiFiles[0].content).description)
      .toEqual('<p>Mocks DaffSearchFacade, not <a href="DaffSearchFacades">others</a>.</p>');
    expect((<any>graph.records[1]).api.component[0].description).toEqual('the search');
    expect(deadLink.mock.calls).toEqual([
      ['/libs/search/src/search.module.ts', 'DaffSearchFacade'],
      ['/libs/design/search/src/search.component.ts', 'DaffSearchFacade'],
    ]);
  });

  it('should return the records that have none of the links as they are', () => {
    const record = { collection: 'guides', type: 'article', id: 'intro', title: 'Intro', contents: '<p>Intro</p>' };

    const graph = resolveApiLinks({ records: [record]}, new Set(['/libs/design/toast/README.md']), { resolveLink, deadLink: vi.fn() }, isApiRecord);

    expect(graph.records[0]).toBe(record);
  });
});
