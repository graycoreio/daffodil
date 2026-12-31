/**
 * The visual style of a tree.
 *
 * - `flush` renders full-width items that run edge to edge (the default).
 * - `inset` renders rounded items held in from the edges, with guide lines for nested levels.
 */
export type DaffTreeAppearance = 'flush' | 'inset';

export enum DaffTreeAppearanceEnum {
  Flush = 'flush',
  Inset = 'inset',
}
