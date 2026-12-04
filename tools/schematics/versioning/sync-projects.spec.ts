
import { DaffVersioningProject } from './project.type';
import { syncProjects } from './sync-projects';

const mockPackages = {
  magento: {
    'some-package': [<const>'2.4.5'],
  },
};

const buildWorkspace = (projectName: string) => {
  const targets = new Map([['build', { options: <Record<string, any>>{}}]]);
  const projects = new Map([[projectName, { targets }]]);
  return <any>{ projects };
};

describe('@daffodil/commerce/versioning | syncProjects', () => {
  const projectName = 'app';

  it('writes the magento condition derived from daff.json', () => {
    const angular = buildWorkspace(projectName);
    const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

    syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages);

    expect(angular.projects.get(projectName).targets.get('build').options.conditions).toEqual(['some-package-magento-2.4.5', 'module', 'production']);
  });

  it('overwrites an existing conditions array', () => {
    const angular = buildWorkspace(projectName);
    angular.projects.get(projectName).targets.get('build').options.conditions = ['magento-2.4.1', 'some-other-condition'];
    const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

    syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages);

    expect(angular.projects.get(projectName).targets.get('build').options.conditions).toEqual(['some-package-magento-2.4.5', 'module', 'production']);
  });

  it('adds the development conditions when the build options disable optimization', () => {
    const angular = buildWorkspace(projectName);
    angular.projects.get(projectName).targets.get('build').options.optimization = false;
    const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

    syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages);

    expect(angular.projects.get(projectName).targets.get('build').options.conditions).toEqual(['some-package-magento-2.4.5', 'module', 'development']);
  });

  it('writes conditions to a configuration whose optimization selects different default conditions', () => {
    const angular = buildWorkspace(projectName);
    angular.projects.get(projectName).targets.get('build').configurations = {
      production: { outputHashing: 'all' },
      development: { optimization: false },
    };
    const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

    syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages);

    const build = angular.projects.get(projectName).targets.get('build');
    expect(build.configurations.production.conditions).toBeUndefined();
    expect(build.configurations.development.conditions).toEqual(['some-package-magento-2.4.5', 'module', 'development']);
  });

  it('replaces the conditions of a configuration that already sets them', () => {
    const angular = buildWorkspace(projectName);
    angular.projects.get(projectName).targets.get('build').configurations = {
      production: { conditions: ['some-other-condition'] },
    };
    const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

    syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages);

    expect(angular.projects.get(projectName).targets.get('build').configurations.production.conditions).toEqual(['some-package-magento-2.4.5', 'module', 'production']);
  });

  it('throws when a project is missing a driver version', () => {
    const angular = buildWorkspace(projectName);
    const daff: DaffVersioningProject = { drivers: { magento: <any>'' }};

    expect(() => syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages)).toThrowError(/missing a driver version/);
  });

  it('throws when the project has no build target', () => {
    const projects = new Map([[projectName, { targets: new Map() }]]);
    const angular = <any>{ projects };
    const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

    expect(() => syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages)).toThrowError(/Build target 'build' not found/);
  });

  describe('when the build target uses @daffodil/commerce:application', () => {
    it('does not write conditions', () => {
      const angular = buildWorkspace(projectName);
      angular.projects.get(projectName).targets.get('build').builder = '@daffodil/commerce:application';
      const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

      syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages);

      expect(angular.projects.get(projectName).targets.get('build').options.conditions).toBeUndefined();
    });

    it('removes conditions written by an earlier sync', () => {
      const angular = buildWorkspace(projectName);
      const build = angular.projects.get(projectName).targets.get('build');
      build.builder = '@daffodil/commerce:application';
      build.options.conditions = ['some-package-magento-2.4.4', 'module', 'production'];
      build.configurations = {
        development: { optimization: false, conditions: ['some-package-magento-2.4.4', 'module', 'development']},
      };
      const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

      syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages);

      expect(build.options.conditions).toBeUndefined();
      expect(build.configurations.development.conditions).toBeUndefined();
    });

    it('keeps conditions that are not driver conditions', () => {
      const angular = buildWorkspace(projectName);
      const build = angular.projects.get(projectName).targets.get('build');
      build.builder = '@daffodil/commerce:application';
      build.options.conditions = ['some-package-magento-2.4.4', 'my-condition', 'module', 'production'];
      const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

      syncProjects(daff, { name: 'name', angular: angular.projects.get(projectName) }, mockPackages);

      expect(build.options.conditions).toEqual(['my-condition', 'module', 'production']);
    });

    it('does not write conditions for an Nx executor', () => {
      const nx = <any>{ name: projectName, targets: { build: { executor: '@daffodil/commerce:application', options: {}}}};
      const daff: DaffVersioningProject = { drivers: { magento: '2.4.5' }};

      syncProjects(daff, { name: projectName, nx }, mockPackages);

      expect(nx.targets.build.options.conditions).toBeUndefined();
    });
  });
});
