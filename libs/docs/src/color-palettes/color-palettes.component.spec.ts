import {
  Component,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  waitForAsync,
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DaffDocsColorPalette } from '@daffodil/docs-compiler/color-palettes/contract';

import { DaffDocsColorPalettesComponent } from './color-palettes.component';

@Component({
  template: `
		<daff-docs-color-palettes [palettes]="palettesValue"></daff-docs-color-palettes>
	`,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DaffDocsColorPalettesComponent,
  ],
})
class WrapperComponent {
  palettesValue: Array<DaffDocsColorPalette> = [];
}

describe('@daffodil/docs-components | DaffDocsColorPalettesComponent', () => {
  let component: DaffDocsColorPalettesComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let wrapper: WrapperComponent;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        WrapperComponent,
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    wrapper = fixture.componentInstance;
    fixture.detectChanges();
    component = fixture.debugElement.query(By.directive(DaffDocsColorPalettesComponent)).componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render each palette with its shades, labeled without the daff- prefix', () => {
    wrapper.palettesValue = [
      { name: 'daff-Blue', shades: [{ step: 10, color: '#e6f0ff' }, { step: 20, color: '#b3d1ff' }]},
      { name: 'daff-red', shades: [{ step: 10, color: '#ffe6e6' }]},
    ];
    fixture.detectChanges();

    const blue = fixture.debugElement.query(By.css('.daff-docs-color-palette.daff-docs-color-palette__brand-daff-blue'));
    expect(blue.query(By.css('.daff-docs-color-palette__name')).nativeElement.textContent.trim()).toEqual('Blue');
    expect(blue.queryAll(By.css('[daffDocsColorStripHex]')).map((hex) => hex.nativeElement.textContent)).toEqual(['#e6f0ff', '#b3d1ff']);
    expect(fixture.debugElement.query(By.css('.daff-docs-color-palette__brand-daff-red'))).toBeTruthy();
  });

  it('should render nothing without palettes', () => {
    expect(fixture.debugElement.queryAll(By.css('.daff-docs-color-palette'))).toEqual([]);
  });
});
