import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  addApiDocs,
  apiRecords,
} from './plugin';
import {
  DaffDocsApiRole,
  type DaffEmbeddedApiDoc,
} from '../../contract';
import type { DaffodilDocRecord } from '../record';

describe('apiRecords', () => {
  it('should create one record per doc, with the files of the doc', () => {
    const cart = { docType: 'interface', name: 'DaffCart', path: '/docs/api/cart/DaffCart', outputPath: 'docs/api/cart/d_affc_art.json' };
    const navList = { docType: 'navigation-list', path: '/docs/api', outputPath: 'docs/api/index.json' };

    const records = apiRecords([
      { path: 'docs/search-index/api/docs/api/cart/DaffCart.json', content: '{"id":"/docs/api/cart/DaffCart"}', doc: cart },
      { path: 'docs/api/cart/d_affc_art.json', content: '{\n  "name": "DaffCart"\n}', doc: cart },
      { path: 'docs/api/index.json', content: '{\n  "children": []\n}', doc: navList },
    ]);

    expect(records).toEqual([
      {
        collection: 'api',
        type: 'interface',
        id: 'docs/api/cart/d_affc_art.json',
        title: 'DaffCart',
        path: '/docs/api/cart/DaffCart',
        apiFiles: [
          { path: 'docs/search-index/api/docs/api/cart/DaffCart.json', content: '{"id":"/docs/api/cart/DaffCart"}' },
          { path: 'docs/api/cart/d_affc_art.json', content: '{\n  "name": "DaffCart"\n}' },
        ],
      },
      {
        collection: 'api',
        type: 'navigation-list',
        id: 'docs/api/index.json',
        title: '',
        apiFiles: [{ path: 'docs/api/index.json', content: '{\n  "children": []\n}' }],
      },
    ]);
  });
});

describe('addApiDocs', () => {
  it('should give a component the API docs of its package, grouped by role in the order of the roles', () => {
    const graph = addApiDocs({
      records: [
        { collection: 'design', type: 'component', id: 'button', title: 'Button', apiPackage: 'design/button' },
        { collection: 'guides', type: 'guide', id: 'intro', title: 'Intro' },
      ],
    }, new Map([['design/button', [
      <DaffEmbeddedApiDoc>{ name: 'DaffButtonSize', role: DaffDocsApiRole.TYPE },
      <DaffEmbeddedApiDoc>{ name: 'DaffButtonComponent', role: DaffDocsApiRole.COMPONENT },
      <DaffEmbeddedApiDoc>{ name: 'DaffIconButtonComponent', role: DaffDocsApiRole.COMPONENT },
    ]]]));

    expect(graph.records).toEqual([
      {
        collection: 'design',
        type: 'component',
        id: 'button',
        title: 'Button',
        apiPackage: 'design/button',
        api: {
          component: [{ name: 'DaffButtonComponent', role: 'component' }, { name: 'DaffIconButtonComponent', role: 'component' }],
          type: [{ name: 'DaffButtonSize', role: 'type' }],
        },
      },
      { collection: 'guides', type: 'guide', id: 'intro', title: 'Intro' },
    ]);
    expect(Object.keys((<DaffodilDocRecord>graph.records[0]).api ?? {})).toEqual(['component', 'type']);
  });
});
