/**
 * One shade of a color palette.
 */
export interface DaffDocsColorShade {
  /**
   * The key of the shade in the palette's map, such as `10` or `100`.
   */
  step: number;
  /**
   * The color, as it is written in the Sass file, such as `#e6f0ff`.
   */
  color: string;
}

/**
 * A color palette: a Sass map of steps to colors, documented with `@group color-palettes`.
 */
export interface DaffDocsColorPalette {
  /**
   * The name of the Sass variable, without its `$`, such as `daff-blue`.
   */
  name: string;
  /**
   * The shades of the palette, by step.
   */
  shades: Array<DaffDocsColorShade>;
}
