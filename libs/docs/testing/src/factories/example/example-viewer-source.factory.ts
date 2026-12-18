import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import { DaffDocsExampleViewerSource } from '@daffodil/docs';

import { DaffDocsExampleViewerSourceFileFactory } from './example-viewer-source-file.factory';

/**
 * Mocked DaffDocsExampleViewerSource object.
 */
export class MockDocsExampleViewerSource implements DaffDocsExampleViewerSource {
  files = this.fileFactory.createMany(faker.number.int({ min: 2, max: 4 }));

  constructor(
    protected fileFactory: DaffDocsExampleViewerSourceFileFactory,
  ) {}
}

/**
 * Factory for creating DaffDocsExampleViewerSource objects.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffDocsExampleViewerSourceFactory extends DaffModelFactory<DaffDocsExampleViewerSource, typeof MockDocsExampleViewerSource> {
  constructor(
    fileFactory: DaffDocsExampleViewerSourceFileFactory,
  ) {
    super(MockDocsExampleViewerSource, fileFactory);
  }
}
