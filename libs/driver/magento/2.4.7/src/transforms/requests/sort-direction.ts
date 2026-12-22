import { DaffSortDirectionEnum } from '@daffodil/core';
import { MagentoSortEnum } from '@daffodil/driver/magento/2.4.7/types';

const map = <const>{
  [DaffSortDirectionEnum.Ascending]: MagentoSortEnum.ASC,
  [DaffSortDirectionEnum.Descending]: MagentoSortEnum.DESC,
};

export function magentoSortDirectionRequestTransform(direction: DaffSortDirectionEnum): MagentoSortEnum {
  return map[direction];
}
