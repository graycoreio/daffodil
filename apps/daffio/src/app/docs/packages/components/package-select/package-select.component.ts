import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  ReactiveFormsModule,
} from '@angular/forms';

import { DAFF_FORM_FIELD_COMPONENTS } from '@daffodil/design/form-field';
import { DAFF_SELECT_COMPONENTS } from '@daffodil/design/select';

/**
 * A package that can be chosen in the package select.
 */
export interface DaffioDocsPackageSelectOption {
  /**
   * The name of the package.
   */
  title: string;

  /**
   * The path of the first page of the package.
   */
  path: string;
}

/**
 * A select that switches the docs sidebar between packages.
 */
@Component({
  selector: 'daffio-docs-package-select',
  templateUrl: './package-select.component.html',
  styleUrl: './package-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    DAFF_FORM_FIELD_COMPONENTS,
    DAFF_SELECT_COMPONENTS,
  ],
})
export class DaffioDocsPackageSelectComponent {
  /**
   * The packages to choose from.
   */
  readonly packages = input.required<DaffioDocsPackageSelectOption[]>();

  /**
   * The package that is shown as chosen. This must be one of `packages`.
   */
  readonly selected = input<DaffioDocsPackageSelectOption | null>(null);

  /**
   * Emits the package that the user chose.
   */
  readonly packageChange = output<DaffioDocsPackageSelectOption>();

  readonly control = new FormControl<DaffioDocsPackageSelectOption | null>(null);

  constructor() {
    effect(() => {
      this.control.setValue(this.selected(), { emitEvent: false });
    });

    this.control.valueChanges.pipe(
      takeUntilDestroyed(),
    ).subscribe((option) => {
      if (option) {
        this.packageChange.emit(option);
      }
    });
  }
}
