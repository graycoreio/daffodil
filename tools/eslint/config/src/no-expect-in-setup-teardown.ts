import type { Rule } from 'eslint';

const HOOK_RE = /^(before|after)(Each|All)$/;
const EXPECT_RE = /^expect(Async)?$/;

/**
 * Disallows `expect` and `expectAsync` in `beforeEach`, `beforeAll`, `afterEach` and `afterAll`.
 *
 * Unlike `jasmine/no-expect-in-setup-teardown`, the assertion callback passed to
 * `new TestScheduler(...)` is allowed, since it only runs when the scheduler flushes inside a spec.
 */
export const noExpectInSetupTeardown: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow `expect` in setup and teardown functions, except in the assertion callback of a `TestScheduler`',
    },
    messages: {
      unexpected: 'Unexpected `{{name}}()` call in `{{hook}}()`.',
    },
    schema: [],
  },

  create(context): Rule.RuleListener {
    const hooks: string[] = [];
    let schedulerDepth = 0;

    return {
      CallExpression(node) {
        if (node.callee.type !== 'Identifier') {
          return;
        }

        const name = node.callee.name;

        if (HOOK_RE.test(name)) {
          hooks.push(name);
          return;
        }

        if (hooks.length > 0 && schedulerDepth === 0 && EXPECT_RE.test(name)) {
          context.report({
            node,
            messageId: 'unexpected',
            data: { name, hook: hooks[hooks.length - 1] },
          });
        }
      },

      'CallExpression:exit'(node) {
        if (node.callee.type === 'Identifier' && HOOK_RE.test(node.callee.name)) {
          hooks.pop();
        }
      },

      NewExpression(node) {
        if (node.callee.type === 'Identifier' && node.callee.name === 'TestScheduler') {
          schedulerDepth++;
        }
      },

      'NewExpression:exit'(node) {
        if (node.callee.type === 'Identifier' && node.callee.name === 'TestScheduler') {
          schedulerDepth--;
        }
      },
    };
  },
};
