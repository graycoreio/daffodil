import { RuleTester } from 'eslint';
import { describe } from 'vitest';

import { noExpectInSetupTeardown } from './no-expect-in-setup-teardown';

const ruleTester = new RuleTester();

describe('no-expect-in-setup-teardown', () => {
  ruleTester.run('no-expect-in-setup-teardown', noExpectInSetupTeardown, {
    valid: [
      // expect in a spec
      {
        code: `
          describe('thing', () => {
            it('should work', () => {
              expect(1).toEqual(1);
            });
          });
        `,
      },
      // the assertion callback of a TestScheduler built during setup
      {
        code: `
          describe('thing', () => {
            let testScheduler;

            beforeEach(() => {
              testScheduler = new TestScheduler((actual, expected) => {
                expect(actual).toEqual(expected);
              });
            });
          });
        `,
      },
      // expect in a spec that follows a setup function
      {
        code: `
          describe('thing', () => {
            beforeEach(() => {
              setup();
            });

            it('should work', () => {
              expect(1).toEqual(1);
            });
          });
        `,
      },
    ],
    invalid: [
      {
        code: `
          describe('thing', () => {
            beforeEach(() => {
              expect(1).toEqual(1);
            });
          });
        `,
        errors: [{ messageId: 'unexpected', data: { name: 'expect', hook: 'beforeEach' }}],
      },
      {
        code: `
          describe('thing', () => {
            afterAll(async () => {
              await expectAsync(promise).toBeResolved();
            });
          });
        `,
        errors: [{ messageId: 'unexpected', data: { name: 'expectAsync', hook: 'afterAll' }}],
      },
      // an expect next to a TestScheduler is still reported
      {
        code: `
          describe('thing', () => {
            beforeEach(() => {
              testScheduler = new TestScheduler((actual, expected) => {
                expect(actual).toEqual(expected);
              });
              expect(testScheduler).toBeDefined();
            });
          });
        `,
        errors: [{ messageId: 'unexpected', data: { name: 'expect', hook: 'beforeEach' }}],
      },
    ],
  });
});
