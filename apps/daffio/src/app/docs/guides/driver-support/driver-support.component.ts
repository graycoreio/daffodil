import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';

import { DaffioDriverSupportService } from './service/driver-support.service';
import { DaffioDriverSupportTableComponent } from './table/driver-support-table.component';

/**
 * A container that fetches the driver support matrix and renders it with {@link DaffioDriverSupportTableComponent}.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DaffioDriverSupportTableComponent],
  template: `
		@if (matrix.hasValue()) {
			<daffio-driver-support-table [matrix]="matrix.value()"></daffio-driver-support-table>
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
