import {
  ChangeDetectionStrategy,
  Component,
  HostBinding,
  Input,
} from '@angular/core';

/**
 * What a label shows: the role of a doc, such as `facade`, or `package` or `deprecated`.
 */
export type DaffioDocsApiItemLabelType = string;

@Component({
  selector: 'daffio-docs-api-item-label',
  template: '<ng-content></ng-content>',
  styleUrl: './api-item-label.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DaffioDocsApiItemLabelComponent {
  @Input() type: DaffioDocsApiItemLabelType;

  @HostBinding('class.daffio-docs-api-item-label') hostClass = true;

  @HostBinding('class') get class() {
    return {
      [this.type]: true,
    };
  }
}
