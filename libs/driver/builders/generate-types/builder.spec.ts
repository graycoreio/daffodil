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
const BUILDER = '@daffodil/driver:generateTypes';

describe('@daffodil/driver | generateTypes', () => {
  let architect: Architect;

  beforeEach(async () => {
    const registry = new schema.CoreSchemaRegistry();
    registry.addPostTransform(schema.transforms.addUndefinedDefaults);
    const architectHost = new TestingArchitectHost(WORKSPACE_ROOT);
    architect = new Architect(architectHost, registry);
    architectHost.addBuilder(BUILDER, builder, '', <JsonObject>optionSchema);
  });

  it('generates the types of a schema file with the prefix', async () => {
    const options = {
      schema: 'libs/driver/builders/generate-types/test-data/schema.graphql',
      path: 'tmp/driver/generate-types/prefixed.ts',
      typesPrefix: 'Magento',
    };
    const run = await architect.scheduleBuilder(BUILDER, options);
    const output = await run.result;
    await run.stop();

    const types = await readFile(join(WORKSPACE_ROOT, options.path), 'utf8');
    expect(output.success).toBe(true);
    expect(types).toContain('export interface MagentoMoney {');
    expect(types).toContain('currency?: Maybe<MagentoCurrencyEnum>;');
  });

  it('generates an enum as a union of strings', async () => {
    const options = {
      schema: 'libs/driver/builders/generate-types/test-data/schema.graphql',
      path: 'tmp/driver/generate-types/enum.ts',
      typesPrefix: 'Magento',
    };
    const run = await architect.scheduleBuilder(BUILDER, options);
    await run.result;
    await run.stop();

    const types = await readFile(join(WORKSPACE_ROOT, options.path), 'utf8');
    expect(types).toContain('export type MagentoCurrencyEnum =');
    expect(types).not.toContain('export enum');
  });

  it('generates a required __typename for each object type', async () => {
    const options = {
      schema: 'libs/driver/builders/generate-types/test-data/schema.graphql',
      path: 'tmp/driver/generate-types/typename.ts',
      typesPrefix: 'Magento',
    };
    const run = await architect.scheduleBuilder(BUILDER, options);
    await run.result;
    await run.stop();

    const types = await readFile(join(WORKSPACE_ROOT, options.path), 'utf8');
    expect(types).toContain('__typename: \'Money\';');
    expect(types).not.toContain('__typename?:');
  });

  it('does nothing without a schema', async () => {
    const options = {
      schema: '',
      path: 'tmp/driver/generate-types/none.ts',
    };
    await rm(join(WORKSPACE_ROOT, options.path), { force: true });
    const run = await architect.scheduleBuilder(BUILDER, options);
    const output = await run.result;
    await run.stop();

    expect(output.success).toBe(true);
    await expect(access(join(WORKSPACE_ROOT, options.path))).rejects.toThrow();
  });
});
