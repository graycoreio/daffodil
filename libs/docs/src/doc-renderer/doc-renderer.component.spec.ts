import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  provideRouter,
  Router,
} from '@angular/router';

import { DaffDocsDesignExample } from '@daffodil/docs-compiler/angular-components/contract';

import { DaffDocsDocRendererComponent } from './doc-renderer.component';
import { DaffDocsExampleViewerComponent } from '../example-viewer/example-viewer.component';


describe('@daffodil/docs | DaffDocsDocRendererComponent', () => {
  let component: DaffDocsDocRendererComponent;
  let fixture: ComponentFixture<DaffDocsDocRendererComponent>;
  let router: Router;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        DaffDocsDocRendererComponent,
      ],
      providers: [
        provideRouter([]),
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl');
    fixture = TestBed.createComponent(DaffDocsDocRendererComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('when contents is set', () => {
    it('should render the HTML content inside the article', () => {
      const testContent = '<p>Test content</p>';
      fixture.componentRef.setInput('contents', testContent);
      fixture.detectChanges();

      const article = fixture.debugElement.query(By.css('daff-article'));
      expect(article.nativeElement.innerHTML).toContain('Test content');
    });
  });

  it('should handle relative links with angular router', () => {
    const testContent = '<a data-anchor href="docs/test">Relative link</a>';
    fixture.componentRef.setInput('contents', testContent);
    fixture.detectChanges();

    const anchor: HTMLAnchorElement = fixture.debugElement.nativeElement.querySelector('[data-anchor]');
    anchor.click();
    fixture.detectChanges();
    expect(router.navigateByUrl).toHaveBeenCalledWith('docs/test');
  });

  it('should not absolute links with angular router', () => {
    const testContent = '<a data-anchor href="javascript://example.com/docs/test">Absolute link</a>';
    fixture.componentRef.setInput('contents', testContent);
    fixture.detectChanges();

    const anchor: HTMLAnchorElement = fixture.debugElement.nativeElement.querySelector('[data-anchor]');
    anchor.click();
    fixture.detectChanges();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  describe('when contents contains example elements', () => {
    it('should replace example elements with example viewer components', () => {
      const contentWithExample = '<example name="test-example"></example>';
      fixture.componentRef.setInput('contents', contentWithExample);
      fixture.detectChanges();

      const exampleViewer = fixture.debugElement.query(By.directive(DaffDocsExampleViewerComponent));
      expect(exampleViewer).toBeTruthy();
    });

    it('should pass the name attribute to the example viewer as its example', () => {
      const contentWithExample = '<example name="my-example-id"></example>';
      fixture.componentRef.setInput('contents', contentWithExample);
      fixture.detectChanges();

      const exampleViewer = fixture.debugElement.query(By.directive(DaffDocsExampleViewerComponent));
      expect(exampleViewer.componentInstance.example()).toBe('my-example-id');
    });

    it('should pass the embedded source of the example to the example viewer', () => {
      const source: DaffDocsDesignExample = {
        id: 'my-example-id',
        docType: 'design-example',
        name: 'my-example-id',
        element: 'my-example-id-example',
        files: [{ name: 'my-example-id.component.ts', content: 'a', language: 'typescript' }],
      };
      fixture.componentRef.setInput('examples', { 'my-example-id': source });
      fixture.componentRef.setInput('contents', '<example name="my-example-id"></example>');
      fixture.detectChanges();

      const exampleViewer = fixture.debugElement.query(By.directive(DaffDocsExampleViewerComponent));
      expect(exampleViewer.componentInstance.source()).toEqual(source);
    });

    it('should pass no source to an example viewer whose example the doc does not embed', () => {
      fixture.componentRef.setInput('contents', '<example name="constructor"></example>');
      fixture.detectChanges();

      const exampleViewer = fixture.debugElement.query(By.directive(DaffDocsExampleViewerComponent));
      expect(exampleViewer.componentInstance.source()).toBeUndefined();
    });

    it('should replace multiple example elements', () => {
      const contentWithExamples = `
        <example name="example-1"></example>
        <example name="example-2" simple></example>
      `;
      fixture.componentRef.setInput('contents', contentWithExamples);
      fixture.detectChanges();

      const exampleViewers = fixture.debugElement.queryAll(By.directive(DaffDocsExampleViewerComponent));
      expect(exampleViewers.length).toBe(2);
      expect(exampleViewers[0].componentInstance.example()).toBe('example-1');
      expect(exampleViewers[1].componentInstance.example()).toBe('example-2');
      expect(exampleViewers[1].componentInstance.simple()).toBeTrue();
    });

    it('should leave the example element out of the rendered content', () => {
      fixture.componentRef.setInput('contents', '<p><example name="my-example-id"></example></p>');
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('example')).toBeNull();
      expect(fixture.nativeElement.querySelector('p daff-docs-example-viewer')).toBeTruthy();
    });

    it('should not replace the old daff-docs-example-viewer tag', () => {
      fixture.componentRef.setInput('contents', '<daff-docs-example-viewer example="my-example-id"></daff-docs-example-viewer>');
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.directive(DaffDocsExampleViewerComponent))).toBeNull();
    });
  });
});
