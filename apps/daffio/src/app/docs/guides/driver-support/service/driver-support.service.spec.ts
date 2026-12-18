import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { DaffioDriverSupportService } from './driver-support.service';
import { DaffioDriverSupportMatrix } from '../../../../../../docs/driver-support/type';
import {
  DaffioAssetFetchService,
  DaffioAssetFetchServiceInterface,
} from '../../../../core/assets/fetch/service.interface';
import { DAFFIO_DOCS_PATH_TOKEN } from '../../../services/docs-path.token';

describe('@daffodil/daffio | DaffioDriverSupportService', () => {
  let service: DaffioDriverSupportService;
  let fetchAssetSpy: jasmine.SpyObj<DaffioAssetFetchServiceInterface>;

  beforeEach(() => {
    fetchAssetSpy = jasmine.createSpyObj('DaffioAssetFetchService', ['fetch']);

    TestBed.configureTestingModule({
      providers: [
        { provide: DaffioAssetFetchService, useValue: fetchAssetSpy },
        { provide: DAFFIO_DOCS_PATH_TOKEN, useValue: '/assets/docs' },
      ],
    });

    service = TestBed.inject(DaffioDriverSupportService);
  });

  it('should fetch the generated matrix', (done) => {
    const matrix: DaffioDriverSupportMatrix = {
      platforms: [{ id: 'magento', label: 'Magento', selected: true }],
      areas: [{ label: 'Cart', packages: [{ name: '@daffodil/cart', path: '/docs/packages/cart', platforms: ['magento']}]}],
    };
    fetchAssetSpy.fetch.and.returnValue(of(matrix));

    service.get().subscribe((result) => {
      expect(result).toEqual(matrix);
      expect(fetchAssetSpy.fetch).toHaveBeenCalledWith('/assets/docs/docs/driver-support.json', 'docs/driver-support');
      done();
    });
  });
});
