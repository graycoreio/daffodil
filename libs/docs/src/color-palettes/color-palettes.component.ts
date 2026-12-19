import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import { DaffDocsColorPalette } from '@daffodil/docs-compiler/color-palettes/contract';

import { DAFF_DOCS_COLOR_STRIP_COMPONENTS } from '../color-strip/color-strip';

/**
 * A component that displays color palettes with their shades.
 */
@Component({
  selector: 'daff-docs-color-palettes',
  templateUrl: './color-palettes.component.html',
  styleUrls: ['./color-palettes.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_DOCS_COLOR_STRIP_COMPONENTS,
  ],
})
export class DaffDocsColorPalettesComponent {
  /**
   * The color palettes to display.
   */
  readonly palettes = input<Array<DaffDocsColorPalette>>([]);

  /**
   * The palettes with the class name and the label that the template shows.
   * The label leaves out the `daff-` prefix of the name.
   */
  protected readonly views = computed(() => this.palettes().map((palette) => ({
    id: palette.name.toLowerCase(),
    label: palette.name.replace('daff-', ''),
    shades: palette.shades,
  })));
}
