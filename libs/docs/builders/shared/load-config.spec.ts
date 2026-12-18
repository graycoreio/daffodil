import type { BuilderContext } from '@angular-devkit/architect';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { daffDocsLoadConfig } from '@daffodil/docs-compiler';

import { daffDocsBuilderLoadConfig } from './load-config.ts';

vi.mock('@daffodil/docs-compiler', () => ({
  daffDocsLoadConfig: vi.fn(),
}));

describe('daffDocsBuilderLoadConfig', () => {
  beforeEach(() => {
    vi.mocked(daffDocsLoadConfig).mockReset();
  });

  it('loads the config file relative to the workspace root and resolves its outDir from its root', async () => {
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({ root: '/work', outDir: 'dist/docs-assets', collections: []});
    const context = <BuilderContext><unknown>{
      workspaceRoot: '/work',
      target: { project: 'site', target: 'docs' },
      getProjectMetadata: vi.fn(),
    };

    const result = await daffDocsBuilderLoadConfig('apps/site/docs.config.ts', context);

    expect(daffDocsLoadConfig).toHaveBeenCalledWith('apps/site/docs.config.ts', '/work');
    expect(context.getProjectMetadata).not.toHaveBeenCalled();
    expect(result).toEqual({
      root: '/work',
      config: { root: '/work', outDir: '/work/dist/docs-assets', collections: []},
    });
  });

  it('looks for the config in the root of the project when no file is given', async () => {
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({ root: '/work/apps/site', outDir: 'out', collections: []});
    const context = <BuilderContext><unknown>{
      workspaceRoot: '/work',
      target: { project: 'site', target: 'docs' },
      getProjectMetadata: vi.fn().mockResolvedValue({ root: 'apps/site' }),
    };

    const result = await daffDocsBuilderLoadConfig(undefined, context);

    expect(context.getProjectMetadata).toHaveBeenCalledWith('site');
    expect(daffDocsLoadConfig).toHaveBeenCalledWith(undefined, '/work/apps/site');
    expect(result.config.outDir).toEqual('/work/apps/site/out');
  });

  it('uses the workspace root when the config has no root', async () => {
    vi.mocked(daffDocsLoadConfig).mockResolvedValue({ outDir: 'out', collections: []});
    const context = <BuilderContext><unknown>{
      workspaceRoot: '/work',
      target: { project: 'site', target: 'docs' },
      getProjectMetadata: vi.fn(),
    };

    const result = await daffDocsBuilderLoadConfig('docs.config.json', context);

    expect(result).toEqual({
      root: '/work',
      config: { root: '/work', outDir: '/work/out', collections: []},
    });
  });
});
