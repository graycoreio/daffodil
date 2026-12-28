import { ClipboardModule } from '@angular/cdk/clipboard';
import {
  ChangeDetectionStrategy,
  Component,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faCheck,
  faCopy,
} from '@fortawesome/free-solid-svg-icons';

import { DAFF_BUTTON_COMPONENTS } from '@daffodil/design/button';
import { DAFF_CALLOUT_COMPONENTS } from '@daffodil/design/callout';
import { DAFF_CONTAINER_COMPONENTS } from '@daffodil/design/container';
import { DAFF_HERO_COMPONENTS } from '@daffodil/design/hero';

import { COMMERCE_INSTALL_SCRIPT } from '../../home/components/home-callout-commerce/commerce-install.script';
import { DaffioTerminalAnimationComponent } from '../../home/components/terminal-animation/terminal-animation.component';
import { DaffioLandingActionsComponent } from '../actions/actions.component';
import { DaffioCodeWindowComponent } from '../code-window/code-window.component';

const INSTALL_COMMANDS = `npx @angular/cli@22 new my-store --ssr --style=scss
cd my-store
npx ng add @daffodil/commerce
npm start`;

const GENERATED_FILES = `src/app
├── app.config.ts
├── app.routes.ts
└── daff
    ├── navigation
    │   └── components
    │       └── navigation.component.ts
    ├── pages
    │   ├── home
    │   │   └── home.component.ts
    │   └── not-found
    │       └── not-found.component.ts
    └── product
        ├── components
        │   ├── product-list
        │   │   └── product-list.component.ts
        │   └── product-page
        │       └── product-page.component.ts
        └── resolvers
            └── product.resolver.ts`;

@Component({
  selector: 'daffio-ecommerce-starter',
  templateUrl: './ecommerce-starter.component.html',
  styleUrls: ['../landing.scss', './ecommerce-starter.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'daffio-landing',
  },
  imports: [
    RouterLink,
    ClipboardModule,
    FaIconComponent,
    DAFF_BUTTON_COMPONENTS,
    DAFF_CALLOUT_COMPONENTS,
    DAFF_CONTAINER_COMPONENTS,
    DAFF_HERO_COMPONENTS,
    DaffioLandingActionsComponent,
    DaffioCodeWindowComponent,
    DaffioTerminalAnimationComponent,
  ],
})
export class DaffioEcommerceStarterComponent {
  readonly installCommands = INSTALL_COMMANDS;
  readonly generatedFiles = GENERATED_FILES;
  readonly script = COMMERCE_INSTALL_SCRIPT;
  readonly faCopy = faCopy;
  readonly faCheck = faCheck;

  readonly isCopied = signal(false);

  onCopied(success: boolean) {
    if (success) {
      this.isCopied.set(true);
      setTimeout(() => this.isCopied.set(false), 1500);
    }
  }
}
