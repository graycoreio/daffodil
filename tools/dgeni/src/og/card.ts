import {
  DAFF_DOCS_OG_IMAGE_HEIGHT,
  DAFF_DOCS_OG_IMAGE_WIDTH,
} from '@daffodil/docs-utils';

import {
  DaffOgImageCard,
  DaffOgImageContext,
} from './type';

/**
 * An element of the tree that satori lays out.
 * It has the shape of a React element, so the cards don't need JSX.
 */
export interface DaffOgImageElement {
  type: string;
  props: Record<string, unknown>;
}

/**
 * The font families of the card. `render` loads a font file for each.
 */
export const DAFF_OG_IMAGE_FONT_FAMILY = 'Noto Sans';
export const DAFF_OG_IMAGE_MONO_FONT_FAMILY = 'Noto Sans Mono';

// Colors come from the palettes in libs/design/scss/theming/_color-palettes.scss.
const BLACK = '#070707';
const BLUE_20 = '#c4d8ff';
const BLUE_40 = '#79a7ff';
const BLUE_60 = '#1f66ff';
const BLUE_100 = '#000033';
const PURPLE_40 = '#a19bff';
const PURPLE_60 = '#6a57ff';
const PURPLE_80 = '#3c13bd';

const LOGO_WIDTH = 177;
const LOGO_HEIGHT = 184;

/**
 * The widest the text can be without running into the hexagons.
 */
const TEXT_WIDTH = 640;

const el = (type: string, props: Record<string, unknown> = {}, ...children: Array<DaffOgImageElement | string>): DaffOgImageElement => ({
  type,
  props: {
    ...props,
    children: children.length <= 1 ? children[0] : children,
  },
});

/**
 * The points of a hexagon with a corner at the top, centered on the origin.
 */
const hexagon = (radius: number): string => [30, 90, 150, 210, 270, 330]
  .map((degrees) => (degrees * Math.PI) / 180)
  .map((angle) => `${(radius * Math.cos(angle)).toFixed(1)},${(radius * Math.sin(angle)).toFixed(1)}`)
  .join(' ');

const gradient = (id: string, x1: string, x2: string, stops: Array<[string, string]>): DaffOgImageElement =>
  el('linearGradient', { id, x1, y1: '0', x2, y2: '1' }, ...stops.map(([offset, stopColor]) => el('stop', { offset, stopColor })));

const backgroundArt = (): DaffOgImageElement => el(
  'svg',
  {
    width: DAFF_DOCS_OG_IMAGE_WIDTH,
    height: DAFF_DOCS_OG_IMAGE_HEIGHT,
    viewBox: `0 0 ${DAFF_DOCS_OG_IMAGE_WIDTH} ${DAFF_DOCS_OG_IMAGE_HEIGHT}`,
  },
  el(
    'defs',
    {},
    gradient('backdrop', '1', '0.35', [['0', BLUE_100], ['.4', '#0d0d26'], ['.8', BLACK]]),
    gradient('blue', '0', '1', [['0', BLUE_40], ['.45', BLUE_60], ['1', PURPLE_60]]),
    gradient('purple', '0', '1', [['0', PURPLE_40], ['.55', PURPLE_60], ['1', PURPLE_80]]),
  ),
  el('rect', { x: 0, y: 0, width: DAFF_DOCS_OG_IMAGE_WIDTH, height: DAFF_DOCS_OG_IMAGE_HEIGHT, fill: 'url(#backdrop)' }),
  el('g', { transform: 'translate(1039 8)' }, el('polygon', { points: hexagon(248), fill: 'url(#blue)' })),
  el('g', { transform: 'translate(780 -74)' }, el('polygon', { points: hexagon(142), fill: 'url(#purple)', opacity: '.85' })),
  el('g', { transform: 'translate(1170 330)' }, el('polygon', { points: hexagon(112), fill: 'none', stroke: BLUE_40, strokeWidth: 2.5, opacity: '.7' })),
);

const background = (): DaffOgImageElement => el(
  'div',
  { style: { display: 'flex', position: 'absolute', left: 0, top: 0 }},
  backgroundArt(),
);

/**
 * Long titles get smaller type, so that they stay within three lines.
 */
const titleSize = (title: string): number => {
  if (title.length <= 22) {
    return 92;
  }
  return title.length <= 40 ? 72 : 56;
};

const contextStyle = (context: DaffOgImageContext): Record<string, unknown> => context.isPackage
  ? { fontSize: context.text.length > 38 ? 20 : 26 }
  : { fontSize: 23, letterSpacing: '0.16em', textTransform: 'uppercase' };

// Positioned, so that it's painted over the background, which is positioned too.
const content = (card: DaffOgImageCard, logo: string): DaffOgImageElement => el(
  'div',
  { style: { display: 'flex', alignItems: 'center', position: 'relative', marginLeft: 84 }},
  el('img', { src: logo, width: LOGO_WIDTH, height: LOGO_HEIGHT }),
  el(
    'div',
    { style: { display: 'flex', flexDirection: 'column', marginLeft: 42, width: TEXT_WIDTH }},
    el(
      'div',
      {
        style: {
          fontFamily: DAFF_OG_IMAGE_MONO_FONT_FAMILY,
          color: BLUE_20,
          marginBottom: 8,
          ...contextStyle(card.context),
        },
      },
      card.context.text,
    ),
    el(
      'div',
      {
        style: {
          fontSize: titleSize(card.title),
          fontWeight: 700,
          lineHeight: 1.05,
          letterSpacing: '-0.03em',
          wordBreak: 'break-word',
        },
      },
      card.title,
    ),
  ),
);

/**
 * Builds the element tree of an Open Graph image.
 *
 * @param card the text of the card.
 * @param logo the Daffodil logo, as a data URI.
 */
export const buildOgImageCard = (card: DaffOgImageCard, logo: string): DaffOgImageElement => el(
  'div',
  {
    style: {
      width: DAFF_DOCS_OG_IMAGE_WIDTH,
      height: DAFF_DOCS_OG_IMAGE_HEIGHT,
      display: 'flex',
      background: BLACK,
      color: '#ffffff',
      fontFamily: DAFF_OG_IMAGE_FONT_FAMILY,
    },
  },
  background(),
  content(card, logo),
);
