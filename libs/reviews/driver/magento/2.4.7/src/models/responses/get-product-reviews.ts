import { MagentoProductReviews } from './product-reviews';

export interface MagentoGetProductReviewsResponse {
  products: {
    items?: ({
      uid: string;
      sku: string;
      reviews: MagentoProductReviews;
    } | null)[];
  };
}
