import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';

import { DaffDocsDriverSupportComponent } from '@daffodil/docs';

import { DaffioDriverSupportService } from './service/driver-support.service';

/**
 * A container that fetches the driver support matrix and renders it with {@link DaffDocsDriverSupportComponent}.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DaffDocsDriverSupportComponent],
  template: `
		@if (matrix.hasValue()) {
			<daff-docs-driver-support [matrix]="matrix.value()"></daff-docs-driver-support>
		}
	`,
})
export class DaffioDriverSupportComponent {
  private service = inject(DaffioDriverSupportService);

  /**
   * The driver support matrix.
   */
  readonly matrix = rxResource({
    stream: () => this.service.get(),
  });
}
