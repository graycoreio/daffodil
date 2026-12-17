/**
 * Describes an inline tag, like `{@link Foo}`, and what replaces it.
 */
export interface InlineTagDefinition<T> {
  name: string;
  aliases?: Array<string>;
  /**
   * Returns the text that replaces the tag.
   */
  handler: (doc: T, tagName: string, description: string) => string;
}

const INLINE_TAG = /(\{@[^\s}]+[^}]*\})/;
const INLINE_TAG_DETAIL = /\{@([^\s]+)\s*([^}]*)\}/;

/**
 * Returns a function that replaces the inline tags in a text.
 * Tags without a definition are left as they are.
 */
export const createInlineTagReplacer = <T>(
  definitions: ReadonlyArray<InlineTagDefinition<T>>,
  warn: (message: string) => void = () => {},
): (text: string, doc: T) => string => {
  const byName = new Map<string, InlineTagDefinition<T>>();
  definitions.forEach((definition) => {
    byName.set(definition.name, definition);
    definition.aliases?.forEach((alias) => byName.set(alias, definition));
  });

  return (text, doc) => text.split(INLINE_TAG).reduce((acc, part) => {
    const match = INLINE_TAG_DETAIL.exec(part);
    if (!match) {
      return acc + part;
    }
    const definition = byName.get(match[1]);
    if (!definition) {
      warn(`No handler provided for inline tag "${match[0]}"`);
      return acc + match[0];
    }
    return acc + definition.handler(doc, definition.name, match[2] && match[2].trim());
  });
};
