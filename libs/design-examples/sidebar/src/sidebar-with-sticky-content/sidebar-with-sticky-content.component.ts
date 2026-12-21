import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

import { DAFF_SIDEBAR_COMPONENTS } from '@daffodil/design/sidebar';
import {
  DAFF_VIEWPORT_COMPONENTS,
  provideDaffViewport,
} from '@daffodil/design/viewport';

@Component({
  selector: 'sidebar-with-sticky-content-example',
  templateUrl: './sidebar-with-sticky-content.component.html',
  styleUrls: ['sidebar-with-sticky-content.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_SIDEBAR_COMPONENTS,
    DAFF_VIEWPORT_COMPONENTS,
  ],
  providers: [
    provideDaffViewport(),
  ],
})
export class SidebarWithStickyContentExampleComponent {}
