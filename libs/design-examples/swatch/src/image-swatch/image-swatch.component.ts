import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';

import { DAFF_SWATCH_COMPONENTS } from '@daffodil/design/swatch';

@Component({
  selector: 'image-swatch-example',
  templateUrl: './image-swatch.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_SWATCH_COMPONENTS,
  ],
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
  `],
})
export class ImageSwatchExampleComponent {
  fabrics = [
    { value: 'plaid', label: 'Plaid', src: '/assets/design-examples/swatch/plaid.webp' },
    { value: 'red', label: 'Red', color: '#b3202a' },
    { value: 'navy', label: 'Navy', color: '#1d3557' },
  ];

  selected = signal('plaid');

  selectedLabel = computed(() => this.fabrics.find((fabric) => fabric.value === this.selected())?.label);
}
