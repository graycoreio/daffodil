/**
 * A doc that tags are read from and written to.
 */
export type TagDoc = Record<string, any>;

/**
 * Changes the value of a tag, and may write to the tag or the doc.
 */
export type TagTransform = (doc: TagDoc, tag: Tag, value: any) => any;

/**
 * Describes a JSDoc tag and how its value is written to a doc.
 */
export interface TagDefinition {
  name: string;
  aliases?: Array<string>;
  /**
   * Whether the tag can appear more than once. Its values are collected in an array.
   */
  multi?: boolean;
  /**
   * The doc property that the value is written to. Defaults to the tag's name.
   */
  docProperty?: string;
  /**
   * The tag property that the value is read from. Defaults to `description`.
   */
  tagProperty?: string;
  transforms?: TagTransform | Array<TagTransform>;
  /**
   * Returns the value of a doc that doesn't have the tag.
   */
  defaultFn?: (doc: TagDoc) => any;
  /**
   * Whether the tag is not parsed as a tag, so that it stays in the text around it.
   */
  ignore?: boolean;
  required?: boolean;
}

/**
 * A tag found in a JSDoc comment.
 */
export interface Tag {
  tagDef: TagDefinition | undefined;
  tagName: string;
  description: string;
  startingLine: number;
  errors?: Array<string>;
  [key: string]: any;
}

/**
 * The tags of a JSDoc comment, and the text before the first tag.
 */
export class TagCollection {
  tags: Array<Tag> = [];
  tagsByName = new Map<string, Array<Tag>>();
  badTags: Array<Tag> = [];
  description = '';

  /**
   * Adds a tag. A tag without a definition or with errors is a bad tag.
   */
  addTag(tag: Tag): void {
    if (!tag.errors && tag.tagDef) {
      this.tags.push(tag);
      const tags = this.tagsByName.get(tag.tagDef.name) ?? [];
      tags.push(tag);
      this.tagsByName.set(tag.tagDef.name, tags);
    } else {
      this.badTags.push(tag);
    }
  }

  getTags(name: string): Array<Tag> {
    return this.tagsByName.get(name) ?? [];
  }
}

/**
 * Decides, line by line, whether a line can start a tag.
 */
interface ParserAdapter {
  nextLine: (line: string, lineNumber: number) => void;
  parseForTags: () => boolean;
}

const CODE_FENCE = /^\s*```(?!.*```)/;

/**
 * Doesn't find tags in fenced code.
 */
const backTickAdapter = (): ParserAdapter => {
  let inCode = false;
  return {
    nextLine: (line) => {
      if (CODE_FENCE.test(line)) {
        inCode = !inCode;
      }
    },
    parseForTags: () => !inCode,
  };
};

const HTML_TAG = /^<([a-z-A-Z]+)\b[^>]*>/;
const VOID_TAGS = ['area', 'base', 'basefont', 'bgsound', 'br', 'col', 'command', 'embed', 'frame', 'hr', 'image', 'img', 'input', 'isindex', 'keygen', 'link', 'menuitem', 'meta', 'nextid', 'param', 'source', 'track', 'wbr'];

const countTags = (line: string, marker: string): number =>
  line.match(new RegExp(`${marker}\\b[\\s\\S]*?(/)?>`, 'g'))?.length ?? 0;

/**
 * Doesn't find tags in an HTML block that starts after an empty line.
 */
const htmlBlockAdapter = (lines: Array<string>): ParserAdapter => {
  let tagDepth = 0;
  let currentTag: string | null = null;
  return {
    nextLine: (line, lineNumber) => {
      if (tagDepth === 0 && lines[lineNumber - 1] === '') {
        const match = HTML_TAG.exec(line);
        if (match && !VOID_TAGS.includes(match[1])) {
          currentTag = match[1];
        }
      }
      if (currentTag) {
        tagDepth = tagDepth + countTags(line, `<${currentTag}`) - countTags(line, `</${currentTag}`);
      }
      if (tagDepth === 0) {
        currentTag = null;
      }
    },
    parseForTags: () => !currentTag,
  };
};

const END_OF_LINE = /\r?\n/;
const TAG_MARKER = /^\s*@(\S+)\s*(.*)$/;

/**
 * Returns a parser that splits the text of a JSDoc comment into its description and its tags.
 * A tag runs until the next tag. Tags are not found in fenced code or HTML blocks.
 */
