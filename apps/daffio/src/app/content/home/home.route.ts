import { Route } from '@angular/router';

export const homeRoute: Route = {
  path: '',
  pathMatch: 'full',
  loadComponent: () => import('./view/home-view.component').then(m => m.DaffioHomeViewComponent),
  data: {
    title: 'Modern front-end development toolkit for ecommerce PWAs',
    description: 'Open-source Angular framework for building ecommerce storefronts. Connect to Magento, Adobe Commerce, Mage-OS, or Shopify through swappable drivers.',
    daffSeoData: {
      schema: {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        url: 'https://www.daff.io',
        sameAs: ['https://www.linkedin.com/company/daffodil-pwa/', 'https://github.com/graycoreio/daffodil'],
        logo: 'https://www.daff.io/assets/appicons/icon-512x512.png',
        name: 'Daffodil',
        description: 'A Modern front-end development toolkit for ecommerce PWAs',
        email: 'hello@graycore.io',
        telephone: '+1-513-394-7356',
      },
    },
  },
};
