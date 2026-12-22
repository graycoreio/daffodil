import { DaffSortDirectionEnum } from '@daffodil/core';
import { MagentoSortEnum } from '@daffodil/driver/magento/2.4.7/types';

const map = <const>{
  [MagentoSortEnum.ASC]: DaffSortDirectionEnum.Ascending,
  [MagentoSortEnum.DESC]: DaffSortDirectionEnum.Descending,
};

export function magentoSortDirectionResponseTransform(direction: MagentoSortEnum): DaffSortDirectionEnum {
  return map[direction];
}
