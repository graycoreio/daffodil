import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

/**
 * A window that shows the contents of a file, with its name in the title bar.
 * Give it either plain `code`, or `html` that was highlighted ahead of time.
 */
@Component({
  selector: 'daffio-code-window',
  templateUrl: './code-window.component.html',
  styleUrl: './code-window.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'daffio-code-window',
  },
})
export class DaffioCodeWindowComponent {
  /**
   * The name of the file, shown in the title bar.
   */
  readonly name = input.required<string>();

  /**
   * The contents of the file as plain text.
   */
  readonly code = input<string>();

  /**
   * The contents of the file as highlighted HTML.
   */
  readonly html = input<string>();
}
