import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffAngularComponentNavDoc } from '@daffodil/docs-compiler/angular-components/contract';

import { MockNavDoc } from './nav-doc.factory';

/**
 * Mocked DaffAngularComponentNavDoc object.
 */
export class MockAngularComponentNavDoc extends MockNavDoc implements DaffAngularComponentNavDoc {
  description = faker.datatype.boolean({ probability: 0.7 }) ? faker.lorem.sentence() : undefined;
}

/**
 * Factory for creating DaffAngularComponentNavDoc objects.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffAngularComponentNavDocFactory extends DaffModelFactory<DaffAngularComponentNavDoc, typeof MockAngularComponentNavDoc> {
  constructor() {
    super(MockAngularComponentNavDoc);
  }
}
