import { DAFF_VERSIONING_PLATFORMS } from './platforms.const.ts';

const DRIVER_CONDITION = new RegExp(`^[\\w.-]+-(${DAFF_VERSIONING_PLATFORMS.join('|')})-\\d[\\w.-]*$`);

/**
 * Whether a condition names an auto versioned driver, e.g. `cart-magento-2.4.7`.
 */
export const daffVersioningIsDriverCondition = (condition: string): boolean => DRIVER_CONDITION.test(condition);
