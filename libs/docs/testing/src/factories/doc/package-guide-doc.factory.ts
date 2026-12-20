import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffPackageGuideDoc } from '@daffodil/docs-compiler/angular-components/contract';
import {
  DaffDocsApiRole,
  DaffDocType,
} from '@daffodil/docs-compiler/contract';

import { MockDoc } from './doc.factory';
import { DaffBreadcrumbFactory } from '../nav/breadcrumb.factory';
import { DaffDocTableOfContentsEntryFactory } from '../nav/table-of-contents-entry.factory';

/**
 * Mocked DaffPackageGuideDoc object.
 */
export class MockPackageGuideDoc extends MockDoc implements DaffPackageGuideDoc {
  override type: DaffDocType.COMPONENT = DaffDocType.COMPONENT;
  api = Object.values(DaffDocsApiRole).reduce((acc, role) => {
    if (faker.datatype.boolean({ probability: 0.3 })) {
      acc[<DaffDocsApiRole>role] = [];
    }
    return acc;
  }, <Record<DaffDocsApiRole, any[]>>{});

  longDescription = `<h2>Overview</h2><p>${faker.lorem.paragraph()}</p><h3>Features</h3><ul><li>${faker.lorem.sentence()}</li><li>${faker.lorem.sentence()}</li><li>${faker.lorem.sentence()}</li></ul><p>${faker.lorem.paragraph()}</p>`;
  package = `@daffodil/${faker.commerce.department()}`;

  constructor(
    breadcrumbFactory: DaffBreadcrumbFactory,
    tocFactory: DaffDocTableOfContentsEntryFactory,
  ) {
    super(breadcrumbFactory, tocFactory);
  }
}

/**
 * Factory for creating DaffPackageGuideDoc objects.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffPackageGuideDocFactory extends DaffModelFactory<DaffPackageGuideDoc, typeof MockPackageGuideDoc> {
  constructor(
    breadcrumbFactory: DaffBreadcrumbFactory,
    tocFactory: DaffDocTableOfContentsEntryFactory,
  ) {
    super(MockPackageGuideDoc, breadcrumbFactory, tocFactory);
  }
}
