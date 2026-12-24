import {
  Architect,
  Target,
} from '@angular-devkit/architect';
import { TestingArchitectHost } from '@angular-devkit/architect/testing';
import {
  json,
  logging,
  schema,
} from '@angular-devkit/core';
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
} from 'fs';
import {
  readFile,
  writeFile,
} from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';

import { createSyncBuilder } from './sync-builder';
import syncSchema from './sync.schema.json';

const BUILDER_NAME = 'test:sync';

const FIXTURE_PACKAGES = ['some-package', 'other-package'];

const writeFixturePackages = async (workspaceRoot: string) => {
  for (const packageName of FIXTURE_PACKAGES) {
    const dir = join(workspaceRoot, 'node_modules', '@daffodil', packageName);
    mkdirSync(dir, { recursive: true });
    await writeFile(join(dir, 'package.json'), JSON.stringify({
      name: `@daffodil/${packageName}`,
      exports: {
        './driver/magento/auto': {
          [`${packageName}-magento-2.4.1`]: './driver/magento/2-4-1/index.js',
        },
      },
    }));
  }
};

const builder = createSyncBuilder();

const scheduleSync = async (workspaceRoot: string, options: any, target?: Target) => {
  const registry = new schema.CoreSchemaRegistry();
  registry.addPostTransform(schema.transforms.addUndefinedDefaults);
  const architectHost = new TestingArchitectHost(workspaceRoot);
  const architect = new Architect(architectHost, registry);
  architectHost.addBuilder(BUILDER_NAME, builder, '', <json.schema.JsonSchema>syncSchema);

  const logger = new logging.Logger('test');
  const warnings: Array<string> = [];
  logger.subscribe((entry) => {
    if (entry.level === 'warn') {
      warnings.push(entry.message);
    }
  });

  const run = target
    ? (architectHost.addTarget(target, BUILDER_NAME), await architect.scheduleTarget(target, options, { logger: <any>logger }))
    : await architect.scheduleBuilder(BUILDER_NAME, options, { logger: <any>logger });

  const output = await run.result;
  await run.stop();

  return { output, warnings };
};

