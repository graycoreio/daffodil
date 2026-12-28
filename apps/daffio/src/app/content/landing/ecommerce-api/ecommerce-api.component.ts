import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';

import {
  DAFF_BRANDING_CONSTANTS,
  DaffLogoModule,
} from '@daffodil/branding';
import { DAFF_BASIC_BUTTON_COMPONENTS } from '@daffodil/design/button';
import { DAFF_CALLOUT_COMPONENTS } from '@daffodil/design/callout';
import { DAFF_CONTAINER_COMPONENTS } from '@daffodil/design/container';
import { DAFF_HERO_COMPONENTS } from '@daffodil/design/hero';

import { DaffioLandingActionsComponent } from '../actions/actions.component';
import { DaffioCodeWindowComponent } from '../code-window/code-window.component';
import {
  DAFFIO_LANDING_MAGENTO_CONFIG_SNIPPET,
  DAFFIO_LANDING_SHOPIFY_CONFIG_SNIPPET,
  DAFFIO_LANDING_STOREFRONT_SNIPPET,
} from '../snippets';

interface DaffioLandingBackend {
  id: string;
  label: string;
  config: string;
}

const BACKENDS: DaffioLandingBackend[] = [
  {
    id: 'magento',
    label: 'Magento',
    config: DAFFIO_LANDING_MAGENTO_CONFIG_SNIPPET,
  },
  {
    id: 'shopify',
    label: 'Shopify',
    config: DAFFIO_LANDING_SHOPIFY_CONFIG_SNIPPET,
  },
];

@Component({
  selector: 'daffio-ecommerce-api',
  templateUrl: './ecommerce-api.component.html',
  styleUrls: ['../landing.scss', './ecommerce-api.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'daffio-landing',
  },
  imports: [
    RouterLink,
    DAFF_CALLOUT_COMPONENTS,
    DAFF_CONTAINER_COMPONENTS,
    DAFF_HERO_COMPONENTS,
    DAFF_BASIC_BUTTON_COMPONENTS,
    DaffLogoModule,
    DaffioLandingActionsComponent,
    DaffioCodeWindowComponent,
    FaIconComponent,
  ],
})
export class DaffioEcommerceApiComponent {
  readonly demoLink = DAFF_BRANDING_CONSTANTS.DEMO_URL;
  readonly storefrontCode = DAFFIO_LANDING_STOREFRONT_SNIPPET;
  readonly backends = BACKENDS;
  readonly faArrowRight = faArrowRight;

  readonly selected = signal(BACKENDS[0].id);
  readonly config = computed(() => BACKENDS.find(({ id }) => id === this.selected())?.config ?? '');

  /**
   * Which platforms have a driver for each part of a store.
   */
  readonly coverage = [
    { feature: 'Products and categories', magento: true, shopify: true, inMemory: true },
    { feature: 'Navigation', magento: true, shopify: true, inMemory: true },
    { feature: 'URL routing', magento: true, shopify: true, inMemory: true },
    { feature: 'Cart', magento: true, shopify: false, inMemory: true },
    { feature: 'Checkout', magento: true, shopify: false, inMemory: true },
    { feature: 'Customer accounts and orders', magento: true, shopify: false, inMemory: true },
  ];
}
