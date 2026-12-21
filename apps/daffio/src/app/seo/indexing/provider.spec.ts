import { TestBed } from '@angular/core/testing';
import { Meta } from '@angular/platform-browser';

import { provideDaffioIndexing } from './provider';

describe('provideDaffioIndexing', () => {
  let meta: Meta;

  afterEach(() => {
    meta.removeTag('name="robots"');
  });

  describe('when the site is indexable', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideDaffioIndexing(true),
        ],
      });

      meta = TestBed.inject(Meta);
    });

    it('should not add a robots tag', () => {
      expect(meta.getTag('name="robots"')).toBeNull();
    });
  });

  describe('when the site is not indexable', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          provideDaffioIndexing(false),
        ],
      });

      meta = TestBed.inject(Meta);
    });

    it('should tell search engines not to index the page', () => {
      expect(meta.getTag('name="robots"')?.content).toEqual('noindex');
    });
  });
});
