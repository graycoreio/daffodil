import {
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {
  Component,
  signal,
  ChangeDetectionStrategy,
  WritableSignal,
} from '@angular/core';
import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';

import {
  DaffSidebarComponent,
  DaffSidebarModeEnum,
} from '@daffodil/design/sidebar';

import { DaffioSidebarViewportContainer } from './sidebar-viewport.component';
import { DaffioSidebarRegistration } from '../../interfaces/registration.type';
import { DaffioSidebarService } from '../../services/sidebar.service';


@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '',
})
class TestComponent {}

describe('DaffioSidebarViewportContainer', () => {
  let component: DaffioSidebarViewportContainer;
  let fixture: ComponentFixture<DaffioSidebarViewportContainer>;

  let daffSidebar: DaffSidebarComponent;

  let activeRegistration: WritableSignal<DaffioSidebarRegistration>;
  let mode: WritableSignal<DaffSidebarModeEnum>;
  let sidebarServiceSpy: jasmine.SpyObj<DaffioSidebarService>;

  beforeEach(waitForAsync(() => {
    activeRegistration = signal({
      id: 'id',
    });
    mode = signal<DaffSidebarModeEnum>(DaffSidebarModeEnum.Over);
    sidebarServiceSpy = jasmine.createSpyObj(
      'DaffioSidebarService',
      ['close'],
      {
        activeRegistration,
        mode,
      },
    );

    TestBed.configureTestingModule({
      imports: [
        TestComponent,
        DaffioSidebarViewportContainer,
        NoopAnimationsModule,
      ],
      providers: [
        provideRouter([]),
        {
          provide: DaffioSidebarService,
          useValue: sidebarServiceSpy,
        },
        provideMockStore(),
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DaffioSidebarViewportContainer);
    component = fixture.componentInstance;

    fixture.detectChanges();
    daffSidebar = fixture.debugElement.query(By.css('daff-sidebar')).componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the sidebar inside a `daff-viewport`', () => {
    expect(fixture.debugElement.query(By.css('daff-viewport daff-sidebar')).componentInstance).toBe(daffSidebar);
  });

  it('should pass the mode to the sidebar', () => {
    expect(daffSidebar.mode()).toEqual(DaffSidebarModeEnum.Over);
  });

  describe('when there is a active registered component for the sidebar header', () => {
    beforeEach(() => {
      activeRegistration.set({
        id: 'id',
        header: TestComponent,
      });
      fixture.detectChanges();
    });

    it('should render the sidebar header', () => {
      const sidebarHeader = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarHeader).toBeTruthy();
    });
  });

  describe('when there is a active registered component for the sidebar header with a custom strategy', () => {
    beforeEach(() => {
      activeRegistration.set({
        id: 'id',
        header: TestComponent,
        headerStrategy: () => false,
      });
      fixture.detectChanges();
    });

    it('should not render the sidebar header', () => {
      const sidebarHeader = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarHeader).toBeFalsy();
    });
  });

  describe('when there is not a active registered component for the sidebar header', () => {
    beforeEach(() => {
      activeRegistration.set({
        id: 'id',
      });
      fixture.detectChanges();
    });

    it('should not render the sidebar header', () => {
      const sidebarHeader = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarHeader).toBeFalsy();
    });
  });

  describe('when there is a active registered component for the sidebar footer', () => {
    beforeEach(() => {
      activeRegistration.set({
        id: 'id',
        footer: TestComponent,
      });
      fixture.detectChanges();
    });

    it('should render the sidebar footer', () => {
      const sidebarFooter = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarFooter).toBeTruthy();
    });
  });

  describe('when there is a active registered component for the sidebar footer with a custom strategy', () => {
    beforeEach(() => {
      activeRegistration.set({
        id: 'id',
        footer: TestComponent,
        footerStrategy: () => false,
      });
      fixture.detectChanges();
    });

    it('should not render the sidebar footer', () => {
      const sidebarHeader = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarHeader).toBeFalsy();
    });
  });

  describe('when there is not a active registered component for the sidebar footer', () => {
    beforeEach(() => {
      activeRegistration.set({
        id: 'id',
      });
      fixture.detectChanges();
    });

    it('should not render the sidebar footer', () => {
      const sidebarFooter = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarFooter).toBeFalsy();
    });
  });

  describe('when there is a active registered component for the sidebar body', () => {
    beforeEach(() => {
      activeRegistration.set({
        id: 'id',
        body: TestComponent,
      });
      fixture.detectChanges();
    });

    it('should render the sidebar body', () => {
      const sidebarBody = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarBody).toBeTruthy();
    });
  });

  describe('when there is not a active registered component for the sidebar body', () => {
    beforeEach(() => {
      activeRegistration.set({
        id: 'id',
      });
      fixture.detectChanges();
    });

    it('should not render the sidebar body', () => {
      const sidebarBody = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarBody).toBeFalsy();
    });
  });

  describe('when the sidebar mode is side-fixed', () => {
    beforeEach(() => {
      mode.set(DaffSidebarModeEnum.SideFixed);
      fixture.detectChanges();
    });

    it('should not render the sidebar header', () => {
      const sidebarHeader = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarHeader).toBeFalsy();
    });

    it('should not render the sidebar footer', () => {
      const sidebarFooter = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarFooter).toBeFalsy();
    });
  });

  describe('when the sidebar mode is not side-fixed and there are named views for the header and footer', () => {
    beforeEach(() => {
      activeRegistration.set({
        id: 'id',
        header: TestComponent,
        footer: TestComponent,
      });
      fixture.detectChanges();
    });

    it('should render the sidebar header', () => {
      const sidebarHeader = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarHeader).toBeTruthy();
    });

    it('should render the sidebar footer', () => {
      const sidebarFooter = fixture.debugElement.query(By.directive(TestComponent));
      expect(sidebarFooter).toBeTruthy();
    });
  });
});
