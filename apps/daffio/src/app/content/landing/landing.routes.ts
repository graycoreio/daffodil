import { Routes } from '@angular/router';

/**
 * Pages written for people who search for an ecommerce API, template or starter.
 * They are served below `/landing`.
 * The title and the top-level heading of each page use the phrase that it targets.
 */
export const landingRoutes: Routes = [
  {
    path: 'ecommerce-api',
    loadComponent: () => import('./ecommerce-api/ecommerce-api.component').then(c => c.DaffioEcommerceApiComponent),
    title: 'Ecommerce API for Magento and Shopify storefronts',
    data: {
      description: 'Daffodil is an open source Angular library with one ecommerce API for Magento, Adobe Commerce, Mage-OS and Shopify. Change the driver to change the backend.',
    },
  },
  {
    path: 'ecommerce-template',
    loadComponent: () => import('./ecommerce-template/ecommerce-template.component').then(c => c.DaffioEcommerceTemplateComponent),
    title: 'Open source ecommerce template',
    data: {
      description: 'A free, MIT licensed ecommerce storefront template for Angular. Works with Magento, Adobe Commerce, Mage-OS and Shopify, and has a live demo.',
    },
  },
  {
    path: 'ecommerce-starter',
    loadComponent: () => import('./ecommerce-starter/ecommerce-starter.component').then(c => c.DaffioEcommerceStarterComponent),
    title: 'Open source ecommerce starter for Angular',
    data: {
      description: 'An open source ecommerce starter and boilerplate for Angular. Run four commands to get a storefront on demo data, Magento or Shopify.',
    },
  },
];
