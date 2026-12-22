import { Architect } from '@angular-devkit/architect';
import { TestingArchitectHost } from '@angular-devkit/architect/testing';
import { schema } from '@angular-devkit/core';
import { promises as fs } from 'fs';
import { join } from 'path';

const WORKSPACE_ROOT = join(__dirname, '..', '..', '..', '..');

describe('@daffodil/builders | generateTypes', () => {
  let architect: Architect;
  let architectHost: TestingArchitectHost;

  beforeEach(async () => {
    const registry = new schema.CoreSchemaRegistry();
    registry.addPostTransform(schema.transforms.addUndefinedDefaults);
    architectHost = new TestingArchitectHost(WORKSPACE_ROOT);
    architect = new Architect(architectHost, registry);
    await architectHost.addBuilderFromPackage(join(WORKSPACE_ROOT, 'dist', 'builders'));
  });

  it('generates the types of a schema file with the prefix', async () => {
    const options = {
      schema: 'tools/builders/src/generate-types/test-data/schema.graphql',
      path: 'tmp/builders/generate-types/prefixed.ts',
      typesPrefix: 'Magento',
    };
    const run = await architect.scheduleBuilder('@daffodil/builders:generateTypes', options);
    const output = await run.result;
    await run.stop();

    const types = await fs.readFile(join(WORKSPACE_ROOT, options.path), 'utf8');
    expect(output.success).toBeTrue();
    expect(types).toContain('export interface MagentoMoney {');
    expect(types).toContain('currency?: Maybe<MagentoCurrencyEnum>;');
  });

  it('generates an enum as a union of strings', async () => {
    const options = {
      schema: 'tools/builders/src/generate-types/test-data/schema.graphql',
      path: 'tmp/builders/generate-types/enum.ts',
      typesPrefix: 'Magento',
    };
    const run = await architect.scheduleBuilder('@daffodil/builders:generateTypes', options);
    await run.result;
    await run.stop();

    const types = await fs.readFile(join(WORKSPACE_ROOT, options.path), 'utf8');
    expect(types).toContain('export type MagentoCurrencyEnum =');
    expect(types).not.toContain('export enum');
  });

  it('does nothing without a schema', async () => {
    const options = {
      schema: '',
      path: 'tmp/builders/generate-types/none.ts',
    };
    const run = await architect.scheduleBuilder('@daffodil/builders:generateTypes', options);
    const output = await run.result;
    await run.stop();

    expect(output.success).toBeTrue();
    await expectAsync(fs.access(join(WORKSPACE_ROOT, options.path))).toBeRejected();
  });
});
