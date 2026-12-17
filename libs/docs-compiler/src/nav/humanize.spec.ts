import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsHumanize } from './humanize';

describe('daffDocsHumanize', () => {
  it('should replace dashes with spaces and capitalize the first letter', () => {
    expect(daffDocsHumanize('developer-tools')).toEqual('Developer tools');
  });

  it('should capitalize a name without dashes', () => {
    expect(daffDocsHumanize('essentials')).toEqual('Essentials');
  });
});
