import { TestBed } from '@angular/core/testing';

import { DaffDocKind } from '@daffodil/docs';

import { DAFFIO_DOCS_INDEX_LOADERS } from './loaders.token';

describe('DAFFIO_DOCS_INDEX_LOADERS', () => {
  it('should have a loader for the index of each kind of docs with a list page', () => {
    const loaders = TestBed.inject(DAFFIO_DOCS_INDEX_LOADERS);

    expect(Object.keys(loaders).sort()).toEqual([
      DaffDocKind.API,
      DaffDocKind.EXPLANATION,
      DaffDocKind.GUIDE,
      DaffDocKind.PACKAGE,
    ].sort());
  });

  it('should load the nav index of the explanations', async () => {
    const module = await TestBed.inject(DAFFIO_DOCS_INDEX_LOADERS)[DaffDocKind.EXPLANATION]();

    expect((<{ children: Array<unknown> }>module.default).children.length).toBeGreaterThan(0);
  });
});
