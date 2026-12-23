import { servedVersions } from './served-versions.ts';

describe('@daffodil/tools-drivers | servedVersions', () => {
  it('gives a version of the platform to the driver of the same version', () => {
    expect(servedVersions(['2.4.7', '2.4.8'], ['2.4.7', '2.4.8'])).toEqual({
      served: { '2.4.7': ['2.4.7'], '2.4.8': ['2.4.8']},
      unserved: [],
    });
  });

  it('gives a version of the platform without a driver to the closest older driver', () => {
    expect(servedVersions(['2.4.1', '2.4.2', '2.4.3'], ['2.4.7', '2.4.8', '2.4.9'])).toEqual({
      served: { '2.4.1': [], '2.4.2': [], '2.4.3': ['2.4.7', '2.4.8', '2.4.9']},
      unserved: [],
    });
  });

  it('gives a patch of a version to the driver of that version', () => {
    expect(servedVersions(['2.4.7', '2.4.8'], ['2.4.7-p3'])).toEqual({
      served: { '2.4.7': ['2.4.7-p3'], '2.4.8': []},
      unserved: [],
    });
  });

  it('compares the parts of a version as numbers', () => {
    expect(servedVersions(['2.4.9', '2.4.10'], ['2.4.10', '2.4.11'])).toEqual({
      served: { '2.4.9': [], '2.4.10': ['2.4.10', '2.4.11']},
      unserved: [],
    });
  });

  it('lists the versions of the platform that are older than every driver', () => {
    expect(servedVersions(['2.4.8'], ['2.4.7', '2.4.8'])).toEqual({
      served: { '2.4.8': ['2.4.8']},
      unserved: ['2.4.7'],
    });
  });
});
