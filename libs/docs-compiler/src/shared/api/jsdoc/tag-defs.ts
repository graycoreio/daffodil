import type {
  TagDefinition,
  TagTransform,
} from './tags';

const TYPE_EXPRESSION_START = /^\s*\{[^@]/;

/**
 * Moves a leading type expression, like `{string}`, from the value to the tag's `typeExpression`.
 * The type expression is not parsed.
 */
export const extractTypeTransform: TagTransform = (doc, tag, value) => {
  const match = TYPE_EXPRESSION_START.exec(value);
  if (!match) {
    return value;
  }
  const start = match[0].length - 2;
  let position = match[0].length - 1;
  let count = 1;
  while (position < value.length) {
    const char = value[position];
    if (char === '\\') {
      position++;
    } else if (char === '{') {
      count++;
    } else if (char === '}') {
      count--;
    }
    if (count === 0) {
      break;
    }
    position++;
  }
  tag.typeExpression = value.slice(start + 1, position).trim().replace('\\}', '}').replace('\\{', '{');
  tag.description = (value.substring(0, start) + value.substring(position + 1)).trim();
  return tag.description;
};

const NAME_AND_DESCRIPTION = /^\s*(\[([^\]=]+)(?:=([^\]]+))?\]|\S+)((?:[ \t]*-\s*|\s+)(\S[\s\S]*))?\s*$/;

/**
 * Moves the leading name, like `param` or `[param=default]`, from the value to the tag's `name`.
 */
export const extractNameTransform: TagTransform = (doc, tag, value: string) => {
  tag.description = value.replace(NAME_AND_DESCRIPTION, (match, name, optionalName, defaultValue, description, dashDescription) => {
    tag.name = optionalName || name;
    if (optionalName) {
      tag.optional = true;
    }
    if (defaultValue) {
      tag.defaultValue = defaultValue;
    }
    const aliasParts = tag.name.split('|');
    tag.name = aliasParts[0];
    tag.alias = aliasParts[1];
    return dashDescription || description || '';
  });
  return tag.description;
};

/**
 * Uses the whole tag as the value.
 */
export const wholeTagTransform: TagTransform = (doc, tag) => tag;

/**
 * Trims string values.
 */
export const trimWhitespaceTransform: TagTransform = (doc, tag, value) =>
  typeof value === 'string' ? value.trim() : value;

/**
 * Access tags are only allowed on docs of properties and methods, which a TypeScript reader doesn't create.
 */
const extractAccessTransform: TagTransform = (doc, tag) => {
  throw new Error(`Illegal use of "@${tag.tagName}" tag in ${doc.id}`);
};

const plain = (name: string): TagDefinition => ({ name });

/**
 * The standard JSDoc tags, in the order they are extracted.
 */
export const JSDOC_TAG_DEFINITIONS: ReadonlyArray<TagDefinition> = [
  { name: 'access', transforms: extractAccessTransform },
  { name: 'private', transforms: [extractTypeTransform, extractAccessTransform]},
  { name: 'protected', transforms: [extractTypeTransform, extractAccessTransform]},
  { name: 'public', transforms: [extractTypeTransform, extractAccessTransform]},
  plain('name'),
  {
    name: 'memberof',
    transforms: (doc, tag, value) => {
      throw new Error(`"@${tag.tagName}" tag found on non-${doc.docType} document ${doc.id}`);
    },
  },
  { name: 'param', multi: true, docProperty: 'params', transforms: [extractTypeTransform, extractNameTransform, wholeTagTransform]},
  { name: 'property', multi: true, docProperty: 'properties', transforms: [extractTypeTransform, extractNameTransform, wholeTagTransform]},
  { name: 'propertyof', transforms: [extractTypeTransform, wholeTagTransform]},
  { name: 'returns', aliases: ['return'], transforms: [extractTypeTransform, wholeTagTransform]},
  { name: 'type', transforms: [extractTypeTransform, wholeTagTransform]},
  { name: 'requires', multi: true },
  plain('module'),
  {
    name: 'description',
    transforms: (doc, tag, value) => doc.tags.description ? `${doc.tags.description}\n${value}` : value,
    defaultFn: (doc) => doc.tags.description,
  },
  plain('deprecated'),
  { name: 'see', multi: true },
  plain('usage'),
  plain('animations'),
  plain('constructor'),
  plain('class'),
  plain('classdesc'),
  plain('global'),
  plain('namespace'),
  plain('kind'),
  plain('function'),
  plain('method'),
  plain('license'),
];
