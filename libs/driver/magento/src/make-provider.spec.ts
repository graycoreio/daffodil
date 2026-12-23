import { InjectionToken } from '@angular/core';

import {
  DaffMagentoDriverConfig,
  makeMagentoDriverProvider,
} from './make-provider';

describe('@daffodil/driver/magento | makeMagentoDriverProvider', () => {
  describe('when options is an InjectionToken', () => {
    const CONFIG_TOKEN = new InjectionToken<DaffMagentoDriverConfig>('test config');

    it('should not throw when registering providers', () => {
      expect(() => {
        makeMagentoDriverProvider({ possibleTypes: {}})(CONFIG_TOKEN);
      }).not.toThrow();
    });
  });
});
