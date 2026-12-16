import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffDocsTsDecorator } from '@daffodil/docs-compiler/contract';

/**
 * Mock {@link DaffDocsTsDecorator} object.
 */
export class MockDaffDocsApiDecorator implements DaffDocsTsDecorator {
  name = faker.lorem.word();
  accessibility = faker.lorem.word();
  arguments = [faker.lorem.word()];
  argumentInfo = [faker.lorem.word()];
  isCallExpression = faker.datatype.boolean();
}

/**
 * Factory for creating {@link DaffDocsTsDecorator} objects.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffDocsApiDecoratorFactory extends DaffModelFactory<DaffDocsTsDecorator, typeof MockDaffDocsApiDecorator> {
  constructor() {
    super(MockDaffDocsApiDecorator);
  }
}
