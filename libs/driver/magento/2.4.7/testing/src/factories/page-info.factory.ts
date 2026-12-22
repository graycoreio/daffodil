import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import { MagentoSearchResultPageInfo } from '@daffodil/driver/magento/2.4.7/types';

class MockMagentoSearchResultPageInfo implements MagentoSearchResultPageInfo {
  current_page =  1;
  page_size = faker.number.int(100);
  total_pages = faker.number.int(100);
}

@Injectable({
  providedIn: 'root',
})
export class MagentoSearchResultPageInfoFactory extends DaffModelFactory<MagentoSearchResultPageInfo> {
  constructor(){
    super(MockMagentoSearchResultPageInfo);
  }
}
