import {
  describe,
  expect,
  it,
} from 'vitest';

import { humanize } from './humanize';

describe('humanize', () => {
  it('should replace dashes with spaces and capitalize the first letter', () => {
    expect(humanize('developer-tools')).toEqual('Developer tools');
  });

  it('should capitalize a name without dashes', () => {
    expect(humanize('essentials')).toEqual('Essentials');
  });
});
