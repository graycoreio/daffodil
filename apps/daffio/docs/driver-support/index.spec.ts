import { fileURLToPath } from 'node:url';
import {
  describe,
  expect,
  it,
} from 'vitest';

import driverSupportBuilder from './index';

const root = fileURLToPath(new URL('../../../../', import.meta.url));

/**
 * Runs the builder on the packages of this repo and returns what it writes.
 */
const emitDriverSupport = () => {
  const result = driverSupportBuilder.setup(
    { builder: './docs/driver-support', source: 'libs/*', path: '/docs/driver-support.json' },
    { root, outputFolder: 'docs/driver-support.json', name: '/docs/driver-support.json', shared: (_, create) => create() },
  );
  return (result.plugins ?? []).flatMap((plugin) => plugin.emit?.(<never>{}, <never>{ root }) ?? []);
};

/**
 * The contract check of the compiler doesn't know the driver support file, so its shape is tested here.
 */
describe('driverSupportBuilder', () => {
  it('should declare no output, since the file is not one of the compiler\'s formats', () => {
    const result = driverSupportBuilder.setup(
      { builder: './docs/driver-support', source: 'libs/*', path: '/docs/driver-support.json' },
      { root, outputFolder: 'docs/driver-support.json', name: '/docs/driver-support.json', shared: (_, create) => create() },
    );

    expect(result.output).toBeUndefined();
  });

  it('should write one file at the section\'s path', () => {
    expect(emitDriverSupport().map((file) => file.path)).toEqual(['docs/driver-support.json']);
  });

  it('should write the matrix of the packages in libs with every key of the driver support file', () => {
    const json = JSON.parse(emitDriverSupport()[0].content);

    expect(Object.keys(json)).toEqual(['platforms', 'areas', 'title']);
    expect(json.title).toEqual('Driver support');
    expect(json.platforms.length).toBeGreaterThan(0);
    json.platforms.forEach((platform: unknown) => expect(platform).toEqual({
      id: expect.any(String),
      label: expect.any(String),
      selected: expect.any(Boolean),
    }));
    expect(json.areas.length).toBeGreaterThan(0);
    json.areas.forEach((area: { packages: Array<unknown> }) => {
      expect(area).toEqual({ label: expect.any(String), packages: expect.any(Array) });
      area.packages.forEach((pkg) => expect(pkg).toEqual({
        name: expect.stringMatching(/^@daffodil\//),
        path: expect.stringMatching(/^\/docs\/packages\//),
        platforms: expect.arrayContaining([expect.any(String)]),
      }));
    });
  });
});
