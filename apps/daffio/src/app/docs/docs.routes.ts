import { Routes } from '@angular/router';

import { DaffDocKind } from '@daffodil/docs';

import { DAFFIO_DOCS_LIST_SIDEBAR_REGISTRATION } from './containers/docs-list/sidebar.provider';
import { DaffioDocsIndexService } from './index/index.service';
import {
  DAFFIO_DOCS_DESIGN_PATH,
  DAFFIO_DOCS_PATH,
  DAFFIO_DOCS_STOREFRONT_PATH,
  DAFFIO_DOC_KIND_PATH_SEGMENT_MAP,
} from '../../../docs/paths';
import { DaffioActiveHeaderService } from '../core/dynamic-fragment/service';
import { DaffioDocsFooterComponent } from '../core/footer/docs-footer/docs-footer.component';
import { DaffioDocsNavContainer } from '../core/nav/docs/docs.component';
import { DAFF_DOCS_NAV_SIDEBAR_REGISTRATION } from '../core/nav/docs-sidebar.provider';
import { DaffioDocsDesignNavMenuComponent } from './design/components/nav-menu/nav-menu.component';
import { DaffioRouterNamedViewsEnum } from '../core/router/named-views/models/named-views.enum';
import { DaffioRoute } from '../core/router/route.type';

export const daffioDocsRoutes = <Routes> [
  <DaffioRoute>{
    path: '',
    providers: [
      DaffioDocsIndexService,
      DaffioActiveHeaderService,
    ],
    data: {
      daffNamedViews: {
        [DaffioRouterNamedViewsEnum.NAV]: DaffioDocsNavContainer,
        [DaffioRouterNamedViewsEnum.FOOTER]: DaffioDocsFooterComponent,
      },
      daffioNavLinks: [
        { url: `/${DAFFIO_DOCS_PATH}/${DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.GUIDE]}`, title: 'Guides' },
        { url: `/${DAFFIO_DOCS_PATH}/${DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.PACKAGE]}`, title: 'Packages' },
        DaffioDocsDesignNavMenuComponent,
        { url: `/${DAFFIO_DOCS_PATH}/${DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.API]}`, title: 'API Reference' },
      ],
      daffioSidebars: {
        [DAFF_DOCS_NAV_SIDEBAR_REGISTRATION.id]: DAFF_DOCS_NAV_SIDEBAR_REGISTRATION,
        [DAFFIO_DOCS_LIST_SIDEBAR_REGISTRATION.id]: DAFFIO_DOCS_LIST_SIDEBAR_REGISTRATION,
      },
    },
    children: [
      {
        path: DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.PACKAGE],
        loadChildren: () => import('./packages/packages.routes').then(r => r.daffioDocsPackagesRoutes),
      },
      {
        path: DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.GUIDE],
        loadChildren: () => import('./guides/guides.routes').then(r => r.daffioDocsGuidesRoutes),
      },
      {
        path: DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.EXPLANATION],
        loadChildren: () => import('./explanations/explanations.routes').then(r => r.daffioDocsExplanationsRoutes),
      },
      {
        path: DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.API],
        loadChildren: () => import('./api/api.routes').then(r => r.daffioDocsApiRoutes),
      },
      {
        path: DAFFIO_DOCS_DESIGN_PATH,
        loadChildren: () => import('./design/design.routes').then(r => r.daffioDocsDesignRoutes),
      },
      {
        path: DAFFIO_DOCS_STOREFRONT_PATH,
        loadChildren: () => import('./storefront/storefront.routes').then(r => r.daffioDocsStorefrontRoutes),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: DAFFIO_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.GUIDE],
      },
    ],
  },
];
