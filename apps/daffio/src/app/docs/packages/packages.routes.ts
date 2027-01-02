import { Routes } from '@angular/router';

import { DaffSidebarModeEnum } from '@daffodil/design/sidebar';

import { DAFFIO_DOCS_PACKAGES_LIST_SIDEBAR_REGISTRATION } from './containers/docs-list/sidebar.provider';
import { DaffioPackagesOverviewPageComponent } from './pages/packages-overview/packages-overview.component';
import { daffioDocsPackageIndexResolver } from './resolvers/package-index.resolver';
import { DaffioRoute } from '../../core/router/route.type';
import { daffioDocsIndexResolver } from '../index/resolver';
import { DaffioDocsPageComponent } from '../pages/docs-page/docs-page.component';
import { DocsResolver } from '../resolvers/docs-resolver.service';

export const daffioDocsPackagesRoutes = <Routes> [
  <DaffioRoute>{
    path: '',
    resolve: {
      index: daffioDocsIndexResolver(() => import('@daffodil/docs-assets/docs/packages/index.json')),
    },
    data: {
      daffioSidebars: {
        [DAFFIO_DOCS_PACKAGES_LIST_SIDEBAR_REGISTRATION.id]: DAFFIO_DOCS_PACKAGES_LIST_SIDEBAR_REGISTRATION,
      },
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
      {
        // `@daffodil/commerce` was at the name of its folder, a redirect that is a string is prerendered as a page
        path: 'schematics',
        pathMatch: 'full',
        redirectTo: 'commerce',
      },
      <DaffioRoute>{
        path: '**',
        component: DaffioDocsPageComponent,
        resolve: {
          doc: DocsResolver,
          packageIndex: daffioDocsPackageIndexResolver,
        },
        data: {
          daffioDockedSidebar: DAFFIO_DOCS_PACKAGES_LIST_SIDEBAR_REGISTRATION.id,
          sidebarMode: DaffSidebarModeEnum.SideFixed,
        },
      },
    ],
  },
];
