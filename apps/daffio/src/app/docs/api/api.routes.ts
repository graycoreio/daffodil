import { Routes } from '@angular/router';

import { DaffioApiListPageComponent } from './pages/api-list-page/api-list-page.component';
import { DaffioRoute } from '../../core/router/route.type';
import { DAFFIO_DOCS_LIST_SIDEBAR_REGISTRATION } from '../containers/docs-list/sidebar.provider';
import { daffioDocsIndexResolver } from '../index/resolver';
import { DocsResolver } from '../resolvers/docs-resolver.service';
import { DAFFIO_API_NAV_LIST_SIDEBAR_REGISTRATION } from './sidebar/provider';
import { DaffioDocsPageComponent } from '../pages/docs-page/docs-page.component';
import { provideDaffioDocsApiContentComponent } from './components/api-content/api-content.provider';
import { daffioDocsApiRolesProvider } from './roles/api-roles.provider';

export const daffioDocsApiRoutes = <Routes> [
  <DaffioRoute>{
    path: '',
    providers: [
      provideDaffioDocsApiContentComponent(),
      ...daffioDocsApiRolesProvider(),
    ],
    data: {
      daffioSidebars: {
        [DAFFIO_API_NAV_LIST_SIDEBAR_REGISTRATION.id]: DAFFIO_API_NAV_LIST_SIDEBAR_REGISTRATION,
      },
    },
    resolve: {
      index: daffioDocsIndexResolver(() => import('@daffodil/docs-assets/docs/api/index.json')),
    },
    children: [
      {
        path: '',
        component: DaffioApiListPageComponent,
        title: 'API reference',
        data: {
          description: 'The API reference of every Daffodil package, with the classes, services, components, and functions for building an Angular ecommerce storefront.',
        },
      },
      {
        path: '**',
        component: DaffioDocsPageComponent,
        resolve: {
          doc: DocsResolver,
        },
        data: {
          daffioDockedSidebar: DAFFIO_DOCS_LIST_SIDEBAR_REGISTRATION.id,
        },
      },
    ],
  },
];
