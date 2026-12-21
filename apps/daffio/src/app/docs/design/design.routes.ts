import { Routes } from '@angular/router';

import { DaffSidebarModeEnum } from '@daffodil/design/sidebar';
import { DaffDocsAngularComponentNavList } from '@daffodil/docs-compiler/angular-components/contract';

import { provideDaffioDocsDesignComponentContentComponent } from './components/component-content/component-content.provider';
import { DAFFIO_DOCS_DESIGN_LIST_SIDEBAR_REGISTRATION } from './containers/docs-list/sidebar.provider';
import { provideDaffioDesignExamplesContent } from './examples/content.provider';
import { DaffioDocsDesignComponentOverviewPageComponent } from './pages/components-overview/component-overview.component';
import { DaffioDocsDesignOverviewPageComponent } from './pages/overview/overview.component';
import { daffioDocsDesignComponentDocResolver } from './resolvers/component-doc.resolver';
import {
  DAFFIO_DOCS_DESIGN_BEHAVIORS_PATH,
  DAFFIO_DOC_KIND_PATH_SEGMENT_MAP,
} from '../../../../docs/paths';
import { DaffioRoute } from '../../core/router/route.type';
import { daffioDocsApiRolesProvider } from '../api/roles/api-roles.provider';
import { daffioDocsIndexResolver } from '../index/resolver';
import { DaffioDocsPageComponent } from '../pages/docs-page/docs-page.component';
import { DocsResolver } from '../resolvers/docs-resolver.service';

export const daffioDocsDesignRoutes = <Routes>[
  <DaffioRoute>{
    path: '',
    providers: [
      provideDaffioDocsDesignComponentContentComponent(),
      ...daffioDocsApiRolesProvider(),
      provideDaffioDesignExamplesContent(),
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
        data: {
          description: 'Daffodil Design is an open-source Angular component library and design system for building accessible ecommerce storefronts, with theming.',
        },
      },
      {
        path: DAFFIO_DOC_KIND_PATH_SEGMENT_MAP.COMPONENT,
        children: [
          {
            path: '',
            pathMatch: 'full',
            component: DaffioDocsDesignComponentOverviewPageComponent,
            title: 'Components',
            data: {
              folder: DAFFIO_DOC_KIND_PATH_SEGMENT_MAP.COMPONENT,
              title: 'Components',
              description: 'Browse the Angular components of Daffodil Design, such as buttons, forms, navbars, and modals, with live examples and API docs.',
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
        path: DAFFIO_DOCS_DESIGN_BEHAVIORS_PATH,
        children: [
          {
            path: '',
            pathMatch: 'full',
            component: DaffioDocsDesignComponentOverviewPageComponent,
            title: 'Behaviors',
            data: {
              folder: DAFFIO_DOCS_DESIGN_BEHAVIORS_PATH,
              title: 'Behaviors',
              description: 'Behaviors of Daffodil Design, such as colorable, sizable, and disableable, give your Angular components consistent inputs and types.',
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
