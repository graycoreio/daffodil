import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { DaffDocFactory } from '@daffodil/docs/testing';
import { DaffDoc } from '@daffodil/docs-compiler/contract';

import { DaffioDocsService } from './docs.service';
import {
  DaffioAssetFetchService,
  DaffioAssetFetchServiceInterface,
} from '../../core/assets/fetch/service.interface';
import { mockPackages } from '../testing/factories/packages-list.factory';

describe('DaffioDocsService', () => {
  let service: DaffioDocsService;
  let fetchAssetServiceSpy: jasmine.SpyObj<DaffioAssetFetchServiceInterface>;
  let doc: DaffDoc;
  const mockGuideList = mockPackages;

  beforeEach(() => {
    fetchAssetServiceSpy = jasmine.createSpyObj('DaffioAssetFetchService', ['fetch']);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: DaffioAssetFetchService,
          useValue: fetchAssetServiceSpy,
        },
      ],
    });

    service = TestBed.inject(DaffioDocsService);

    doc = TestBed.inject(DaffDocFactory).create();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should be able to retrieve a doc', (done) => {
    fetchAssetServiceSpy.fetch.and.returnValue(of(doc));

    service.get('/docs/my/path').subscribe((apiDoc) => {
      expect(apiDoc).toEqual(doc);
      expect(fetchAssetServiceSpy.fetch).toHaveBeenCalledWith('/assets/docs/my/path.json', '/docs/my/path');
      done();
    });
  });

  it('should fetch an API doc from its case-safe file', (done) => {
    fetchAssetServiceSpy.fetch.and.returnValue(of(doc));

    service.get('/docs/api/cart/DaffCart').subscribe(() => {
      expect(fetchAssetServiceSpy.fetch).toHaveBeenCalledWith('/assets/docs/api/cart/d_affc_art.json', '/docs/api/cart/DaffCart');
      done();
    });
  });

  it('should fetch a page outside /docs from the file at its path', (done) => {
    fetchAssetServiceSpy.fetch.and.returnValue(of(doc));

    service.get('/handbook/intro').subscribe(() => {
      expect(fetchAssetServiceSpy.fetch).toHaveBeenCalledWith('/assets/handbook/intro.json', '/handbook/intro');
      done();
    });
  });

  it('should refuse a path that leaves the docs assets folder', () => {
    expect(() => service.get('/docs/../../other')).toThrowError();
  });
});
