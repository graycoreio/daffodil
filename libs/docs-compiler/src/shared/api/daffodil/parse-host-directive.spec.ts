import {
  describe,
  expect,
  it,
} from 'vitest';

import { parseHostDirectives } from './hoist';
import { ApiLinkState } from './links';
import { daffDocsApiParseHostDirective } from './parse-host-directive';
import { daffDocsApiParseHostDirectiveField } from './parse-host-directive-field';

describe('daffDocsApiParseHostDirective', () => {
  it('should read a host directive that is only a class name', () => {
    expect(daffDocsApiParseHostDirective('DaffColorableDirective')).toMatchObject({ type: 'DaffColorableDirective', directive: undefined });
  });

  it('should read the directive, the inputs, and the outputs of an object', () => {
    expect(daffDocsApiParseHostDirective('{ directive: DaffColorableDirective, inputs: [\'color\'], outputs: [\'colorChange\'] }')).toMatchObject({
      directive: 'DaffColorableDirective',
      inputs: '[\'color\']',
      outputs: '[\'colorChange\']',
    });
  });
});

describe('parseHostDirectives', () => {
  const directive = { label: 'DaffColorableDirective' };
  const inputs = [{ field: 'color' }, { field: 'size', parentField: 'buttonSize' }];

  it('should read inputs and outputs that are on one line', () => {
    expect(parseHostDirectives([
      '{ directive: DaffColorableDirective, inputs: [\'color\', \'size: buttonSize\'], outputs: [\'colorChange\'] }',
    ], new ApiLinkState())).toMatchObject([{ directive, inputs, outputs: [{ field: 'colorChange' }]}]);
  });

  it('should read a list that is written over more than one line', () => {
    expect(parseHostDirectives([
      '{\n  directive: DaffColorableDirective,\n  inputs: [\n    \'color\',\n    \'size: buttonSize\',\n  ],\n}',
    ], new ApiLinkState())).toMatchObject([{ directive, inputs, outputs: []}]);
  });
});

describe('daffDocsApiParseHostDirectiveField', () => {
  it('should read a field', () => {
    expect(daffDocsApiParseHostDirectiveField('color')).toEqual({ field: 'color', parentField: undefined });
  });

  it('should read a field with an alias', () => {
    expect(daffDocsApiParseHostDirectiveField('color: buttonColor')).toEqual({ field: 'color', parentField: 'buttonColor' });
  });
});
