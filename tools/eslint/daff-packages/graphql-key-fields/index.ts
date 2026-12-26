import type { Rule } from 'eslint';
import { existsSync } from 'node:fs';
import {
  relative,
  resolve,
} from 'node:path';

import { findMissingKeyFields } from './check';
import {
  parseKeyFields,
  type KeyFields,
} from './type-policies';
import {
  parseFile,
  PLATFORM_DEFAULTS,
  describeSchemas,
  PLATFORM_NAMES,
  readPlatform,
  type PlatformOptions,
} from '../graphql/platform';

interface Options extends PlatformOptions {
  /**
   * The path of the file that defines the type policies of the platform's driver, from the directory that ESLint runs in.
   */
  typePolicies: string;
  /**
   * Whether to report what the rule could not verify:
   * a document that it cannot read without running it, a fragment that it cannot find, and a field that the types do not have.
   */
  reportUnverified: boolean;
}

const DEFAULTS: Omit<Options, 'typePolicies'> = {
  ...PLATFORM_DEFAULTS,
  reportUnverified: false,
};

/**
 * Requires a GraphQL document of a driver to select the key fields of every object that it selects.
 *
 * The cache of a driver builds the identity of an object from the key fields of its type.
 * It throws when a response has an object without them, so a document has to select them wherever it selects such an object.
 *
 * - A document is a `gql` template. It is read from source and nothing is run.
 * - The key fields are the `keyFields` of the type policies in the file that the `typePolicies` option names.
 * - The schema of the platform is read from the generated types of `platform-types-<platform>`.
 * - An extension point of a document, such as `daffBuildFragmentNameSpread`, is read as empty.
 *   A fragment can only add fields, so a selection that has its key fields without the extension point has them with it.
 * - The top level of a fragment is not checked. It is checked wherever the fragment is spread.
 */
export const rule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Require GraphQL documents to select the key fields of the objects that they select.',
    },
    schema: {
      type: 'array',
      minItems: 1,
      maxItems: 1,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['typePolicies'],
        properties: {
          platform: { type: 'string', enum: PLATFORM_NAMES },
          packages: { type: 'string' },
          scope: { type: 'string' },
          typePolicies: { type: 'string' },
          reportUnverified: { type: 'boolean' },
        },
      },
    },
    messages: {
      missing: '`{{path}}` does not select {{keyFields}}. The cache needs {{them}} to identify {{types}} in {{schemas}}.',
      unreadable: 'The key fields of this document are not verified: {{reason}}.',
      configuration: 'The key fields of this document are not verified: {{reason}}.',
    },
  },
  create: (context) => ({
    Program: (program) => {
      const options: Options = { ...DEFAULTS, ...context.options[0] };
      const typePolicies = resolve(context.cwd, options.typePolicies);
      const { problem, documents, schemas } = readPlatform(context, options);

      if (!documents.length) {
        return;
      }
      if (problem || !existsSync(typePolicies)) {
        context.report({
          node: program,
          messageId: 'configuration',
          data: {
            reason: problem || `${relative(context.cwd, typePolicies)} does not exist`,
          },
        });
        return;
      }

      const keyFields = parseFile<Map<string, KeyFields>>(typePolicies, parseKeyFields);

      documents.forEach((document) => {
        const start = document.position(0);
        const unverified = (reason: string): void => {
          if (options.reportUnverified) {
            context.report({ loc: { line: start.line, column: start.column - 1 }, messageId: 'unreadable', data: { reason }});
          }
        };
        if (document.unreadable) {
          unverified(document.unreadable);
          return;
        }

        const missing = new Map<string, { line: number; column: number; data: Record<string, string>; versions: Array<string | undefined> }>();
        const reasons = new Set<string>();

        schemas.forEach(({ version, read }) => {
          const result = findMissingKeyFields(document.definitions, document.fragments, read(), keyFields);

          result.missing.forEach((selection) => {
            const key = `${selection.offset}:${selection.keyFields}:${selection.types}`;
            const found = missing.get(key) || {
              ...document.position(selection.offset),
              data: {
                path: selection.path,
                keyFields: selection.keyFields,
                them: selection.keyFields.includes(' ') ? 'them' : 'it',
                types: selection.types.join(', '),
              },
              versions: [],
            };
            missing.set(key, { ...found, versions: [...found.versions, version]});
          });
          result.unknownFields.forEach((field) => reasons.add(`the types do not have ${field}`));
          result.unresolvedSpreads.forEach((fragment) => reasons.add(`the fragment ${fragment} could not be read`));
          result.unreadableKeyFields.forEach((type) => reasons.add(`the key fields of ${type} could not be read`));
        });

        missing.forEach(({ line, column, data, versions: found }) => {
          context.report({
            loc: { line, column: column - 1 },
            messageId: 'missing',
            data: { ...data, schemas: describeSchemas(options.platform, found) },
          });
        });
        reasons.forEach(unverified);
      });
    },
  }),
};

export default rule;
