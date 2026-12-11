type Rgb = [number, number, number];

const parseRgb = (color: string): Rgb | null => {
  const channels = color.match(/[\d.]+/g);
  return channels && channels.length >= 3
    ? [Number(channels[0]), Number(channels[1]), Number(channels[2])]
    : null;
};

const toHex = (rgb: Rgb): string =>
  `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

const mix = (color: Rgb, base: Rgb, weight: number): string =>
  toHex(<Rgb>color.map((channel, i) => channel * weight + base[i] * (1 - weight)));

const isDark = ([r, g, b]: Rgb): boolean => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.5;

/**
 * Resolves a CSS custom property on an element to an RGB color.
 * Mermaid computes derived colors, so it can't be given `var()` values.
 */
const resolveColor = (host: HTMLElement, property: string): Rgb | null => {
  const view = host.ownerDocument.defaultView;
  if (!view || !view.getComputedStyle(host).getPropertyValue(property).trim()) {
    return null;
  }
  const probe = host.ownerDocument.createElement('span');
  probe.style.color = `var(${property})`;
  host.appendChild(probe);
  const color = parseRgb(view.getComputedStyle(probe).color);
  probe.remove();
  return color;
};

/**
 * Builds a Mermaid configuration from the Daffodil theme that applies to an element.
 * Falls back to Mermaid's neutral theme outside of a Daffodil theme.
 *
 * @docs-private
 */
export const daffArticleMermaidThemeConfig = (host: HTMLElement): Record<string, unknown> => {
  const fontFamily = host.ownerDocument.defaultView?.getComputedStyle(host).fontFamily;
  const background = resolveColor(host, '--daff-base-bg');
  const text = resolveColor(host, '--daff-base-text');
  const primary = resolveColor(host, '--daff-theme-primary');

  if (!background || !text || !primary) {
    return { theme: 'neutral', look: 'classic', fontFamily };
  }

  return {
    theme: 'base',
    // Mermaid's default look adds gradient borders and drop shadows.
    look: 'classic',
    fontFamily,
    themeVariables: {
      darkMode: isDark(background),
      fontFamily,
      background: toHex(background),
      textColor: toHex(text),
      primaryColor: mix(primary, background, 0.12),
      primaryBorderColor: toHex(primary),
      primaryTextColor: toHex(text),
      secondaryColor: mix(text, background, 0.06),
      tertiaryColor: mix(text, background, 0.03),
      lineColor: mix(text, background, 0.6),
      clusterBkg: mix(text, background, 0.03),
      clusterBorder: mix(text, background, 0.2),
      edgeLabelBackground: toHex(background),
    },
  };
};
