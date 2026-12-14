export { magentoRelatedProductsFragment } from './queries/fragments/related-products';
export { DaffMagentoRelatedProductsTransformers } from './transforms/product-response.service';

export * from './models/public_api';

export { DaffRelatedProductsMagentoDriverModule } from './related-products-driver.module';
export {
  provideDaffRelatedProductsMagentoDriver,
  withMagentoRelatedProducts,
} from './provider';
