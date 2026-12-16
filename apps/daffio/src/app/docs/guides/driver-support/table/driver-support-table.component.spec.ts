import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DaffioDriverSupportTableComponent } from './driver-support-table.component';
import { DaffioDriverSupportMatrix } from '../../../../../../docs/driver-support/type';

describe('@daffodil/daffio | DaffioDriverSupportTableComponent', () => {
  let fixture: ComponentFixture<DaffioDriverSupportTableComponent>;
  let component: DaffioDriverSupportTableComponent;
  let element: HTMLElement;

  const matrix: DaffioDriverSupportMatrix = {
    platforms: [
      { id: 'magento', label: 'Magento', selected: true },
      { id: 'shopify', label: 'Shopify', selected: true },
      { id: 'in-memory', label: 'In-memory', selected: false },
    ],
    areas: [
      {
        label: 'Catalog',
        packages: [
          { name: '@daffodil/product', path: '/docs/packages/product', platforms: ['magento', 'shopify', 'in-memory']},
          { name: '@daffodil/reviews', path: '/docs/packages/reviews', platforms: ['magento']},
        ],
      },
      {
        label: 'Cart',
        packages: [
          { name: '@daffodil/cart', path: '/docs/packages/cart', platforms: ['magento', 'in-memory']},
        ],
      },
    ],
  };

  const headers = () => Array.from(element.querySelectorAll('thead .daffio-driver-support-table__platform'))
    .map((th) => (<HTMLElement>th).dataset['label']);
  const rows = () => Array.from(element.querySelectorAll('tbody th[scope="row"] a'))
    .map((link) => link.textContent.trim());
  const summary = (name: string) => {
    const link = element.querySelector(`a[title="${name}"]`);
    return element.querySelector(`[id="${link?.getAttribute('aria-describedby')}"]`)?.textContent.trim();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    fixture = TestBed.createComponent(DaffioDriverSupportTableComponent);
    fixture.componentRef.setInput('matrix', matrix);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should show the platforms that are selected by default', () => {
    expect(headers()).toEqual(['Magento', 'Shopify']);
  });

  it('should show every package by default', () => {
    expect(rows()).toEqual(['@daffodil/product', '@daffodil/reviews', '@daffodil/cart']);
  });

  it('should add a column when a platform is selected', () => {
    component.togglePlatform('in-memory');
    fixture.detectChanges();

    expect(headers()).toEqual(['Magento', 'Shopify', 'In-memory']);
  });

  it('should mark the platforms a package has drivers for', () => {
    const cells = Array.from(element.querySelectorAll('tbody tr.daffio-driver-support-table__package')[1].querySelectorAll('td'));

    expect(cells.map((cell) => cell.classList.contains('yes'))).toEqual([true, false]);
  });

  it('should describe which shown platforms each package has drivers for', () => {
    expect(summary('@daffodil/product')).toEqual('Drivers for Magento and Shopify');
    expect(summary('@daffodil/reviews')).toEqual('Drivers for Magento. None for Shopify');
  });

  it('should update the package descriptions when the platforms change', () => {
    component.togglePlatform('magento');
    fixture.detectChanges();

    expect(summary('@daffodil/cart')).toEqual('No drivers for Shopify');
  });

  it('should mark which platforms are selected', () => {
    const chips = Array.from(element.querySelectorAll('.daffio-driver-support-table__chip'));

    expect(chips.map((chip) => chip.getAttribute('aria-pressed'))).toEqual(['true', 'true', 'false']);
  });

  it('should filter packages by name', () => {
    component.queryControl.setValue('@daffodil/REV');
    fixture.detectChanges();

    expect(rows()).toEqual(['@daffodil/reviews']);
    expect(element.querySelector('mark')?.textContent).toEqual('rev');
  });

  it('should link each package to its docs', () => {
    const link = element.querySelector('tbody a');

    expect(link?.getAttribute('href')).toEqual('/docs/packages/product');
  });

  it('should ask for a platform when none are selected', () => {
    component.togglePlatform('magento');
    component.togglePlatform('shopify');
    fixture.detectChanges();

    expect(element.textContent).toContain('Select at least one platform');
  });
});
