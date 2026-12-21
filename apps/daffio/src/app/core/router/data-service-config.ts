import { daffDictAssignMerger } from '@daffodil/core';
import { DaffRouterDataServiceConfig } from '@daffodil/router';

import { DaffioRouteData } from './route.type';

export const daffioRouterDataServiceConfig: DaffRouterDataServiceConfig<DaffioRouteData> = {
  mergeStrategy: {
    daffioSidebars: (a, b) => daffDictAssignMerger(a ?? {}, b ?? {}),
  },
};
