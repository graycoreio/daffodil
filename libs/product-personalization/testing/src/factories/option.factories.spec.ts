import { TestBed } from '@angular/core/testing';

import { DaffPersonalizationOptionType } from '@daffodil/product-personalization';

import { DaffDatePersonalizationOptionFactory } from './date-option.factory';
import { DaffMultiselectPersonalizationOptionFactory } from './multiselect-option.factory';
import { DaffSelectPersonalizationOptionFactory } from './select-option.factory';
import { DaffSwatchPersonalizationOptionFactory } from './swatch-option.factory';
import { DaffTextPersonalizationOptionFactory } from './text-option.factory';

describe('@daffodil/product-personalization/testing | option factories', () => {
  it('should create text options', () => {
    const option = TestBed.inject(DaffTextPersonalizationOptionFactory).create();

    expect(option.type).toEqual(DaffPersonalizationOptionType.Text);
    expect(option.id).toBeDefined();
    expect(option.label).toBeDefined();
    expect(option.multiline).toBeDefined();
  });

  it('should create select options with values', () => {
    const option = TestBed.inject(DaffSelectPersonalizationOptionFactory).create();

    expect(option.type).toEqual(DaffPersonalizationOptionType.Select);
    expect(option.display).toBeDefined();
    expect(option.values.length).toBeGreaterThan(0);
  });

  it('should create swatch options with swatch values', () => {
    const option = TestBed.inject(DaffSwatchPersonalizationOptionFactory).create();

    expect(option.type).toEqual(DaffPersonalizationOptionType.Swatch);
    expect(option.values[0].swatch).toBeDefined();
  });

  it('should create multiselect options with values', () => {
    const option = TestBed.inject(DaffMultiselectPersonalizationOptionFactory).create();

    expect(option.type).toEqual(DaffPersonalizationOptionType.Multiselect);
    expect(option.values.length).toBeGreaterThan(0);
  });

  it('should create date options', () => {
    const option = TestBed.inject(DaffDatePersonalizationOptionFactory).create();

    expect(option.type).toEqual(DaffPersonalizationOptionType.Date);
    expect(option.mode).toBeDefined();
  });
});