describe('@daffodil/commerce/versioning | syncBuilder', () => {
  let workspaceRoot: string;

  beforeEach(async () => {
    workspaceRoot = mkdtempSync(join(tmpdir(), 'daff-sync-builder-'));
    await writeFixturePackages(workspaceRoot);
  });

  afterEach(() => {
    rmSync(workspaceRoot, { recursive: true, force: true });
  });

  it('fails when neither angular.json nor nx.json exist in the workspace root', async () => {
    const { output } = await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

    expect(output.success).toBe(false);
    expect(output.error).toContain(`Could not find angular.json or nx.json in the following directory: ${workspaceRoot}`);
  });

  describe('with an angular.json workspace', () => {
    const writeAngularJson = (projects: Record<string, unknown>) =>
      writeFile(join(workspaceRoot, 'angular.json'), JSON.stringify({ version: 1, projects }));

    it('writes the driver conditions to application projects only', async () => {
      await writeAngularJson({
        'app-a': {
          root: 'apps/app-a',
          projectType: 'application',
          architect: { build: { builder: '@angular/build:application', options: {}}},
        },
        'lib-a': {
          root: 'libs/lib-a',
          projectType: 'library',
          architect: { build: { builder: '@angular-devkit/build-ng-packagr:build', options: {}}},
        },
      });

      const { output } = await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      expect(output.success).toBe(true);
      const angularJson = JSON.parse(await readFile(join(workspaceRoot, 'angular.json'), 'utf-8'));
      expect(angularJson.projects['app-a'].architect.build.options.conditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1', 'module', 'production']);
      expect(angularJson.projects['lib-a'].architect.build.options.conditions).toBeUndefined();
    });

    it('only syncs the project scoped by the target', async () => {
      await writeAngularJson({
        'app-a': {
          root: 'apps/app-a',
          projectType: 'application',
          architect: { build: { builder: '@angular/build:application', options: {}}},
        },
        'app-b': {
          root: 'apps/app-b',
          projectType: 'application',
          architect: { build: { builder: '@angular/build:application', options: {}}},
        },
      });

      await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }}, { project: 'app-a', target: 'sync' });

      const angularJson = JSON.parse(await readFile(join(workspaceRoot, 'angular.json'), 'utf-8'));
      expect(angularJson.projects['app-a'].architect.build.options.conditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1', 'module', 'production']);
      expect(angularJson.projects['app-b'].architect.build.options.conditions).toBeUndefined();
    });

    it('warns and skips a project that fails to sync, while still writing the rest of the workspace', async () => {
      await writeAngularJson({
        'app-a': {
          root: 'apps/app-a',
          projectType: 'application',
          architect: { build: { builder: '@angular/build:application', options: {}}},
        },
        'app-broken': {
          root: 'apps/app-broken',
          projectType: 'application',
          architect: {},
        },
      });

      const { output, warnings } = await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      expect(output.success).toBe(true);
      expect(warnings).toEqual(["Failed to update project config for app-broken, skipping. Build target 'build' not found in 'app-broken'"]);
      const angularJson = JSON.parse(await readFile(join(workspaceRoot, 'angular.json'), 'utf-8'));
      expect(angularJson.projects['app-a'].architect.build.options.conditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1', 'module', 'production']);
    });

    it('reads drivers and packages from a @daffodil/commerce:application build target when drivers are not set', async () => {
      await writeAngularJson({
        'app-a': {
          root: 'apps/app-a',
          projectType: 'application',
          architect: { build: { builder: '@daffodil/commerce:application', options: { drivers: { magento: '2.4.1' }}}},
        },
      });
      mkdirSync(join(workspaceRoot, 'apps/app-a'), { recursive: true });
      await writeFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), '{\n  "compilerOptions": {\n    "module": "preserve"\n  }\n}\n');

      const { output, warnings } = await scheduleSync(workspaceRoot, {});

      expect(output.success).toBe(true);
      expect(warnings).toEqual([]);
      const tsconfig = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), 'utf-8'));
      expect(tsconfig.compilerOptions.customConditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1']);
      const angularJson = JSON.parse(await readFile(join(workspaceRoot, 'angular.json'), 'utf-8'));
      expect(angularJson.projects['app-a'].architect.build.options.conditions).toBeUndefined();
    });

    it('uses the drivers of the sync target over those of the build target', async () => {
      await writeAngularJson({
        'app-a': {
          root: 'apps/app-a',
          projectType: 'application',
          architect: { build: { builder: '@daffodil/commerce:application', options: { drivers: { magento: '2.4.0' }}}},
        },
      });
      mkdirSync(join(workspaceRoot, 'apps/app-a'), { recursive: true });
      await writeFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), '{\n  "compilerOptions": {\n    "module": "preserve"\n  }\n}\n');

      await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      const tsconfig = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), 'utf-8'));
      expect(tsconfig.compilerOptions.customConditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1']);
    });

    it('syncs the project and target named by buildTarget', async () => {
      await writeAngularJson({
        'app-a': {
          root: 'apps/app-a',
          projectType: 'application',
          architect: {
            build: { builder: '@angular/build:application', options: {}},
            'build-store': { builder: '@angular/build:application', options: {}},
          },
        },
        'app-b': {
          root: 'apps/app-b',
          projectType: 'application',
          architect: { build: { builder: '@angular/build:application', options: {}}},
        },
      });

      const { output } = await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }, buildTarget: 'app-a:build-store' });

      expect(output.success).toBe(true);
      const angularJson = JSON.parse(await readFile(join(workspaceRoot, 'angular.json'), 'utf-8'));
      expect(angularJson.projects['app-a'].architect['build-store'].options.conditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1', 'module', 'production']);
      expect(angularJson.projects['app-a'].architect.build.options.conditions).toBeUndefined();
      expect(angularJson.projects['app-b'].architect.build.options.conditions).toBeUndefined();
    });

    it('reads drivers from the configuration named by buildTarget', async () => {
      await writeAngularJson({
        'app-a': {
          root: 'apps/app-a',
          projectType: 'application',
          architect: {
            build: {
              builder: '@daffodil/commerce:application',
              options: { drivers: { magento: '2.4.0' }},
              configurations: { store: { drivers: { magento: '2.4.1' }}},
            },
          },
        },
      });
      mkdirSync(join(workspaceRoot, 'apps/app-a'), { recursive: true });
      await writeFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), '{\n  "compilerOptions": {\n    "module": "preserve"\n  }\n}\n');

      await scheduleSync(workspaceRoot, { buildTarget: 'app-a:build:store' });

      const tsconfig = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), 'utf-8'));
      expect(tsconfig.compilerOptions.customConditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1']);
    });

    it('warns and skips a project when drivers are not set and the build target does not use @daffodil/commerce:application', async () => {
      await writeAngularJson({
        'app-a': {
          root: 'apps/app-a',
          projectType: 'application',
          architect: { build: { builder: '@angular/build:application', options: {}}},
        },
      });

      const { output, warnings } = await scheduleSync(workspaceRoot, {});

      expect(output.success).toBe(true);
      expect(warnings).toEqual(['Failed to update project config for app-a, skipping. Set drivers on the sync target, or use @daffodil/commerce:application with drivers for the build target.']);
      const angularJson = JSON.parse(await readFile(join(workspaceRoot, 'angular.json'), 'utf-8'));
      expect(angularJson.projects['app-a'].architect.build.options.conditions).toBeUndefined();
    });

    it('writes the driver conditions to the customConditions of the project tsconfig', async () => {
      await writeAngularJson({
        'app-a': {
          root: 'apps/app-a',
          projectType: 'application',
          architect: { build: { builder: '@angular/build:application', options: {}}},
        },
      });
      mkdirSync(join(workspaceRoot, 'apps/app-a'), { recursive: true });
      await writeFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), '{\n  "compilerOptions": {\n    "module": "preserve"\n  }\n}\n');

      await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      const tsconfig = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), 'utf-8'));
      expect(tsconfig.compilerOptions.customConditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1']);
    });
  });

  describe('with an nx.json workspace', () => {
    const writeNxProject = async (path: string, project: Record<string, unknown>) => {
      mkdirSync(join(workspaceRoot, path), { recursive: true });
      await writeFile(join(workspaceRoot, path, 'project.json'), JSON.stringify(project));
    };

    beforeEach(() => writeFile(join(workspaceRoot, 'nx.json'), '{}'));

    it('writes the driver conditions to application projects only', async () => {
      await writeNxProject('apps/app-a', {
        name: 'app-a',
        projectType: 'application',
        targets: { build: { executor: '@angular/build:application', options: {}}},
      });
      await writeNxProject('libs/lib-a', {
        name: 'lib-a',
        projectType: 'library',
        targets: { build: { executor: '@nx/js:tsc', options: {}}},
      });

      const { output } = await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      expect(output.success).toBe(true);
      const appA = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/project.json'), 'utf-8'));
      expect(appA.targets.build.options.conditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1', 'module', 'production']);
      const libA = JSON.parse(await readFile(join(workspaceRoot, 'libs/lib-a/project.json'), 'utf-8'));
      expect(libA.targets.build.options.conditions).toBeUndefined();
    });

    it('writes the project configuration itself to project.json', async () => {
      await writeNxProject('apps/app-a', {
        name: 'app-a',
        projectType: 'application',
        targets: { build: { executor: '@angular/build:application', options: {}}},
      });

      await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      const appA = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/project.json'), 'utf-8'));
      expect(Object.keys(appA)).toEqual(['name', 'projectType', 'targets']);
    });

    it('keeps the comments, trailing commas and formatting of project.json', async () => {
      mkdirSync(join(workspaceRoot, 'apps/app-a'), { recursive: true });
      await writeFile(join(workspaceRoot, 'apps/app-a/project.json'), [
        '{',
        '  "name": "app-a",',
        '  // the storefront',
        '  "projectType": "application",',
        '  "targets": {',
        '    "build": {',
        '      "executor": "@angular/build:application",',
        '      "options": { "outputPath": "dist/app-a" },',
        '    },',
        '  },',
        '}',
        '',
      ].join('\n'));

      const { output, warnings } = await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      expect(output.success).toBe(true);
      expect(warnings).toEqual([]);
      expect(await readFile(join(workspaceRoot, 'apps/app-a/project.json'), 'utf-8')).toEqual([
        '{',
        '  "name": "app-a",',
        '  // the storefront',
        '  "projectType": "application",',
        '  "targets": {',
        '    "build": {',
        '      "executor": "@angular/build:application",',
        '      "options": { "outputPath": "dist/app-a",',
        '      "conditions": [',
        '        "some-package-magento-2.4.1",',
        '        "other-package-magento-2.4.1",',
        '        "module",',
        '        "production"',
        '      ] },',
        '    },',
        '  },',
        '}',
        '',
      ].join('\n'));
    });

    it('does not rewrite a project.json whose conditions are already in sync', async () => {
      mkdirSync(join(workspaceRoot, 'apps/app-a'), { recursive: true });
      const text = '{"name":"app-a","projectType":"application","targets":{"build":{"executor":"@angular/build:application","options":{"conditions":["some-package-magento-2.4.1","other-package-magento-2.4.1","module","production"]}}}}';
      await writeFile(join(workspaceRoot, 'apps/app-a/project.json'), text);

      await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      expect(await readFile(join(workspaceRoot, 'apps/app-a/project.json'), 'utf-8')).toEqual(text);
    });

    it('removes the driver conditions of a @daffodil/commerce:application build target', async () => {
      mkdirSync(join(workspaceRoot, 'apps/app-a'), { recursive: true });
      await writeFile(join(workspaceRoot, 'apps/app-a/project.json'), [
        '{',
        '  "name": "app-a",',
        '  "projectType": "application",',
        '  "targets": {',
        '    "build": {',
        '      "executor": "@daffodil/commerce:application",',
        '      "options": {',
        '        "drivers": { "magento": "2.4.1" },',
        '        "conditions": ["some-package-magento-2.4.1", "module", "production"]',
        '      }',
        '    }',
        '  }',
        '}',
        '',
      ].join('\n'));

      await scheduleSync(workspaceRoot, {});

      expect(await readFile(join(workspaceRoot, 'apps/app-a/project.json'), 'utf-8')).toEqual([
        '{',
        '  "name": "app-a",',
        '  "projectType": "application",',
        '  "targets": {',
        '    "build": {',
        '      "executor": "@daffodil/commerce:application",',
        '      "options": {',
        '        "drivers": { "magento": "2.4.1" }',
        '      }',
        '    }',
        '  }',
        '}',
        '',
      ].join('\n'));
    });

    it('warns and skips a project.json that cannot be parsed, while still syncing the rest of the workspace', async () => {
      mkdirSync(join(workspaceRoot, 'apps/app-a'), { recursive: true });
      await writeFile(join(workspaceRoot, 'apps/app-a/project.json'), '{"name":"app-a","projectType":"application","targets":{"build":{"executor":"@angular/build:application","options":{}}}}');
      mkdirSync(join(workspaceRoot, 'apps/app-a-e2e'), { recursive: true });
      await writeFile(join(workspaceRoot, 'apps/app-a-e2e/project.json'), '{"name": "app-a-e2e", "projectType": ');

      const { output, warnings } = await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      expect(output.success).toBe(true);
      expect(warnings.length).toEqual(1);
      expect(warnings[0]).toMatch(/^Failed to read apps[\\/]app-a-e2e[\\/]project\.json, skipping\./);
      const appA = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/project.json'), 'utf-8'));
      expect(appA.targets.build.options.conditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1', 'module', 'production']);
    });

    it('ignores the project.json files of node_modules', async () => {
      mkdirSync(join(workspaceRoot, 'node_modules/some-app'), { recursive: true });
      const text = '{"name":"some-app","projectType":"application","targets":{"build":{"executor":"@angular/build:application","options":{}}}}';
      await writeFile(join(workspaceRoot, 'node_modules/some-app/project.json'), text);

      const { warnings } = await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      expect(warnings).toEqual([]);
      expect(await readFile(join(workspaceRoot, 'node_modules/some-app/project.json'), 'utf-8')).toEqual(text);
    });

    it('writes the driver conditions to the customConditions of the project tsconfig', async () => {
      await writeNxProject('apps/app-a', {
        name: 'app-a',
        projectType: 'application',
        targets: { build: { executor: '@angular/build:application', options: {}}},
      });
      await writeFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), '{\n  "compilerOptions": {\n    "module": "preserve"\n  }\n}\n');

      await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      const tsconfig = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), 'utf-8'));
      expect(tsconfig.compilerOptions.customConditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1']);
    });

    it('reads drivers and packages from a @daffodil/commerce:application build target when drivers are not set', async () => {
      await writeNxProject('apps/app-a', {
        name: 'app-a',
        projectType: 'application',
        targets: { build: { executor: '@daffodil/commerce:application', options: { drivers: { magento: '2.4.1' }}}},
      });
      await writeFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), '{\n  "compilerOptions": {\n    "module": "preserve"\n  }\n}\n');

      const { output, warnings } = await scheduleSync(workspaceRoot, {});

      expect(output.success).toBe(true);
      expect(warnings).toEqual([]);
      const tsconfig = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/tsconfig.json'), 'utf-8'));
      expect(tsconfig.compilerOptions.customConditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1']);
      const appA = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/project.json'), 'utf-8'));
      expect(appA.targets.build.options.conditions).toBeUndefined();
    });

    it('only syncs the project scoped by the target', async () => {
      await writeNxProject('apps/app-a', {
        name: 'app-a',
        projectType: 'application',
        targets: { build: { executor: '@angular/build:application', options: {}}},
      });
      await writeNxProject('apps/app-b', {
        name: 'app-b',
        projectType: 'application',
        targets: { build: { executor: '@angular/build:application', options: {}}},
      });

      await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }}, { project: 'app-a', target: 'sync' });

      const appA = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/project.json'), 'utf-8'));
      expect(appA.targets.build.options.conditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1', 'module', 'production']);
      const appB = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-b/project.json'), 'utf-8'));
      expect(appB.targets.build.options.conditions).toBeUndefined();
    });

    it('warns and skips a project that fails to sync, while still writing the rest of the workspace', async () => {
      await writeNxProject('apps/app-a', {
        name: 'app-a',
        projectType: 'application',
        targets: { build: { executor: '@angular/build:application', options: {}}},
      });
      await writeNxProject('apps/app-broken', {
        name: 'app-broken',
        projectType: 'application',
        targets: {},
      });

      const { output, warnings } = await scheduleSync(workspaceRoot, { drivers: { magento: '2.4.1' }});

      expect(output.success).toBe(true);
      expect(warnings).toEqual(["Failed to update project config for app-broken, skipping. Nx build target 'build' not found for 'app-broken'. Ensure that the project.json exists and has the name field defined."]);
      const appA = JSON.parse(await readFile(join(workspaceRoot, 'apps/app-a/project.json'), 'utf-8'));
      expect(appA.targets.build.options.conditions).toEqual(['some-package-magento-2.4.1', 'other-package-magento-2.4.1', 'module', 'production']);
    });
  });
});