export const createTagParser = (tagDefinitions: ReadonlyArray<TagDefinition>): (content: string, startingLine: number) => TagCollection => {
  const definitions = new Map<string, TagDefinition>();
  tagDefinitions.forEach((tagDef) => {
    definitions.set(tagDef.name, tagDef);
    tagDef.aliases?.forEach((alias) => definitions.set(alias, tagDef));
  });

  return (content, startingLine) => {
    const lines = content.split(END_OF_LINE);
    const adapters = [backTickAdapter(), htmlBlockAdapter(lines)];
    const nextLine = (line: string, index: number): void => adapters.forEach((adapter) => adapter.nextLine(line, index));
    const parseForTags = (): boolean => adapters.every((adapter) => adapter.parseForTags());
    const createTag = (match: RegExpExecArray, index: number): Tag => ({
      tagDef: definitions.get(match[1]),
      tagName: match[1],
      description: match[2],
      startingLine: startingLine + index,
    });
    const tags = new TagCollection();
    const descriptionLines: Array<string> = [];
    let lineNumber = 0;
    let current: Tag | undefined;

    do {
      const line = lines[lineNumber];
      nextLine(line, lineNumber);
      if (parseForTags()) {
        const match = TAG_MARKER.exec(line);
        if (match && !definitions.get(match[1])?.ignore) {
          current = createTag(match, lineNumber);
          break;
        }
      }
      lineNumber += 1;
      descriptionLines.push(line);
    } while (lineNumber < lines.length);
    tags.description = descriptionLines.join('\n');

    lineNumber += 1;
    while (lineNumber < lines.length) {
      const line = lines[lineNumber];
      nextLine(line, lineNumber);
      const match = TAG_MARKER.exec(line);
      if (parseForTags() && match && !definitions.get(match[1])?.ignore) {
        tags.addTag(<Tag>current);
        current = createTag(match, lineNumber);
      } else {
        const tag = <Tag>current;
        tag.description = tag.description ? `${tag.description}\n${line}` : line;
      }
      lineNumber += 1;
    }
    if (current) {
      tags.addTag(current);
    }
    return tags;
  };
};

const transformFn = (transforms: TagDefinition['transforms']): TagTransform => {
  if (typeof transforms === 'function') {
    return transforms;
  }
  if (Array.isArray(transforms)) {
    return (doc, tag, value) => transforms.reduce((acc, transform) => transform(doc, tag, acc), value);
  }
  return (doc, tag, value) => value;
};

/**
 * Returns an extractor that writes the values of a doc's parsed tags to the doc's properties.
 * A tag that a doc lacks gets the value of its `defaultFn`, without the transforms.
 *
 * @param defaultTransforms transforms that run after each tag's own transforms.
 */
export const createTagExtractor = (tagDefinitions: ReadonlyArray<TagDefinition>, defaultTransforms: Array<TagTransform>): (doc: TagDoc) => void => {
  const defaultTransform = transformFn(defaultTransforms);
  const definitions = tagDefinitions.map((tagDef) => {
    const transform = transformFn(tagDef.transforms);
    const tagProperty = tagDef.tagProperty ?? 'description';
    return {
      tagDef,
      docProperty: tagDef.docProperty ?? tagDef.name,
      getProperty: (doc: TagDoc, tag: Tag) => defaultTransform(doc, tag, transform(doc, tag, tag[tagProperty])),
    };
  });

  return (doc) => {
    definitions.forEach(({ tagDef, docProperty, getProperty }) => {
      const tags = (<TagCollection>doc.tags).getTags(tagDef.name);
      if (tags.length === 0) {
        if (tagDef.required) {
          throw new Error(`Missing tag "${tagDef.name}" in ${doc.id}`);
        }
        if (tagDef.defaultFn) {
          const defaultValue = tagDef.defaultFn(doc);
          if (tagDef.multi) {
            doc[docProperty] = Array.isArray(doc[docProperty]) ? doc[docProperty] : [];
          }
          if (defaultValue !== undefined) {
            if (tagDef.multi) {
              doc[docProperty].push(defaultValue);
            } else {
              doc[docProperty] = defaultValue;
            }
          }
        }
      } else if (tagDef.multi) {
        doc[docProperty] = Array.isArray(doc[docProperty]) ? doc[docProperty] : [];
        tags.forEach((tag) => {
          const value = getProperty(doc, tag);
          if (value !== undefined) {
            doc[docProperty].push(value);
          }
        });
      } else {
        if (tags.length > 1) {
          throw new Error(`Only one of "${tagDef.name}" (or its aliases) allowed in ${doc.id}. There were ${tags.length}`);
        }
        const value = getProperty(doc, tags[0]);
        if (value !== undefined) {
          doc[docProperty] = value;
        }
      }
    });
  };
};
