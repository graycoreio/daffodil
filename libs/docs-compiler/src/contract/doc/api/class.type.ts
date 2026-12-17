import {
  DaffApiType,
  DaffDocsApiHeritageInfo,
  DaffDocsApiTypeMethod,
  DaffDocsApiTypeProperty,
} from './type.type';
import { DaffDocsApiType } from '../../api/public_api';
import type { DaffDocsTsDecorator } from '../../ts/decorator.type';

export interface DaffDocsApiClassProperty extends DaffDocsApiTypeProperty {
  /**
   * The default value of the property. Only properties with an initializer have one.
   */
  default?: string;
}

export interface DaffDocsApiClass extends DaffApiType<DaffDocsApiClassProperty> {
  isAbstract: boolean | undefined;
  /**
   * Classes always have type parameters, decorators and heritage clauses, even when they are empty.
   */
  typeParams: string;
  decorators: Array<DaffDocsTsDecorator>;
  extendsClauses: Array<DaffDocsApiHeritageInfo>;
  implementsClauses: Array<DaffDocsApiHeritageInfo>;
  /**
   * Only classes that declare a constructor have one.
   */
  constructorDoc?: DaffDocsApiTypeMethod;
  docType: DaffDocsApiType.CLASS;
}
