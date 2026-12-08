import {
  FragmentDefinitionNode,
  InlineFragmentNode,
  Kind,
} from 'graphql';

import { magentoCartPersonalizationFragment } from './cart-personalization';

describe('@daffodil/cart-personalization/driver/magento/2.4.7 | magentoCartPersonalizationFragment', () => {
  it('should fetch the customizable options of every cart item type that Magento exposes them on', () => {
    const fragment = <FragmentDefinitionNode>magentoCartPersonalizationFragment.definitions.find(
      (definition) => definition.kind === Kind.FRAGMENT_DEFINITION && definition.name.value === 'magentoCartPersonalization',
    );
    const items = fragment.selectionSet.selections.find((selection) => selection.kind === Kind.FIELD && selection.name.value === 'items');
    const typenames = (items.kind === Kind.FIELD ? items.selectionSet.selections : [])
      .filter((selection): selection is InlineFragmentNode => selection.kind === Kind.INLINE_FRAGMENT)
      .map((selection) => selection.typeCondition.name.value);

    expect(typenames).toEqual([
      'SimpleCartItem',
      'VirtualCartItem',
      'ConfigurableCartItem',
      'DownloadableCartItem',
      'BundleCartItem',
    ]);
  });
});
