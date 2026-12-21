import {
  Component,
  DOCUMENT,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { provideDaffioCanonical } from './provider';

@Component({
  template: '',
})
class TestPageComponent {}

describe('provideDaffioCanonical', () => {
  let document: Document;
  let harness: RouterTestingHarness;

  const getCanonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href');

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'docs/guides/essentials/drivers',
            component: TestPageComponent,
          },
          {
            path: 'why-pwa',
            component: TestPageComponent,
          },
        ]),
        provideDaffioCanonical('https://www.daff.io'),
      ],
    });

    document = TestBed.inject(DOCUMENT);
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    document.head.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
  });

  describe('when navigating to a page with a query string and fragment', () => {
    beforeEach(async () => {
      await harness.navigateByUrl('/docs/guides/essentials/drivers?tab=1#overview');
    });

    it('should point the canonical link at the page without them', () => {
      expect(getCanonical()).toEqual('https://www.daff.io/docs/guides/essentials/drivers');
    });

    describe('and then to another page', () => {
      beforeEach(async () => {
        await harness.navigateByUrl('/why-pwa');
      });

      it('should point the canonical link at the new page', () => {
        expect(getCanonical()).toEqual('https://www.daff.io/why-pwa');
      });

      it('should keep a single canonical link', () => {
        expect(document.head.querySelectorAll('link[rel="canonical"]').length).toEqual(1);
      });
    });
  });
});
