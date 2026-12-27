import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { DAFF_BRANDING_CONSTANTS } from '@daffodil/branding';
import { DAFF_BUTTON_COMPONENTS } from '@daffodil/design/button';

import { DAFFIO_DOCS_PATH } from '../../../../../docs/paths';

/**
 * The three links that every landing page ends its hero with:
 * the docs' getting started guide, the GitHub repo and the live demo.
 */
@Component({
  selector: 'daffio-landing-actions',
  templateUrl: './actions.component.html',
  styleUrls: ['./actions.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    DAFF_BUTTON_COMPONENTS,
  ],
})
export class DaffioLandingActionsComponent {
  readonly getStartedLink = `/${DAFFIO_DOCS_PATH}/guides/getting-started`;
  readonly repoLink = DAFF_BRANDING_CONSTANTS.REPO_URL;
  readonly demoLink = DAFF_BRANDING_CONSTANTS.DEMO_URL;
}
