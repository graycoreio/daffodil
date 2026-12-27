import { MagentoMoneyFactory } from '@daffodil/driver/magento/testing';
import type { MagentoMoney } from '@daffodil/platform-types-magento/auto';

/**
 * Creates a mock of Magento's money type.
 * `MagentoMoneyFactory` is typed with the money type of `@daffodil/driver/magento`,
 * which is not the one of Magento's schema.
 */
export const mockMagentoMoney = (): MagentoMoney => <MagentoMoney>(new MagentoMoneyFactory()).create();
