import { Routes } from '@angular/router';

import { DaffSidebarModeEnum } from '@daffodil/design/sidebar';

import { DaffioRoute } from '../../core/router/route.type';
import { daffioDocsIndexResolver } from '../index/resolver';
import { DaffioDocsPageComponent } from '../pages/docs-page/docs-page.component';
import { DocsResolver } from '../resolvers/docs-resolver.service';
import { DAFFIO_DOCS_GUIDES_LIST_SIDEBAR_REGISTRATION } from './containers/docs-list/sidebar.provider';
import { provideDaffioDriverSupportExampleContent } from './driver-support/provider';
import { provideDaffioMappiaExampleContent } from './mappia/provider';

export const DAFFIO_DOCS_GUIDE_DEFAULT = 'introduction';

export const daffioDocsGuidesRoutes = <Routes> [
  <DaffioRoute>{
    path: '',
    providers: [
      provideDaffioDriverSupportExampleContent(),
      provideDaffioMappiaExampleContent(),
    ],
    resolve: {
      index: daffioDocsIndexResolver(() => import('@daffodil/docs-assets/docs/guides/index.json')),
    },
    data: {
      daffioSidebars: {
        [DAFFIO_DOCS_GUIDES_LIST_SIDEBAR_REGISTRATION.id]: DAFFIO_DOCS_GUIDES_LIST_SIDEBAR_REGISTRATION,
      },
    },
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: DAFFIO_DOCS_GUIDE_DEFAULT,
      },
      <DaffioRoute>{
        path: '**',
        component: DaffioDocsPageComponent,
        resolve: {
          doc: DocsResolver,
        },
        data: {
          sidebarMode: DaffSidebarModeEnum.SideFixed,
          daffioDockedSidebar: DAFFIO_DOCS_GUIDES_LIST_SIDEBAR_REGISTRATION.id,
        },
      },
    ],
  },
];
