import {
  Component,
  DebugElement,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  waitForAsync,
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DaffSidebarComponent } from './sidebar.component';

describe('@daffodil/design/sidebar | DaffSidebarComponent', () => {
  let component: DaffSidebarComponent;
  let fixture: ComponentFixture<DaffSidebarComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DaffSidebarComponent,
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DaffSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('user interactions', () => {
    it('should emit `escapedPressed` when the `ESC` key is pressed', () => {
      spyOn(component.escapePressed, 'emit');

      fixture.nativeElement.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape',
      }));

      fixture.detectChanges();

      expect(component.escapePressed.emit).toHaveBeenCalledWith();
    });

    it('should not emit `escapedPressed` if the event is not triggered ON the `daff-sidebar`', () => {
      spyOn(component.escapePressed, 'emit');

      document.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape',
      }));

      fixture.detectChanges();

      expect(component.escapePressed.emit).not.toHaveBeenCalledWith();
    });
  });
});

@Component({
  template: `
    <div class="host-element">
      <daff-sidebar [mode]="mode" [side]="side"></daff-sidebar>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DaffSidebarComponent,
  ],
})
class DefaultsWrapperComponent {
  side = 'left';
  mode = 'side';
}

describe('DaffSidebarComponent | Defaults', () => {
  let wrapper: DefaultsWrapperComponent;
  let fixture: ComponentFixture<DefaultsWrapperComponent>;
  let component: DaffSidebarComponent;
  let de: DebugElement;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DefaultsWrapperComponent,
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DefaultsWrapperComponent);
    wrapper = fixture.componentInstance;
    fixture.detectChanges();

    de = fixture.debugElement.query(By.css('daff-sidebar'));
    component = de.componentInstance;
  });

  it('should create', () => {
    expect(wrapper).toBeTruthy();
  });

  it('should add a class of "daff-sidebar" to the host element', () => {
    expect(de.classes['daff-sidebar']).toBeTrue();
  });

  it('should set the default side to left', () => {
    expect(de.classes.left).toBeTrue();
  });

  it('should set the default mode to side', () => {
    expect(de.classes.side).toBeTrue();
  });

  it('should set the default width to 240px', () => {
    expect(component.width).toEqual(240);
  });
});

@Component({
  template: `
    <div class="host-element">
      <daff-sidebar (escapePressed)="pressed()" [mode]="mode()" [side]="side()" [open]="open()"></daff-sidebar>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DaffSidebarComponent,
  ],
})
class UsageWrapperComponent {
  open = signal(false);
  side = signal('left');
  mode = signal('side');

  escapePressedCount = 0;

  pressed(): void{
    this.escapePressedCount++;
  }
}

describe('DaffSidebarComponent | Usage', () => {
  let wrapper: UsageWrapperComponent;
  let fixture: ComponentFixture<UsageWrapperComponent>;
  let component: DaffSidebarComponent;
  let de: DebugElement;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        UsageWrapperComponent,
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UsageWrapperComponent);
    wrapper = fixture.componentInstance;
    fixture.detectChanges();

    de = fixture.debugElement.query(By.css('daff-sidebar'));
    component = de.componentInstance;
  });

  it('should create', () => {
    expect(wrapper).toBeTruthy();
  });

  describe('setting the side', () => {
    describe('when side="left"', () => {
      it('should add a class of "left" to the host element', () => {
        wrapper.side.set('left');
        fixture.detectChanges();

        expect(de.classes.left).toBeTrue();
      });
    });

    describe('when side="right"', () => {
      it('should add a class of "right" to the host element', () => {
        wrapper.side.set('right');
        fixture.detectChanges();

        expect(de.classes.right).toBeTrue();
      });
    });
  });

  it('should be able to bind to the Output `escapePressed`', () => {
    component.escapePressed.emit();

    fixture.detectChanges();

    expect(wrapper.escapePressedCount).toEqual(1);
  });

  it('should be able to bind to the input `mode`', () => {
    expect(component.mode()).toEqual('side');
  });

  it('should be able to bind to the input `side`', () => {
    expect(component.side()).toEqual('left');
  });

  it('should be able to bind to the input `open`', () => {
    expect(component.open()).toEqual(false);
  });

  describe('when the sidebar is open', () => {
    it('should add a class of "open" to the host element', () => {
      wrapper.open.set(true);
      fixture.detectChanges();

      expect(de.classes.open).toBeTrue();
    });
  });

  describe('when the sidebar is closed', () => {
    it('should not add a class of "open" to the host element', () => {
      expect(de.classes.open).toBeUndefined();
    });
  });

  describe('when an "over" sidebar opens', () => {
    it('should focus the sidebar', () => {
      wrapper.mode.set('over');
      wrapper.open.set(true);
      fixture.detectChanges();

      expect(document.activeElement).toEqual(de.nativeElement);
    });
  });

  describe('when an "over" sidebar closes', () => {
    it('should restore focus to the previously focused element', () => {
      const button = document.createElement('button');
      document.body.appendChild(button);
      button.focus();

      wrapper.mode.set('over');
      wrapper.open.set(true);
      fixture.detectChanges();
      wrapper.open.set(false);
      fixture.detectChanges();

      expect(document.activeElement).toEqual(button);

      button.remove();
    });
  });

  describe('when a "side" sidebar opens', () => {
    it('should not focus the sidebar', () => {
      wrapper.open.set(true);
      fixture.detectChanges();

      expect(document.activeElement).not.toEqual(de.nativeElement);
    });
  });
});

