import { Route } from '@angular/router';

/**
 * What Daffodil is, for search results and for the Organization schema.
 */
const DESCRIPTION = 'Open-source Angular framework for building ecommerce storefronts. Connect to Magento, Adobe Commerce, Mage-OS, or Shopify through swappable drivers.';

export const homeRoute: Route = {
  path: '',
  pathMatch: 'full',
  loadComponent: () => import('./view/home-view.component').then(m => m.DaffioHomeViewComponent),
  data: {
    title: 'Modern front-end development toolkit for ecommerce PWAs',
    description: DESCRIPTION,
    daffSeoData: {
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            url: 'https://www.daff.io',
            sameAs: [
              'https://www.linkedin.com/company/daffodil-pwa/',
              'https://github.com/graycoreio/daffodil',
              'https://www.npmjs.com/org/daffodil',
            ],
            logo: 'https://www.daff.io/assets/appicons/icon-512x512.png',
            name: 'Daffodil',
            description: DESCRIPTION,
            email: 'hello@graycore.io',
            telephone: '+1-513-394-7356',
          },
          {
            '@type': 'WebSite',
            name: 'Daffodil',
            url: 'https://www.daff.io',
          },
        ],
      },
    },
  },
};
