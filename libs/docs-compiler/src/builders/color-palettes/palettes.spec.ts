import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsColorPalettes } from './palettes';
import { DaffDocsSassType } from '../../shared/sass/public_api';

describe('daffDocsColorPalettes', () => {
  it('should return a palette for each map of the color-palettes group, with its shades sorted by step', () => {
    expect(daffDocsColorPalettes([
      {
        context: {
          type: 'variable',
          name: 'daff-red',
          value: '(100: #330000, 10: #ffe6e6)',
          parsedValue: { raw: '(100: #330000, 10: #ffe6e6)', type: DaffDocsSassType.MAP, parsed: { 100: '#330000', 10: '#ffe6e6' }},
        },
        group: ['color-palettes'],
        description: 'Red.',
        access: 'public',
        file: { path: 'theming/_palettes.scss', name: '_palettes.scss' },
      },
    ])).toEqual([{
      name: 'daff-red',
      shades: [
        { step: 10, color: '#ffe6e6' },
        { step: 100, color: '#330000' },
      ],
    }]);
  });

  it('should leave out the colors of the group that are not maps', () => {
    expect(daffDocsColorPalettes([
      {
        context: {
          type: 'variable',
          name: 'white',
          value: '#ffffff',
          parsedValue: { raw: '#ffffff', type: DaffDocsSassType.COLOR, parsed: '#ffffff' },
        },
        group: ['color-palettes'],
        description: 'White.',
        access: 'public',
        file: { path: 'theming/_palettes.scss', name: '_palettes.scss' },
      },
    ])).toEqual([]);
  });

  it('should leave out the maps of other groups', () => {
    expect(daffDocsColorPalettes([
      {
        context: {
          type: 'variable',
          name: 'breakpoints',
          value: '(small: 600px)',
          parsedValue: { raw: '(small: 600px)', type: DaffDocsSassType.MAP, parsed: { small: '600px' }},
        },
        group: ['layout'],
        description: 'Breakpoints.',
        access: 'public',
        file: { path: 'layout/_breakpoints.scss', name: '_breakpoints.scss' },
      },
    ])).toEqual([]);
  });
});
