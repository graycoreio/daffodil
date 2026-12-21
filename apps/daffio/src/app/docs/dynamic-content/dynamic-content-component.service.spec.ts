import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { DaffPackageGuideDoc } from '@daffodil/docs-compiler/angular-components/contract';
import { DaffDocType } from '@daffodil/docs-compiler/contract';

import { DaffioDocsDynamicContentComponentService } from './dynamic-content-component.service';
import { provideDaffioDocsDynamicContentComponents } from './dynamic-content-components.token';
import { DaffioDocsDynamicContent } from './dynamic-content.type';
import { DaffioDocsDefaultContentComponent } from '../components/default-content/default-content.component';

@Component({
  selector: 'daffio-test-component-content',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestComponentContentComponent implements DaffioDocsDynamicContent<DaffPackageGuideDoc> {
  static readonly type = DaffDocType.COMPONENT;

  doc = input.required<DaffPackageGuideDoc>();
}

describe('DaffioDocsDynamicContentComponentService', () => {
  let service: DaffioDocsDynamicContentComponentService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DaffioDocsDynamicContentComponentService,
        provideDaffioDocsDynamicContentComponents(TestComponentContentComponent),
      ],
    });

    service = TestBed.inject(DaffioDocsDynamicContentComponentService);
  });

  it('should pick the component of the doc type', () => {
    expect(service.getComponent({
      id: '/docs/design/components/button',
      type: DaffDocType.COMPONENT,
      title: 'Button',
      breadcrumbs: [],
      path: '/docs/design/components/button',
      sourcePath: '/libs/design/button/README.md',
      contents: '',
      longDescription: '',
      tableOfContents: [],
      api: {},
    })).toBe(TestComponentContentComponent);
  });

  it('should pick the default content component for a doc type without a component', () => {
    expect(service.getComponent({
      id: '/docs/design/getting-started',
      type: DaffDocType.ARTICLE,
      title: 'Getting started',
      breadcrumbs: [],
      path: '/docs/design/getting-started',
      sourcePath: '/libs/design/guides/getting-started.md',
      contents: '',
      tableOfContents: [],
    })).toBe(DaffioDocsDefaultContentComponent);
  });

  it('should throw for an API package doc without a component', () => {
    expect(() => service.getComponent({
      id: '/docs/api/cart',
      type: DaffDocType.API_PACKAGE,
      title: '@daffodil/cart',
      breadcrumbs: [],
      path: '/docs/api/cart',
      sourcePath: '/libs/cart/src/index.ts',
      docType: 'package',
      description: '',
      children: [],
    })).toThrowError('No dynamic content component renders docs of type "api-package".');
  });
});
