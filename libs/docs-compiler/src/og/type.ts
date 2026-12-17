/**
 * The line above the title of an Open Graph image.
 * It says where a doc lives, because titles like "Drivers" or "Usage" repeat across packages.
 */
export interface DaffOgImageContext {
  text: string;
  /**
   * Whether the context is a package name, such as `@scope/cart`.
   * Package names keep their case. A card can set other contexts in uppercase.
   */
  isPackage: boolean;
}

/**
 * What an Open Graph image shows.
 */
export interface DaffOgImageCard {
  title: string;
  context: DaffOgImageContext;
}

/**
 * An element of the tree that satori lays out.
 * It has the shape of a React element, so that a card doesn't need JSX.
 */
export interface DaffOgImageElement {
  type: string;
  props: Record<string, unknown>;
}

/**
 * What a card template gets besides the text of the card.
 */
export interface DaffOgImageAssets {
  /**
   * The logo, as a data URI, if the config has one.
   */
  logo?: string;
  /**
   * The names of the font families of the config, in its order.
   */
  fonts: Array<string>;
  /**
   * The size of the image, in pixels.
   */
  width: number;
  height: number;
}

/**
 * Builds the element tree of an Open Graph image.
 */
export type DaffOgImageTemplate = (card: DaffOgImageCard, assets: DaffOgImageAssets) => DaffOgImageElement;

/**
 * A font that the images use. satori reads TTF, OTF and WOFF files, but not WOFF2 or variable fonts.
 */
export interface DaffDocsOpenGraphFont {
  /**
   * The name of the font family, which a card uses in `fontFamily`.
   */
  name: string;
  /**
   * The font file, relative to `root`.
   */
  file: string;
  /**
   * The weight of the font file. Defaults to `400`.
   */
  weight?: 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
  /**
   * The style of the font file. Defaults to `normal`.
   */
  style?: 'normal' | 'italic';
}

/**
 * The options of the Open Graph images, the `openGraph` key of a docs config.
 */
export interface DaffDocsOpenGraphOptions {
  /**
   * The title of the default image, which pages without an image of their own use, such as the name of the site.
   */
  title: string;
  /**
   * The line above the title of the default image.
   */
  description?: string;
  /**
   * The fonts that the images use. A card that sets no `fontFamily` uses the first.
   */
  fonts: Array<DaffDocsOpenGraphFont>;
  /**
   * An SVG file that the card shows, relative to `root`.
   */
  logo?: string;
  /**
   * The card template, or the module that default-exports it.
   * A name that starts with `.` is relative to the config file.
   * Defaults to a plain card with the context and the title.
   */
  card?: string | DaffOgImageTemplate;
}
