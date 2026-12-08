import { gql } from 'apollo-angular';
import { DocumentNode } from 'graphql';

import {
  daffBuildFragmentDefinition,
  daffBuildFragmentNameSpread,
} from '@daffodil/core/graphql';

/**
 * Builds the fragment that fetches a product's customizable options.
 * Magento's `value` field returns an object for some option types and a list for others,
 * so it is aliased per type to keep the selections mergeable.
 */
export const magentoPersonalizableProductFragment = (extraOptionFragments: Array<DocumentNode> = []) => gql`
fragment magentoPersonalizableProduct on CustomizableProductInterface {
	options {
		__typename
		uid
		title
		required
		sort_order
		... on CustomizableFieldOption {
			field_value: value {
				uid
				price
				price_type
				max_characters
			}
		}
		... on CustomizableAreaOption {
			area_value: value {
				uid
				price
				price_type
				max_characters
			}
		}
		... on CustomizableDateOption {
			date_value: value {
				uid
				price
				price_type
				type
			}
		}
		... on CustomizableDropDownOption {
			drop_down_value: value {
				uid
				title
				sort_order
				price
				price_type
			}
		}
		... on CustomizableRadioOption {
			radio_value: value {
				uid
				title
				sort_order
				price
				price_type
			}
		}
		... on CustomizableCheckboxOption {
			checkbox_value: value {
				uid
				title
				sort_order
				price
				price_type
			}
		}
		... on CustomizableMultipleOption {
			multiple_value: value {
				uid
				title
				sort_order
				price
				price_type
			}
		}
		${daffBuildFragmentNameSpread(...extraOptionFragments)}
	}
}
${daffBuildFragmentDefinition(...extraOptionFragments)}
`;
