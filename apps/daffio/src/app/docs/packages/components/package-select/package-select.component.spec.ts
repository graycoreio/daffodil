import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import {
  DaffioDocsPackageSelectComponent,
  DaffioDocsPackageSelectOption,
} from './package-select.component';

describe('DaffioDocsPackageSelectComponent', () => {
  let component: DaffioDocsPackageSelectComponent;
  let fixture: ComponentFixture<DaffioDocsPackageSelectComponent>;

  const cart: DaffioDocsPackageSelectOption = { title: '@daffodil/cart', path: '/docs/packages/cart' };
  const auth: DaffioDocsPackageSelectOption = { title: '@daffodil/auth', path: '/docs/packages/auth' };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DaffioDocsPackageSelectComponent,
        NoopAnimationsModule,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DaffioDocsPackageSelectComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('packages', [auth, cart]);
    fixture.componentRef.setInput('selected', cart);
    fixture.detectChanges();
  });

  it('should show the selected package', () => {
    expect(fixture.nativeElement.querySelector('.daff-select__field').textContent.trim()).toEqual('@daffodil/cart');
  });

  it('should not emit when the selected package is set from outside', () => {
    const emitted: DaffioDocsPackageSelectOption[] = [];
    component.packageChange.subscribe((option) => emitted.push(option));

    fixture.componentRef.setInput('selected', auth);
    fixture.detectChanges();

    expect(emitted).toEqual([]);
  });

  it('should emit the package that the user chooses', () => {
    const emitted: DaffioDocsPackageSelectOption[] = [];
    component.packageChange.subscribe((option) => emitted.push(option));

    component.control.setValue(auth);

    expect(emitted).toEqual([auth]);
  });
});
