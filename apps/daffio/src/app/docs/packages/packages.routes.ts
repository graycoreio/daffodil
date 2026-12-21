import { Routes } from '@angular/router';

import { DaffSidebarModeEnum } from '@daffodil/design/sidebar';

import { DaffioPackagesOverviewPageComponent } from './pages/packages-overview/packages-overview.component';
import { DaffioRoute } from '../../core/router/route.type';
import { DAFFIO_DOCS_LIST_SIDEBAR_REGISTRATION } from '../containers/docs-list/sidebar.provider';
import { daffioDocsIndexResolver } from '../index/resolver';
import { DaffioDocsPageComponent } from '../pages/docs-page/docs-page.component';
import { DocsResolver } from '../resolvers/docs-resolver.service';

export const daffioDocsPackagesRoutes = <Routes> [
  <DaffioRoute>{
    path: '',
    resolve: {
      index: daffioDocsIndexResolver(() => import('@daffodil/docs-assets/docs/packages/index.json')),
    },
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: DaffioPackagesOverviewPageComponent,
        title: 'Packages',
        data: {
          description: 'Browse the Daffodil packages for building an Angular ecommerce storefront, such as cart, product, and category, with drivers for Magento and Shopify.',
        },
      },
      <DaffioRoute>{
        path: '**',
        component: DaffioDocsPageComponent,
        resolve: {
          doc: DocsResolver,
        },
        data: {
          daffioDockedSidebar: DAFFIO_DOCS_LIST_SIDEBAR_REGISTRATION.id,
          sidebarMode: DaffSidebarModeEnum.SideFixed,
        },
      },
    ],
  },
];
