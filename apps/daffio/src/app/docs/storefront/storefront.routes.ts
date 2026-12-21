import { Routes } from '@angular/router';

import { DaffSidebarModeEnum } from '@daffodil/design/sidebar';
import { DaffDocsAngularComponentNavList } from '@daffodil/docs-compiler/angular-components/contract';

import { provideDaffioStorefrontExamplesContent } from './examples/content.provider';
import { DaffioDocsStorefrontOverviewPageComponent } from './pages/overview/overview.component';
import { DAFFIO_DOC_KIND_PATH_SEGMENT_MAP } from '../../../../docs/paths';
import { DaffioRoute } from '../../core/router/route.type';
import { daffioDocsApiRolesProvider } from '../api/roles/api-roles.provider';
import { provideDaffioDocsDesignComponentContentComponent } from '../design/components/component-content/component-content.provider';
import { DAFFIO_DOCS_DESIGN_LIST_SIDEBAR_REGISTRATION } from '../design/containers/docs-list/sidebar.provider';
import { DaffioDocsDesignComponentOverviewPageComponent } from '../design/pages/components-overview/component-overview.component';
import { daffioDocsDesignComponentDocResolver } from '../design/resolvers/component-doc.resolver';
import { daffioDocsIndexResolver } from '../index/resolver';
import { DaffioDocsPageComponent } from '../pages/docs-page/docs-page.component';
import { DocsResolver } from '../resolvers/docs-resolver.service';

export const daffioDocsStorefrontRoutes = <Routes>[
  <DaffioRoute>{
    path: '',
    providers: [
      provideDaffioDocsDesignComponentContentComponent(),
      ...daffioDocsApiRolesProvider(),
      provideDaffioStorefrontExamplesContent(),
    ],
    resolve: {
      index: daffioDocsIndexResolver<DaffDocsAngularComponentNavList>(() => import('@daffodil/docs-assets/docs/storefront/index.json')),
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
        component: DaffioDocsStorefrontOverviewPageComponent,
        title: '@daffodil/storefront',
        data: {
          description: 'Daffodil Storefront is a library of Angular ecommerce components, built on Daffodil Design, for fast and accessible storefronts.',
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
              description: 'Browse the Angular ecommerce components of Daffodil Storefront, such as the carousel and quantity field, with live examples and API docs.',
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
