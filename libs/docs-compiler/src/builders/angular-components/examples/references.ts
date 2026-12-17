/**
 * An `example` element in the contents of a doc.
 */
export interface ExampleReference {
  /**
   * The id of the example, from the element's `name` attribute.
   */
  id: string;
  /**
   * Whether the element has the `simple` attribute, so it shows the live example without its source.
   */
  simple: boolean;
}

const EXAMPLE = /<example(?=[\s/>])([^>]*)>/g;
const NAME_ATTRIBUTE = /(?:^|\s)name="([^"]*)"/;
const SIMPLE_ATTRIBUTE = /(^|\s)simple(\s|=|\/|$)/;

/**
 * The tag that showed an example before `<example>`. It is no longer read.
 */
const OLD_TAG = /<daff-docs-example-viewer\b([^>]*)>/g;
const OLD_EXAMPLE_ATTRIBUTE = /\bexample="([^"]*)"/;

/**
 * Returns the `example` elements in rendered HTML, in the order they appear.
 * An element without a `name` attribute shows nothing, so it is left out.
 */
export const exampleReferences = (html: string): Array<ExampleReference> =>
  Array.from(html.matchAll(EXAMPLE)).flatMap(([, attributes]) => {
    const id = attributes.match(NAME_ATTRIBUTE)?.[1];
    return id === undefined ? [] : [{ id, simple: SIMPLE_ATTRIBUTE.test(attributes) }];
  });

/**
 * Returns the ids of the examples whose source a doc shows, once each, in the order they appear.
 * A simple example only shows the live example, which can be a widget of the site and not an example of a library,
 * so its id is left out.
 */
export const sourceExampleIds = (html: string): Array<string> =>
  Array.from(new Set(exampleReferences(html).filter((reference) => !reference.simple).map((reference) => reference.id)));

/**
 * Returns, for each `<daff-docs-example-viewer>` tag in rendered HTML, the `<example>` element to write instead.
 * The old tag is no longer read, so a doc that still uses it would show nothing in its place.
 */
export const oldExampleTags = (html: string): Array<{ tag: string; replacement: string }> =>
  Array.from(html.matchAll(OLD_TAG)).map(([tag, attributes]) => {
    const id = attributes.match(OLD_EXAMPLE_ATTRIBUTE)?.[1] ?? '...';
    const simple = SIMPLE_ATTRIBUTE.test(attributes) ? ' simple' : '';
    return { tag, replacement: `<example name="${id}"${simple}></example>` };
  });
