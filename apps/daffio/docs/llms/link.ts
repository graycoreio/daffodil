/**
 * The result of linking a text file.
 */
export interface DaffioLlmsLinked {
  /**
   * The text, with its links to docs replaced by the URLs of their pages.
   */
  text: string;
  /**
   * The links that no doc resolves, as they are written.
   */
  dead: Array<string>;
}

const MARKDOWN_LINK = /\[([^\]]*)\]\(([^)\s]+)\)/g;
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/**
 * Replaces the links to docs in a text with the URLs of their pages.
 *
 * A link is written the way the docs write links to each other, as the path of a source file from the root,
 * such as `[Drivers](/docs/guides/essentials/drivers.md)`. It may end in an anchor.
 * A link with a scheme, such as `https://demo.daff.io`, is left as it is written.
 *
 * @param resolve returns the URL path of the page that a link resolves to, or `undefined` if nothing resolves it.
 * @param siteUrl the origin of the site, without a trailing slash, which the URLs start with.
 */
export const linkLlms = (
  text: string,
  resolve: (href: string) => string | undefined,
  siteUrl: string,
): DaffioLlmsLinked => {
  const dead: Array<string> = [];

  const linked = text.replace(MARKDOWN_LINK, (match, label: string, href: string) => {
    if (HAS_SCHEME.test(href)) {
      return match;
    }
    const [target, anchor] = href.split('#');
    const resolved = resolve(target);
    if (resolved === undefined) {
      dead.push(href);
      return match;
    }
    const url = HAS_SCHEME.test(resolved) ? resolved : `${siteUrl}${resolved}`;

    return `[${label}](${url}${anchor ? `#${anchor}` : ''})`;
  });

  return { text: linked, dead };
};
