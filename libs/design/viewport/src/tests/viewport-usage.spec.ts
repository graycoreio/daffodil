import {
  Component,
  DebugElement,
  signal,
} from '@angular/core';
import {
  waitForAsync,
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import {
  DaffSidebarComponent,
  DaffSidebarHeaderComponent,
  DaffSidebarMode,
  DaffSidebarSide,
} from '@daffodil/design/sidebar';
import {
  DaffViewportComponent,
  DaffViewportService,
} from '@daffodil/design/viewport';

import { DaffNavPlacement } from '../helpers/nav-placement';

@Component({
  template: `<daff-viewport [navPlacement]="navPlacement()" [stateless]="stateless()"></daff-viewport>`,
  imports: [
    DaffViewportComponent,
  ],
})
class WrapperComponent {
  navPlacement = signal<DaffNavPlacement>('above');
  stateless = signal(false);
}

describe('@daffodil/design/viewport | DaffViewportComponent | Usage', () => {
  let wrapper: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;
  let component: DaffViewportComponent;
  let de: DebugElement;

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

    de = fixture.debugElement.query(By.css('daff-viewport'));

    component = de.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(wrapper).toBeTruthy();
  });

  describe('navPlacement', () => {
    it('should be able to take `navPlacement` as an input', () => {
      expect(component.navPlacement()).toEqual(wrapper.navPlacement());
    });

    it('should add a class of `.beside` if navPlacement="beside"', () => {
      wrapper.navPlacement.set('beside');
      fixture.detectChanges();

      expect(de.nativeElement.classList.contains('beside')).toBeTruthy();
    });

    it('should add a class of `.above` if navPlacement="above"', () => {
      wrapper.navPlacement.set('above');
      fixture.detectChanges();

      expect(de.nativeElement.classList.contains('above')).toBeTruthy();
    });
  });

  it('should be able to take `stateless` as an input', () => {
    expect(component.stateless()).toEqual(wrapper.stateless());
  });
});

@Component({
  template: `
    <daff-viewport>
      <daff-sidebar [mode]="mode()" [side]="side()" [open]="open()">Sidebar content</daff-sidebar>
    </daff-viewport>
  `,
  imports: [
    DaffViewportComponent,
    DaffSidebarComponent,
  ],
})
class SidebarWrapperComponent {
  mode = signal<DaffSidebarMode>('under');
  side = signal<DaffSidebarSide>('left');
  open = signal(false);
}

describe('@daffodil/design/viewport | DaffViewportComponent | Sidebar State', () => {
  let wrapper: SidebarWrapperComponent;
  let fixture: ComponentFixture<SidebarWrapperComponent>;
  let viewport: DebugElement;
  let sidebar: DaffSidebarComponent;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        // can be removed once `@angular/animations` is removed from sidebar
        NoopAnimationsModule,
        SidebarWrapperComponent,
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SidebarWrapperComponent);
    wrapper = fixture.componentInstance;

    viewport = fixture.debugElement.query(By.css('daff-viewport'));
    sidebar = fixture.debugElement.query(By.css('daff-sidebar')).componentInstance;

    fixture.detectChanges();
  });

  it('should add the `under-open` animation class when an `under` sidebar is open', () => {
    wrapper.mode.set('under');
    wrapper.open.set(true);
    fixture.detectChanges();

    expect(viewport.nativeElement.classList.contains('under-open')).toBeTrue();
  });

  it('should not add the `under-open` animation class when the `under` sidebar is closed', () => {
    wrapper.mode.set('under');
    wrapper.open.set(false);
    fixture.detectChanges();

    expect(viewport.nativeElement.classList.contains('under-open')).toBeFalse();
  });

  it('should add the `.pad-left` class when a left `side-fixed` sidebar is open', () => {
    wrapper.mode.set('side-fixed');
    wrapper.side.set('left');
    wrapper.open.set(true);
    fixture.detectChanges();

    expect(viewport.nativeElement.classList.contains('pad-left')).toBeTrue();
  });

  it('should add the `.pad-right` class when a right `side-fixed` sidebar is open', () => {
    wrapper.mode.set('side-fixed');
    wrapper.side.set('right');
    wrapper.open.set(true);
    fixture.detectChanges();

    expect(viewport.nativeElement.classList.contains('pad-right')).toBeTrue();
  });

  it('should bind the `--daff-viewport-content-shift` style to the open `under` sidebar width', () => {
    wrapper.mode.set('under');
    wrapper.side.set('left');
    wrapper.open.set(true);
    fixture.detectChanges();

    expect(viewport.nativeElement.style.getPropertyValue('--daff-viewport-content-shift'))
      .toEqual(`${sidebar.width}px`);
  });
});

