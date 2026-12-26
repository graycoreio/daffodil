import type { Rule } from 'eslint';

import { findUnknownFields } from './check';
import {
  PLATFORM_DEFAULTS,
  describeSchemas,
  PLATFORM_NAMES,
  readPlatform,
  type PlatformOptions,
} from '../graphql/platform';

/**
 * Requires a GraphQL document of a driver to select only the fields that the platform has.
 *
 * A field that is misspelled fails the whole request.
 * So does a field that a version of the platform does not have, when a driver that was written for another version serves it.
 *
 * - A document is a `gql` template. It is read from source and nothing is run.
 * - The schema of the platform is read from the generated types of `platform-types-<platform>`.
 * - A document of a platform with versions is checked against every version that its driver serves.
 * - An extension point of a document, such as `daffBuildFragmentNameSpread`, is read as empty.
 * - A document that cannot be read without running it is not checked.
 * - Arguments and variables are not checked.
 * - A field or a type on the line after a `# eslint-disable-next-line daff-packages/graphql-known-fields -- <reason>` comment in the document is not reported.
 *   ESLint does not read a comment inside a template, so the rule does. The reason names the module of the platform that adds the field or the type.
 */
/**
 * A GraphQL comment that keeps the rule from reporting the field or the type on the next line.
 * It needs a reason, which names the module of the platform that adds the field or the type.
 */
const DISABLE_NEXT_LINE = /^\s*#\s*eslint-disable-next-line\s+daff-packages\/graphql-known-fields\s+--\s+\S/;

export const rule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Require GraphQL documents to select only the fields that the platform has.',
    },
    schema: [
      {
        type: 'object',
        additionalProperties: false,
        properties: {
          platform: { type: 'string', enum: PLATFORM_NAMES },
          packages: { type: 'string' },
          scope: { type: 'string' },
        },
      },
    ],
    messages: {
      field: '`{{name}}` is not a field of {{schemas}}.',
      type: '`{{name}}` is not a type of {{schemas}}.',
      configuration: 'The fields of this document are not verified: {{reason}}.',
    },
  },
  create: (context) => ({
    Program: (program) => {
      const options: PlatformOptions = { ...PLATFORM_DEFAULTS, ...context.options[0] };
      const { problem, documents, schemas } = readPlatform(context, options);

      if (!documents.length) {
        return;
      }
      if (problem) {
        context.report({
          node: program,
          messageId: 'configuration',
          data: { reason: problem },
        });
        return;
      }

      documents.filter((document) => !document.unreadable).forEach((document) => {
        const unknown = new Map<string, { offset: number; name: string; kind: 'field' | 'type'; versions: Array<string | undefined> }>();

        schemas.forEach(({ version, read }) => {
          findUnknownFields(document.definitions, read()).forEach((selection) => {
            const key = `${selection.offset}:${selection.name}`;
            const found = unknown.get(key) || { ...selection, versions: []};
            unknown.set(key, { ...found, versions: [...found.versions, version]});
          });
        });

        unknown.forEach(({ offset, name, kind, versions: found }) => {
          const { line, column } = document.position(offset);
          if (DISABLE_NEXT_LINE.test(context.sourceCode.lines[line - 2] || '')) {
            return;
          }
          context.report({
            loc: { line, column: column - 1 },
            messageId: kind,
            data: { name, schemas: describeSchemas(options.platform, found) },
          });
        });
      });
    },
  }),
};

export default rule;
