import { OverlayContainer } from '@angular/cdk/overlay';
import {
  Component,
  ViewContainerRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  TestBed,
  waitForAsync,
  ComponentFixture,
  flush,
  fakeAsync,
  tick,
} from '@angular/core/testing';

import { DaffModalComponent } from '../../modal/modal.component';
import { DaffModalService } from '../modal.service';

@Component({
  selector: 'daff-dynamic-component',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
		<p>It works!</p>
	`,
})
class DynamicComponent {}

@Component({
  selector: 'daff-dynamic-component-two',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
		<p>It works!</p>
	`,
})
class DynamicTwoComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class WrapperComponent {
  constructor(public viewContainerRef: ViewContainerRef) {}
}

describe('@daffodil/design/modal | DaffModalService', () => {
  let modalService: DaffModalService;
  let service: DaffModalService;
  let overlayContainer: OverlayContainer;
  let overlayContainerElement: HTMLElement;
  let fixture: ComponentFixture<WrapperComponent>;
  let wrapper: WrapperComponent;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DynamicComponent,
        DynamicTwoComponent,
        DaffModalComponent,
        WrapperComponent,
      ],
      providers: [
        DaffModalService,
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    service = TestBed.inject(DaffModalService);
    overlayContainer = TestBed.inject(OverlayContainer);
    overlayContainerElement = overlayContainer.getContainerElement();
    fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    wrapper = fixture.componentInstance;
    modalService = TestBed.inject(DaffModalService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should be able to open a modal with a given component', () => {
    expect(overlayContainerElement.textContent).not.toContain('It works!');
    service.open(DynamicComponent);
    expect(overlayContainerElement.textContent).toContain('It works!');
  });

  it('should allow a user to override what happens when the backdrop is clicked', () => {
    let count = 0;
    service.open(DynamicComponent, {
      onBackdropClicked: () => {
        count++;
      },
    });
    const backdrop = <HTMLElement>overlayContainerElement.querySelector(
      '.cdk-overlay-backdrop',
    );
    backdrop.click();
    expect(count).toEqual(1);
    expect(overlayContainerElement.textContent).toContain('It works!');
  });

  it('should close any previously opened modals', fakeAsync(() => {
    modalService.open(DynamicComponent);
    modalService.open(DynamicComponent);

    fixture.detectChanges();
    tick(300);
    flush();

    expect(
      overlayContainerElement.querySelectorAll('daff-dynamic-component').length,
    ).toEqual(1);
  }));

  it('should not throw when a modal is closed again while it is closing', fakeAsync(() => {
    const ref = modalService.open(DynamicComponent);

    ref.close();
    overlayContainerElement.querySelector('daff-modal').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    ref.close();

    expect(() => {
      tick(300);
      flush();
    }).not.toThrow();
    expect(overlayContainerElement.querySelector('daff-modal')).toBeNull();
  }));

  it('should close all modals except the last one opened', fakeAsync(() => {
    modalService.open(DynamicComponent);
    modalService.open(DynamicTwoComponent);

    fixture.detectChanges();
    tick(300);
    flush();

    expect(
      overlayContainerElement.querySelector('daff-dynamic-component-two'),
    ).toBeDefined();
    expect(
      overlayContainerElement.querySelector('daff-dynamic-component'),
    ).toBeNull();
  }));
});
