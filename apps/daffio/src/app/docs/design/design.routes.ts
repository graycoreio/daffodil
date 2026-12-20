import { Routes } from '@angular/router';

import { DaffSidebarModeEnum } from '@daffodil/design/sidebar';
import {
  DaffDocKind,
  DaffDocsAngularComponentNavList,
} from '@daffodil/docs';

import { provideDaffioDocsDesignComponentContentComponent } from './components/component-content/component-content.provider';
import { DAFFIO_DOCS_DESIGN_LIST_SIDEBAR_REGISTRATION } from './containers/docs-list/sidebar.provider';
import { provideDaffioDesignExamplesContent } from './examples/content.provider';
import { DaffioDocsDesignComponentOverviewPageComponent } from './pages/components-overview/component-overview.component';
import { DaffioDocsDesignOverviewPageComponent } from './pages/overview/overview.component';
import { daffioDocsDesignComponentDocResolver } from './resolvers/component-doc.resolver';
import { provideDaffioDocsDesignSection } from './section.token';
import {
  DAFFIO_DOCS_DESIGN_PATH,
  DAFFIO_DOC_KIND_PATH_SEGMENT_MAP,
} from '../../../../docs/paths';
import { DaffioRoute } from '../../core/router/route.type';
import { daffioDocsApiRolesProvider } from '../api/roles/api-roles.provider';
import { daffioDocsIndexResolver } from '../index/resolver';
import { DaffioDocsPageComponent } from '../pages/docs-page/docs-page.component';
import { DocsResolver } from '../resolvers/docs-resolver.service';
import { provideDaffioDocsExampleService } from '../services/example.provider';

export const daffioDocsDesignRoutes = <Routes>[
  <DaffioRoute>{
    path: '',
    providers: [
      provideDaffioDocsDesignSection(DAFFIO_DOCS_DESIGN_PATH),
      provideDaffioDocsDesignComponentContentComponent(),
      ...daffioDocsApiRolesProvider(),
      provideDaffioDesignExamplesContent(),
      provideDaffioDocsExampleService(),
    ],
    resolve: {
      index: daffioDocsIndexResolver<DaffDocsAngularComponentNavList>(() => import('@daffodil/docs-assets/docs/design/index.json')),
    },
    data: {
      daffioSidebars: {
        [DAFFIO_DOCS_DESIGN_LIST_SIDEBAR_REGISTRATION.id]: DAFFIO_DOCS_DESIGN_LIST_SIDEBAR_REGISTRATION,
      },
      daffioDockedSidebar: DAFFIO_DOCS_DESIGN_LIST_SIDEBAR_REGISTRATION.id,
    },
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: DaffioDocsDesignOverviewPageComponent,
        title: '@daffodil/design',
      },
      {
        path: DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.COMPONENT],
        children: [
          {
            path: '',
            pathMatch: 'full',
            component: DaffioDocsDesignComponentOverviewPageComponent,
            title: 'Components',
            data: {
              folder: DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.COMPONENT],
              title: 'Components',
              subtitle: 'Components are reusable UI elements in a design system that helps to create consistent, intuitive experiences across products.',
            },
          },
          <DaffioRoute>{
            path: '**',
            component: DaffioDocsPageComponent,
            resolve: {
              doc: daffioDocsDesignComponentDocResolver,
            },
            data: {
              sidebarMode: DaffSidebarModeEnum.SideFixed,
            },
          },
        ],
      },
      {
        path: 'behaviors',
        children: [
          {
            path: '',
            pathMatch: 'full',
            component: DaffioDocsDesignComponentOverviewPageComponent,
            title: 'Behaviors',
            data: {
              folder: 'behaviors',
              title: 'Behaviors',
              subtitle: 'Behaviors are reusable, composable traits for building UI components that enforce consistent inputs, types, and patterns across both Daffodil and custom components.',
            },
          },
          <DaffioRoute>{
            path: '**',
            component: DaffioDocsPageComponent,
            resolve: {
              doc: daffioDocsDesignComponentDocResolver,
            },
            data: {
              sidebarMode: DaffSidebarModeEnum.SideFixed,
            },
          },
        ],
      },
      <DaffioRoute>{
        path: '**',
        component: DaffioDocsPageComponent,
        resolve: {
          doc: DocsResolver,
        },
        data: {
          sidebarMode: DaffSidebarModeEnum.SideFixed,
        },
      },
    ],
  },
];
