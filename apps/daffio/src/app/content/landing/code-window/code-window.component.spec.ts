import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { DaffioCodeWindowComponent } from './code-window.component';

describe('DaffioCodeWindowComponent', () => {
  let fixture: ComponentFixture<DaffioCodeWindowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DaffioCodeWindowComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DaffioCodeWindowComponent);
  });

  it('should show the name of the file', () => {
    fixture.componentRef.setInput('name', 'app.config.ts');
    fixture.componentRef.setInput('code', 'const a = 1;');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.daffio-code-window__name').textContent).toEqual('app.config.ts');
  });

  it('should show highlighted HTML', () => {
    fixture.componentRef.setInput('name', 'app.config.ts');
    fixture.componentRef.setInput('html', '<span class="hljs-keyword">const</span> a = 1;');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('code .hljs-keyword').textContent).toEqual('const');
  });

  it('should show plain code as text', () => {
    fixture.componentRef.setInput('name', 'tree');
    fixture.componentRef.setInput('code', '<app-root>');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('code').textContent).toEqual('<app-root>');
  });
});
