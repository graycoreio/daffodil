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

/**
 * A page that a list can have a line for.
 */
export interface DaffioLlmsPage {
  title: string;
  /**
   * The URL path of the page, with a leading slash.
   */
  path: string;
  description?: string;
}

/**
 * The result of expanding the lists of a text file.
 */
export interface DaffioLlmsExpanded {
  /**
   * The text, with each list marker replaced by a line for each of its pages.
   */
  text: string;
  /**
   * The paths of the markers that have no pages.
   */
  empty: Array<string>;
}

const LIST_MARKER = /^<!-- pages: (\S+) -->$/gm;

/**
 * Replaces each list marker in a text with a list of the pages directly below the marker's path.
 *
 * A marker is a line of its own, such as `<!-- pages: /docs/packages -->`.
 * It becomes one line for each page, in the order of their titles,
 * with the page's title, its URL and its description: `- [@daffodil/cart](https://www.daff.io/docs/packages/cart): ...`.
 * Pages further below the path, such as the guides of a package, are left out.
 *
 * @param siteUrl the origin of the site, without a trailing slash, which the URLs start with.
 */
export const expandLlmsLists = (
  text: string,
  pages: ReadonlyArray<DaffioLlmsPage>,
  siteUrl: string,
): DaffioLlmsExpanded => {
  const empty: Array<string> = [];

  const expanded = text.replace(LIST_MARKER, (marker, base: string) => {
    const prefix = `${base.replace(/\/+$/, '')}/`;
    const children = pages
      .filter((page) => page.path.startsWith(prefix) && !page.path.slice(prefix.length).includes('/'))
      .sort((a, b) => a.title.localeCompare(b.title));
    if (children.length === 0) {
      empty.push(base);
      return marker;
    }

    return children
      .map((page) => `- [${page.title}](${siteUrl}${page.path})${page.description ? `: ${page.description}` : ''}`)
      .join('\n');
  });

  return { text: expanded, empty };
};
