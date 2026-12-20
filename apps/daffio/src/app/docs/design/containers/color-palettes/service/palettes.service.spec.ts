import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { DaffDocsColorPalette } from '@daffodil/docs-compiler/color-palettes/contract';

import {
  DaffioColorPaletteService,
  DOCS_LOCATION,
} from './palettes.service';
import {
  DaffioAssetFetchService,
  DaffioAssetFetchServiceInterface,
} from '../../../../../core/assets/fetch/service.interface';

describe('@daffodil/daffio | DaffioColorPaletteService', () => {
  let service: DaffioColorPaletteService;
  let fetchAssetServiceSpy: jasmine.SpyObj<DaffioAssetFetchServiceInterface>;

  beforeEach(() => {
    fetchAssetServiceSpy = jasmine.createSpyObj('DaffioAssetFetchService', ['fetch']);

    TestBed.configureTestingModule({
      providers: [
        DaffioColorPaletteService,
        {
          provide: DaffioAssetFetchService,
          useValue: fetchAssetServiceSpy,
        },
      ],
    });

    service = TestBed.inject(DaffioColorPaletteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('and the get method', () => {
    it('should return the color palettes', (done) => {
      const palettes: Array<DaffDocsColorPalette> = [{ name: 'daff-blue', shades: [{ step: 10, color: '#e6f0ff' }]}];
      fetchAssetServiceSpy.fetch.and.returnValue(of(palettes));

      service.get().subscribe((resp) => {
        expect(resp).toEqual(palettes);
        expect(fetchAssetServiceSpy.fetch).toHaveBeenCalledWith(
          `/assets/${DOCS_LOCATION}.json`,
          DOCS_LOCATION,
        );
        done();
      });
    });
  });
});
