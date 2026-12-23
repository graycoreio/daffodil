import { InjectionToken } from '@angular/core';

import {
  DaffMagentoDriverConfig,
  DaffMagentoDriverVersion,
} from '@daffodil/driver/magento';

import * as version from './public_api';

describe('@daffodil/driver/magento/2.4.7', () => {
  // does not compile when the entry point stops matching what every version exports
  const entryPoint: DaffMagentoDriverVersion = version;

  it('exports the possible types of the schema', () => {
    expect(Object.keys(entryPoint.MAGENTO_POSSIBLE_TYPES.possibleTypes)).toContain('ProductInterface');
  });

  it('exports a provider that does not throw when registering providers', () => {
    const CONFIG_TOKEN = new InjectionToken<DaffMagentoDriverConfig>('test config');

    expect(() => {
      entryPoint.provideMagentoDriver(CONFIG_TOKEN);
    }).not.toThrow();
  });
});
