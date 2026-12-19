import {
  describe,
  expect,
  it,
} from 'vitest';

import { DaffDocsSassType } from './type.enum';
import { parseValue } from './value-parser';

describe('parseValue', () => {
  it('should parse a sass map', () => {
    const result = parseValue(` (
			key1: "value1",
			key2: "value2",
		 ) `);
    expect(result.type).toEqual(DaffDocsSassType.MAP);
    expect(result.parsed).toEqual({
      key1: 'value1',
      key2: 'value2',
    });
  });

  it('should parse a nested sass map', () => {
    const result = parseValue(` (
			key1: "value1",
			key2:  "value2",
			nested: (
				key: "value"
			 )
		)`);
    expect(result.type).toEqual(DaffDocsSassType.MAP);
    expect(result.parsed).toEqual({
      key1: 'value1',
      key2: 'value2',
      nested: {
        key: 'value',
      },
    });
  });

  it('should parse a sass color', () => {
    const result = parseValue(' #ffffff');
    expect(result.type).toEqual(DaffDocsSassType.COLOR);
    expect(result.parsed).toEqual('#ffffff');
  });

  it('should parse a sass string', () => {
    const result = parseValue(' " hello"');
    expect(result.type).toEqual(DaffDocsSassType.STRING);
    expect(result.parsed).toEqual(' hello');
  });

  it('should parse a sass variable', () => {
    const result = parseValue(' $taco ');
    expect(result.type).toEqual(DaffDocsSassType.VARIABLE);
    expect(result.parsed).toEqual('$taco');
  });

  it('should parse something unknown', () => {
    const result = parseValue(' iamverysmart ');
    expect(result.type).toEqual(DaffDocsSassType.UNKNOWN);
    expect(result.parsed).toEqual('iamverysmart');
  });
});
