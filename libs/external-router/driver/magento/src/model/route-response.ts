import { MagentoRoute } from './route';

export interface MagentoRouteResponse {
  /**
   * The route of the URL. It is `null` if Magento has no route for the URL.
   */
  route: MagentoRoute | null;
}
