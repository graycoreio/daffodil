import { Architect } from '@angular-devkit/architect';
import { TestingArchitectHost } from '@angular-devkit/architect/testing';
import {
  type JsonObject,
  schema,
} from '@angular-devkit/core';
import {
  access,
  readFile,
  rm,
} from 'node:fs/promises';
import { join } from 'node:path';
import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import builder from './builder.ts';
import optionSchema from './schema.json' with { type: 'json' };

const WORKSPACE_ROOT = join(import.meta.dirname, '..', '..', '..', '..');
const GOLDENS = join(import.meta.dirname, 'test-data', 'goldens');
const BUILDER = '@daffodil/seo:generateSitemap';

describe('@daffodil/seo | generateSitemap', () => {
  let architect: Architect;

  beforeEach(async () => {
    const registry = new schema.CoreSchemaRegistry();
    registry.addPostTransform(schema.transforms.addUndefinedDefaults);
    const architectHost = new TestingArchitectHost(WORKSPACE_ROOT);
    architect = new Architect(architectHost, registry);
    architectHost.addBuilder(BUILDER, builder, '', <JsonObject>optionSchema);
  });

  it('processes multiple sitemaps', async () => {
    const options = {
      domain: 'https://domain.test',
      output: 'tmp/seo/test-output',
      sitemaps: {
        'dynamic-sitemap': {
          routes: 'libs/seo/builders/generate-sitemap/test-data/dynamic.txt',
        },
        'static-sitemap': {
          prerenderedRoutes: 'libs/seo/builders/generate-sitemap/test-data/static.json',
        },
      },
    };
    const run = await architect.scheduleBuilder(BUILDER, options);
    await run.result;
    await run.stop();

    expect(await readFile(join(WORKSPACE_ROOT, options.output, 'sitemap.xml'), 'utf8'))
      .toEqual(await readFile(join(GOLDENS, 'sitemap.xml'), 'utf8'));
    expect(await readFile(join(WORKSPACE_ROOT, options.output, 'dynamic-sitemap.xml'), 'utf8'))
      .toEqual(await readFile(join(GOLDENS, 'dynamic-sitemap.xml'), 'utf8'));
    expect(await readFile(join(WORKSPACE_ROOT, options.output, 'static-sitemap.xml'), 'utf8'))
      .toEqual(await readFile(join(GOLDENS, 'static-sitemap.xml'), 'utf8'));
  });

  it('does not write a robots.txt by default', async () => {
    const options = {
      domain: 'https://domain.test',
      output: 'tmp/seo/test-output-no-robots',
      sitemaps: {
        'dynamic-sitemap': {
          routes: 'libs/seo/builders/generate-sitemap/test-data/dynamic.txt',
        },
      },
    };
    await rm(join(WORKSPACE_ROOT, options.output), { recursive: true, force: true });
    const run = await architect.scheduleBuilder(BUILDER, options);
    await run.result;
    await run.stop();

    await expect(access(join(WORKSPACE_ROOT, options.output, 'robots.txt'))).rejects.toThrow();
  });

  it('writes a robots.txt that points at the sitemap index when asked to', async () => {
    const options = {
      domain: 'https://domain.test',
      output: 'tmp/seo/test-output-robots',
      robots: true,
      sitemaps: {
        'dynamic-sitemap': {
          routes: 'libs/seo/builders/generate-sitemap/test-data/dynamic.txt',
        },
      },
    };
    const run = await architect.scheduleBuilder(BUILDER, options);
    await run.result;
    await run.stop();

    expect(await readFile(join(WORKSPACE_ROOT, options.output, 'robots.txt'), 'utf8'))
      .toEqual(await readFile(join(GOLDENS, 'robots.txt'), 'utf8'));
  });
});
