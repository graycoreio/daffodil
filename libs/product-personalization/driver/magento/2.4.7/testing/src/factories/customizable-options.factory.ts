import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffModelFactory } from '@daffodil/core/testing';
import {
  MagentoCustomizableAreaOption,
  MagentoCustomizableCheckboxOption,
  MagentoCustomizableDateOption,
  MagentoCustomizableDateType,
  MagentoCustomizableDropDownOption,
  MagentoCustomizableFieldOption,
  MagentoCustomizableMultipleOption,
  MagentoCustomizableOptionPriceType,
  MagentoCustomizableOptionTypename,
  MagentoCustomizableRadioOption,
  MagentoCustomizableSelectValue,
} from '@daffodil/product-personalization/driver/magento/2.4.7';

const optionUid = () => btoa(`custom-option/${faker.number.int({ min: 1, max: 9999 })}`);

class MockMagentoCustomizableOptionBase {
  uid = optionUid();
  title = faker.commerce.productAdjective();
  required = faker.datatype.boolean();
  sort_order = faker.number.int({ min: 0, max: 100 });
}

export class MockMagentoCustomizableSelectValue implements MagentoCustomizableSelectValue {
  uid = btoa(`custom-option/${faker.number.int({ min: 1, max: 9999 })}/${faker.number.int({ min: 1, max: 9999 })}`);
  title = faker.commerce.productAdjective();
  sort_order = faker.number.int({ min: 0, max: 100 });
  price = faker.number.int({ min: 0, max: 20 });
  price_type = MagentoCustomizableOptionPriceType.Fixed;
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCustomizableSelectValueFactory extends DaffModelFactory<MagentoCustomizableSelectValue> {
  constructor() {
    super(MockMagentoCustomizableSelectValue);
  }
}

export class MockMagentoCustomizableFieldOption extends MockMagentoCustomizableOptionBase implements MagentoCustomizableFieldOption {
  __typename: MagentoCustomizableOptionTypename.Field = MagentoCustomizableOptionTypename.Field;
  field_value = {
    uid: this.uid,
    price: faker.number.int({ min: 0, max: 20 }),
    price_type: MagentoCustomizableOptionPriceType.Fixed,
    max_characters: faker.number.int({ min: 0, max: 50 }),
  };
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCustomizableFieldOptionFactory extends DaffModelFactory<MagentoCustomizableFieldOption> {
  constructor() {
    super(MockMagentoCustomizableFieldOption);
  }
}

export class MockMagentoCustomizableAreaOption extends MockMagentoCustomizableOptionBase implements MagentoCustomizableAreaOption {
  __typename: MagentoCustomizableOptionTypename.Area = MagentoCustomizableOptionTypename.Area;
  area_value = {
    uid: this.uid,
    price: faker.number.int({ min: 0, max: 20 }),
    price_type: MagentoCustomizableOptionPriceType.Fixed,
    max_characters: faker.number.int({ min: 0, max: 500 }),
  };
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCustomizableAreaOptionFactory extends DaffModelFactory<MagentoCustomizableAreaOption> {
  constructor() {
    super(MockMagentoCustomizableAreaOption);
  }
}

export class MockMagentoCustomizableDateOption extends MockMagentoCustomizableOptionBase implements MagentoCustomizableDateOption {
  __typename: MagentoCustomizableOptionTypename.Date = MagentoCustomizableOptionTypename.Date;
  date_value = {
    uid: this.uid,
    price: faker.number.int({ min: 0, max: 20 }),
    price_type: MagentoCustomizableOptionPriceType.Fixed,
    type: faker.helpers.enumValue(MagentoCustomizableDateType),
  };
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCustomizableDateOptionFactory extends DaffModelFactory<MagentoCustomizableDateOption> {
  constructor() {
    super(MockMagentoCustomizableDateOption);
  }
}

export class MockMagentoCustomizableDropDownOption extends MockMagentoCustomizableOptionBase implements MagentoCustomizableDropDownOption {
  __typename: MagentoCustomizableOptionTypename.DropDown = MagentoCustomizableOptionTypename.DropDown;
  drop_down_value = this.valueFactory.createMany(faker.number.int({ min: 2, max: 5 }));

  constructor(private valueFactory: MagentoCustomizableSelectValueFactory) {
    super();
  }
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCustomizableDropDownOptionFactory extends DaffModelFactory<MagentoCustomizableDropDownOption, typeof MockMagentoCustomizableDropDownOption> {
  constructor(valueFactory: MagentoCustomizableSelectValueFactory) {
    super(MockMagentoCustomizableDropDownOption, valueFactory);
  }
}

export class MockMagentoCustomizableRadioOption extends MockMagentoCustomizableOptionBase implements MagentoCustomizableRadioOption {
  __typename: MagentoCustomizableOptionTypename.Radio = MagentoCustomizableOptionTypename.Radio;
  radio_value = this.valueFactory.createMany(faker.number.int({ min: 2, max: 5 }));

  constructor(private valueFactory: MagentoCustomizableSelectValueFactory) {
    super();
  }
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCustomizableRadioOptionFactory extends DaffModelFactory<MagentoCustomizableRadioOption, typeof MockMagentoCustomizableRadioOption> {
  constructor(valueFactory: MagentoCustomizableSelectValueFactory) {
    super(MockMagentoCustomizableRadioOption, valueFactory);
  }
}

export class MockMagentoCustomizableCheckboxOption extends MockMagentoCustomizableOptionBase implements MagentoCustomizableCheckboxOption {
  __typename: MagentoCustomizableOptionTypename.Checkbox = MagentoCustomizableOptionTypename.Checkbox;
  checkbox_value = this.valueFactory.createMany(faker.number.int({ min: 1, max: 5 }));

  constructor(private valueFactory: MagentoCustomizableSelectValueFactory) {
    super();
  }
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCustomizableCheckboxOptionFactory extends DaffModelFactory<MagentoCustomizableCheckboxOption, typeof MockMagentoCustomizableCheckboxOption> {
  constructor(valueFactory: MagentoCustomizableSelectValueFactory) {
    super(MockMagentoCustomizableCheckboxOption, valueFactory);
  }
}

export class MockMagentoCustomizableMultipleOption extends MockMagentoCustomizableOptionBase implements MagentoCustomizableMultipleOption {
  __typename: MagentoCustomizableOptionTypename.Multiple = MagentoCustomizableOptionTypename.Multiple;
  multiple_value = this.valueFactory.createMany(faker.number.int({ min: 2, max: 5 }));

  constructor(private valueFactory: MagentoCustomizableSelectValueFactory) {
    super();
  }
}

@Injectable({
  providedIn: 'root',
})
export class MagentoCustomizableMultipleOptionFactory extends DaffModelFactory<MagentoCustomizableMultipleOption, typeof MockMagentoCustomizableMultipleOption> {
  constructor(valueFactory: MagentoCustomizableSelectValueFactory) {
    super(MockMagentoCustomizableMultipleOption, valueFactory);
  }
}
