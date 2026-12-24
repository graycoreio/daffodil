import { daffVersioningValidateUnitTestRunner } from './unit-test-builder';

describe('@daffodil/commerce/versioning | unit test builder', () => {
  describe('daffVersioningValidateUnitTestRunner', () => {
    it('allows the default runner', () => {
      expect(daffVersioningValidateUnitTestRunner(undefined, '22.3.1')).toBeNull();
    });

    it('allows the vitest runner', () => {
      expect(daffVersioningValidateUnitTestRunner('vitest', '22.3.1')).toBeNull();
    });

    it('rejects the karma runner before @angular/build 22.3.2', () => {
      expect(daffVersioningValidateUnitTestRunner('karma', '22.3.1')).toContain('only supports the "karma" runner with @angular/build 22.3.2 or later; found 22.3.1');
    });

    it('allows the karma runner from @angular/build 22.3.2', () => {
      expect(daffVersioningValidateUnitTestRunner('karma', '22.3.2')).toBeNull();
    });
  });
});
