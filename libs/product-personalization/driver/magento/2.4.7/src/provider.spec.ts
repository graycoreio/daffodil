import { TestBed } from '@angular/core/testing';
import { gql } from 'apollo-angular';
import { DocumentNode } from 'graphql';

import {
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PREVIEW_TRANSFORMS,
  DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_TRANSFORMS,
} from '@daffodil/product/driver/magento/2.4.7';
import { DaffPersonalizationOptionType } from '@daffodil/product-personalization';
import {
  MagentoCustomizableOptionTypename,
  provideMagentoProductPersonalizationExtraOptionFragments,
  provideMagentoProductPersonalizationOptionTransforms,
} from '@daffodil/product-personalization/driver/magento/2.4.7';
import { MagentoPersonalizableProductFactory } from '@daffodil/product-personalization/driver/magento/2.4.7/testing';

import { provideDaffProductPersonalizationMagentoDriver } from './provider';

describe('@daffodil/product-personalization/driver/magento | provideDaffProductPersonalizationMagentoDriver', () => {
  let extraOptionFragment: DocumentNode;

  beforeEach(() => {
    extraOptionFragment = gql`
      fragment fileOption on CustomizableFileOption {
        product_sku
      }
    `;

    TestBed.configureTestingModule({
      providers: [
        provideDaffProductPersonalizationMagentoDriver(),
        ...provideMagentoProductPersonalizationExtraOptionFragments(extraOptionFragment),
        ...provideMagentoProductPersonalizationOptionTransforms({
          typename: MagentoCustomizableOptionTypename.File,
          transform: (option) => ({ id: option.uid, type: 'file', label: option.title, required: option.required, sortOrder: option.sort_order }),
        }),
      ],
    });
  });

  it('should provide the personalizable product fragment with the extra option fragments', () => {
    const fragments = TestBed.inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_FRAGMENTS);
    const names = fragments.flatMap((doc) => doc.definitions.map((def: any) => def.name.value));

    expect(names).toContain('magentoPersonalizableProduct');
    expect(names).toContain('fileOption');
  });

  it('should provide a product transform that adds the personalization options', () => {
    const [transform] = TestBed.inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_TRANSFORMS);
    const magentoProduct = TestBed.inject(MagentoPersonalizableProductFactory).create();
    magentoProduct.options = [
      ...magentoProduct.options,
      { __typename: MagentoCustomizableOptionTypename.File, uid: 'file', title: 'File', required: true, sort_order: 10 },
    ];

    const result: any = transform(<any>{ id: 'sku' }, magentoProduct, 'mediaUrl');

    expect(result.personalization.map(({ type }) => type)).toEqual([
      DaffPersonalizationOptionType.Text,
      DaffPersonalizationOptionType.Select,
      'file',
    ]);
  });

  it('should provide a preview transform that sets an empty personalization list', () => {
    const [transform] = TestBed.inject(DAFF_PRODUCT_MAGENTO_EXTRA_PRODUCT_PREVIEW_TRANSFORMS);

    expect((<any>transform(<any>{ id: 'sku' }, <any>{}, 'mediaUrl')).personalization).toEqual([]);
  });
});
