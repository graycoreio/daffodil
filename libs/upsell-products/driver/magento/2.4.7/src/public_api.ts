export { magentoUpsellProductsFragment } from './queries/fragments/upsell-products';
export { DaffMagentoUpsellProductsTransformers } from './transforms/product-response.service';

export * from './models/public_api';

export { DaffUpsellProductsMagentoDriverModule } from './magento.module';
export {
  provideDaffUpsellProductsMagentoDriver,
  withMagentoUpsellProducts,
} from './provider';
