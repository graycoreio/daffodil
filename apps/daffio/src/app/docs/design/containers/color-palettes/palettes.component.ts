import { AsyncPipe } from '@angular/common';
import {
  Component,
  inject,
  ChangeDetectionStrategy,
  OnInit,
} from '@angular/core';
import { Observable } from 'rxjs';

import { DaffDocsColorPalettesComponent } from '@daffodil/docs';
import { DaffDocsColorPalette } from '@daffodil/docs-compiler/color-palettes/contract';

import { DaffioColorPaletteService } from './service/palettes.service';

/**
 * A container component that displays the design system's color palettes.
 * Fetches the color palettes from {@link DaffioColorPaletteService} and
 * renders them using {@link DaffDocsColorPalettesComponent}.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DaffDocsColorPalettesComponent, AsyncPipe],
  template: `
		<daff-docs-color-palettes [palettes]="(colorPalettes$ | async) || []"></daff-docs-color-palettes>
	`,
})
export class DaffioColorPalettesComponent implements OnInit {
  private service = inject(DaffioColorPaletteService);

  /**
   * The color palettes of the design system.
   */
  colorPalettes$!: Observable<Array<DaffDocsColorPalette>>;

  ngOnInit(): void {
    this.colorPalettes$ = this.service.get();
  }
}
