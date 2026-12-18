import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  DaffDoc,
  DaffDocKind,
  DaffDocType,
} from '@daffodil/docs';

import { DaffioDocsDynamicContentComponentService } from './dynamic-content-component.service';
import { provideDaffioDocsDynamicContentComponents } from './dynamic-content-components.token';
import { DaffioDocsDynamicContent } from './dynamic-content.type';
import { DaffioDocsDefaultContentComponent } from '../components/default-content/default-content.component';

@Component({
  selector: 'daffio-test-component-content',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestComponentContentComponent implements DaffioDocsDynamicContent<DaffDoc> {
  static readonly type = DaffDocType.COMPONENT;

  doc = input<DaffDoc>();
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

  it('should pick the component of the doc type, whatever the kind of the doc', () => {
    expect(service.getComponent({
      id: '/docs/design/components/button',
      type: DaffDocType.COMPONENT,
      kind: DaffDocKind.PACKAGE,
      title: 'Button',
      breadcrumbs: [],
      path: '/docs/design/components/button',
      sourcePath: '/libs/design/button/README.md',
      contents: '',
      tableOfContents: [],
    })).toBe(TestComponentContentComponent);
  });

  it('should pick the default content component for a doc type without a component', () => {
    expect(service.getComponent({
      id: '/docs/design/getting-started',
      type: DaffDocType.ARTICLE,
      kind: DaffDocKind.COMPONENT,
      title: 'Getting started',
      breadcrumbs: [],
      path: '/docs/design/getting-started',
      sourcePath: '/libs/design/guides/getting-started.md',
      contents: '',
      tableOfContents: [],
    })).toBe(DaffioDocsDefaultContentComponent);
  });

  it('should pick the default content component for a doc without a type', () => {
    expect(service.getComponent(<DaffDoc>{
      id: '/docs/design/api/badge/DaffBadgeComponent',
      kind: DaffDocKind.API,
      title: 'DaffBadgeComponent',
      breadcrumbs: [],
      path: '/docs/design/api/badge/DaffBadgeComponent',
      sourcePath: '/libs/design/badge/src/badge.component.ts',
      contents: '',
      tableOfContents: [],
    })).toBe(DaffioDocsDefaultContentComponent);
  });
});
