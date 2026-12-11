/**
 * How a personalization surcharge is calculated.
 */
export enum DaffPersonalizationPriceType {
  /**
   * The surcharge is a fixed amount.
   */
  Fixed = 'fixed',
  /**
   * The surcharge is a percentage of the product's price.
   */
  Percent = 'percent',
}

/**
 * The surcharge for choosing a personalization option or value.
 */
export interface DaffPersonalizationPrice {
  /**
   * The fixed amount, or the percentage when `type` is {@link DaffPersonalizationPriceType.Percent}.
   */
  amount: number;
  type: DaffPersonalizationPriceType;
}