@Component({
  template: `
    <daff-viewport [stateless]="stateless()" (backdropClicked)="onBackdropClicked()">
      <daff-sidebar mode="over" side="left" [open]="open()">
        <daff-sidebar-header [dismissible]="true">Title</daff-sidebar-header>
      </daff-sidebar>
    </daff-viewport>
  `,
  imports: [
    DaffViewportComponent,
    DaffSidebarComponent,
    DaffSidebarHeaderComponent,
  ],
})
class StatelessWrapperComponent {
  stateless = signal(false);
  open = signal(false);
  backdropClicks = 0;

  onBackdropClicked() {
    this.backdropClicks++;
  }
}

describe('@daffodil/design/viewport | DaffViewportComponent | Stateless', () => {
  let wrapper: StatelessWrapperComponent;
  let fixture: ComponentFixture<StatelessWrapperComponent>;
  let service: DaffViewportService;
  let sidebar: DaffSidebarComponent;
  let sidebarHeader: DaffSidebarHeaderComponent;
  let backdrop: HTMLElement;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        // can be removed once `@angular/animations` is removed from sidebar
        NoopAnimationsModule,
        StatelessWrapperComponent,
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StatelessWrapperComponent);
    wrapper = fixture.componentInstance;
    service = TestBed.inject(DaffViewportService);

    fixture.detectChanges();

    sidebar = fixture.debugElement.query(By.css('daff-sidebar')).componentInstance;
    sidebarHeader = fixture.debugElement.query(By.css('daff-sidebar-header')).componentInstance;
    backdrop = fixture.debugElement.query(By.css('daff-viewport-backdrop')).nativeElement;
  });

  describe('when `stateless` is false', () => {
    beforeEach(() => {
      wrapper.stateless.set(false);
      fixture.detectChanges();
    });

    it('should open the sidebar when the service opens its side', () => {
      service.open('left');
      fixture.detectChanges();

      expect(sidebar.open()).toBeTrue();
    });

    it('should close the sidebar when the service closes its side', () => {
      service.open('left');
      fixture.detectChanges();
      service.close('left');
      fixture.detectChanges();

      expect(sidebar.open()).toBeFalse();
    });

    it('should close the sidebar and emit `backdropClicked` when the backdrop is clicked', () => {
      service.open('left');
      fixture.detectChanges();
      backdrop.click();
      fixture.detectChanges();

      expect(sidebar.open()).toBeFalse();
      expect(wrapper.backdropClicks).toEqual(1);
    });

    it('should close the sidebar when `ESC` is pressed', () => {
      service.open('left');
      fixture.detectChanges();
      sidebar.escapePressed.emit();
      fixture.detectChanges();

      expect(sidebar.open()).toBeFalse();
    });

    it('should close the sidebar when the sidebar header is dismissed', () => {
      service.open('left');
      fixture.detectChanges();
      sidebarHeader.closeSidebar.emit('left');
      fixture.detectChanges();

      expect(sidebar.open()).toBeFalse();
    });
  });

  describe('when `stateless` is true', () => {
    beforeEach(() => {
      wrapper.stateless.set(true);
      fixture.detectChanges();
    });

    it('should not open the sidebar when the service opens its side', () => {
      service.open('left');
      fixture.detectChanges();

      expect(sidebar.open()).toBeFalse();
    });

    it('should open the sidebar from its `open` input', () => {
      wrapper.open.set(true);
      fixture.detectChanges();

      expect(sidebar.open()).toBeTrue();
    });

    it('should emit `backdropClicked` and leave the sidebar open when the backdrop is clicked', () => {
      wrapper.open.set(true);
      fixture.detectChanges();
      backdrop.click();
      fixture.detectChanges();

      expect(sidebar.open()).toBeTrue();
      expect(wrapper.backdropClicks).toEqual(1);
      expect(service.state().sidebar.left).toBeUndefined();
    });

    it('should leave the sidebar open when `ESC` is pressed', () => {
      wrapper.open.set(true);
      fixture.detectChanges();
      sidebar.escapePressed.emit();
      fixture.detectChanges();

      expect(sidebar.open()).toBeTrue();
      expect(service.state().sidebar.left).toBeUndefined();
    });

    it('should leave the sidebar open when the sidebar header is dismissed', () => {
      wrapper.open.set(true);
      fixture.detectChanges();
      sidebarHeader.closeSidebar.emit('left');
      fixture.detectChanges();

      expect(sidebar.open()).toBeTrue();
      expect(service.state().sidebar.left).toBeUndefined();
    });
  });
});
