import { magentoServedVersions } from './served-versions.ts';

describe('magentoServedVersions', () => {
  it('should give a version of Magento to the driver of the same version', () => {
    expect(magentoServedVersions(['2.4.7', '2.4.8'], ['2.4.7', '2.4.8'])).toEqual({
      served: { '2.4.7': ['2.4.7'], '2.4.8': ['2.4.8']},
      unserved: [],
    });
  });

  it('should give a version of Magento without a driver to the closest older driver', () => {
    expect(magentoServedVersions(['2.4.1', '2.4.2', '2.4.3'], ['2.4.7', '2.4.8', '2.4.9'])).toEqual({
      served: { '2.4.1': [], '2.4.2': [], '2.4.3': ['2.4.7', '2.4.8', '2.4.9']},
      unserved: [],
    });
  });

  it('should give a patch of a version to the driver of that version', () => {
    expect(magentoServedVersions(['2.4.7', '2.4.8'], ['2.4.7-p3'])).toEqual({
      served: { '2.4.7': ['2.4.7-p3'], '2.4.8': []},
      unserved: [],
    });
  });

  it('should compare the parts of a version as numbers', () => {
    expect(magentoServedVersions(['2.4.9', '2.4.10'], ['2.4.10', '2.4.11'])).toEqual({
      served: { '2.4.9': [], '2.4.10': ['2.4.10', '2.4.11']},
      unserved: [],
    });
  });

  it('should list the versions of Magento that are older than every driver', () => {
    expect(magentoServedVersions(['2.4.8'], ['2.4.7', '2.4.8'])).toEqual({
      served: { '2.4.8': ['2.4.8']},
      unserved: ['2.4.7'],
    });
  });
});
