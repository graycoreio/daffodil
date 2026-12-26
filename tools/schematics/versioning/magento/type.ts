/**
 * A Magento version string.
 * It can have an optional patch number suffix like `2.4.7-p4`.
 *
 * The same type is in `tools/versions`. It is repeated here so that the type declarations of this package do not refer to a file outside of it.
 */
export type MagentoVersionString = `${number}.${number}.${number}${`-p${number}` | ''}`;
