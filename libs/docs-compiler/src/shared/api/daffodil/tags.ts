import type { ApiDoc } from './config';
import { completeInheritedMembers } from './inherited-members';
import {
  JSDOC_TAG_DEFINITIONS,
  trimWhitespaceTransform,
} from '../jsdoc/tag-defs';
import {
  createTagExtractor,
  createTagParser,
  type TagDefinition,
} from '../jsdoc/tags';

/**
 * Daffodil's own tags.
 */
const DAFFODIL_TAG_DEFINITIONS: ReadonlyArray<TagDefinition> = [
  { name: 'docs-private' },
  {
    name: 'example',
    multi: true,
    transforms: (doc, tag, value: string) => {
      const match = <RegExpMatchArray>value.match(/^(.*)$/gm);
      // check if the example has a caption
      if (match[0].startsWith('```')) {
        tag.caption = '';
        tag.body = value.trim();
      } else {
        tag.caption = match[0];
        tag.body = value.replace(match[0], '').trim();
      }
      return value;
    },
  },
  {
    name: 'role',
    multi: false,
    transforms: (doc, tag, value) => {
      doc.role = value;
      return value;
    },
  },
  {
    name: 'inheritdoc',
    multi: true,
    transforms: (doc, tag, value: string) => {
      if (doc.members) {
        const match = (<RegExpMatchArray>value.match(/^(.*)$/gm))[0];
        const parent = doc.implementsClauses.find(({ text }: { text: string }) => text === match);
        (parent ? [parent] : doc.implementsClauses).forEach((clause: ApiDoc) => {
          clause.doc?.members.forEach((member: ApiDoc) => {
            const matchedMember = doc.members.find((m: ApiDoc) => m.name === member.name);
            if (matchedMember) {
              const inherited = member.description || member.content;
              const description = matchedMember.description || '';
              // a member that was inherited from a class with the same tag starts with the description already
              if (description !== inherited && !description.startsWith(`${inherited} `)) {
                matchedMember.description = description ? `${inherited} ${description}` : inherited;
              }
            }
          });
        });
        // Dgeni quirk: the tag is meant to be removed from the description, but the result is dropped
      }
      return value;
    },
  },
];

const TAG_DEFINITIONS = [...JSDOC_TAG_DEFINITIONS, ...DAFFODIL_TAG_DEFINITIONS];

const parser = createTagParser(TAG_DEFINITIONS);
const extractor = createTagExtractor(TAG_DEFINITIONS, [trimWhitespaceTransform]);

/**
 * Parses the JSDoc tags of each doc into `doc.tags`.
 */
export const parseTags = (docs: ReadonlyArray<ApiDoc>): void => {
  docs.forEach((doc) => {
    doc.tags = parser(doc.content || '', doc.startingLine);
  });
};

/**
 * Writes the values of each doc's tags to the doc, like `description` and `deprecated`.
 */
export const extractTags = (docs: ReadonlyArray<ApiDoc>): void => {
  docs.forEach((doc) => {
    completeInheritedMembers(doc);
    extractor(doc);
  });
  // a doc can inherit members from a doc that comes after it
  docs.forEach(completeInheritedMembers);
};

/**
 * Whether a doc is part of the public API. Docs tagged `@docs-private` are not.
 */
export const isPublic = (doc: ApiDoc): boolean => !doc.tags.tagsByName.get('docs-private');
