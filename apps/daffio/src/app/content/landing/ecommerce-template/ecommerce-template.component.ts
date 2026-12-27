import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

import { DAFF_BRANDING_CONSTANTS } from '@daffodil/branding';
import { DAFF_BUTTON_COMPONENTS } from '@daffodil/design/button';
import { DAFF_CALLOUT_COMPONENTS } from '@daffodil/design/callout';
import { DAFF_CONTAINER_COMPONENTS } from '@daffodil/design/container';

import { DaffioLandingActionsComponent } from '../actions/actions.component';
import { DaffioCodeWindowComponent } from '../code-window/code-window.component';
import { DAFFIO_LANDING_INSTALL_SNIPPET } from '../snippets';

@Component({
  selector: 'daffio-ecommerce-template',
  templateUrl: './ecommerce-template.component.html',
  styleUrls: ['../landing.scss', './ecommerce-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'daffio-landing',
  },
  imports: [
    RouterLink,
    DAFF_BUTTON_COMPONENTS,
    DAFF_CALLOUT_COMPONENTS,
    DAFF_CONTAINER_COMPONENTS,
    DaffioLandingActionsComponent,
    DaffioCodeWindowComponent,
  ],
})
export class DaffioEcommerceTemplateComponent {
  readonly demoLink = DAFF_BRANDING_CONSTANTS.DEMO_URL;
  readonly demoHost = new URL(DAFF_BRANDING_CONSTANTS.DEMO_URL).host;
  // The demo's URL is a constant of this repo, so it's safe to frame.
  readonly demoFrame = inject(DomSanitizer).bypassSecurityTrustResourceUrl(DAFF_BRANDING_CONSTANTS.DEMO_URL);
  readonly licenseLink = `${DAFF_BRANDING_CONSTANTS.REPO_URL}/blob/develop/LICENSE`;
  readonly installCommands = DAFFIO_LANDING_INSTALL_SNIPPET;
}
