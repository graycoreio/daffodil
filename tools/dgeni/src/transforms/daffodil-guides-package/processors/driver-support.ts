import { Document } from 'dgeni';

import {
  DAFF_DOCS_PATH,
  DaffDocsDriverSupportMatrix,
} from '@daffodil/docs-utils';

import { DAFF_DGENI_EXCLUDED_PACKAGES } from '../../../constants/excluded-packages';
import { serializeFactory } from '../../../utils/serialize';
import { API_SOURCE_PATH } from '../../config';
import {
  buildDriverSupportMatrix,
  readPackageDrivers,
} from '../driver-support/build-matrix';
import { DAFF_DRIVER_SUPPORT_CONFIG } from '../driver-support/config';

export const DRIVER_SUPPORT_PROCESSOR_NAME = 'driverSupport';

/**
 * Where the driver support matrix is written, relative to the docs output folder.
 */
export const DRIVER_SUPPORT_OUTPUT_PATH = `${DAFF_DOCS_PATH}/driver-support.json`;

const serializer = serializeFactory<DaffDocsDriverSupportMatrix & { title: string }>(['title', 'platforms', 'areas']);

/**
 * Writes the driver support matrix, built from the driver folders of every package in `libs`,
 * to its own JSON file.
 */
export class DriverSupportProcessor {
  readonly name = DRIVER_SUPPORT_PROCESSOR_NAME;
  readonly $runAfter = ['docs-processed'];
  readonly $runBefore = ['rendering-docs'];

  constructor(
    private buildMatrix: () => DaffDocsDriverSupportMatrix = () => buildDriverSupportMatrix(
      readPackageDrivers(API_SOURCE_PATH, DAFF_DGENI_EXCLUDED_PACKAGES),
      DAFF_DRIVER_SUPPORT_CONFIG,
    ),
  ) {}

  $process(docs: Array<Document>): Array<Document> {
    docs.push({
      ...this.buildMatrix(),
      title: 'Driver support',
      serializer,
      docType: 'driver-support',
      path: DRIVER_SUPPORT_OUTPUT_PATH,
      outputPath: DRIVER_SUPPORT_OUTPUT_PATH,
    });
    return docs;
  }
}

export const DRIVER_SUPPORT_PROCESSOR_PROVIDER = <const>[
  DRIVER_SUPPORT_PROCESSOR_NAME,
  () => new DriverSupportProcessor(),
];
