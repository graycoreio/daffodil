import { MagentoUrlResolver } from './url-resolver';

export interface MagentoUrlResolverResponse {
  /**
   * The resolution of the URL. It is `null` if Magento has no route for the URL.
   */
  urlResolver: MagentoUrlResolver | null;
}
