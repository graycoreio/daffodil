import { DaffDocsApiClass } from './class.type';
import { DaffDocsApiFunction } from './function.type';
import { DaffApiType } from './type.type';
import { DaffDocsApiRole } from '../../api/public_api';

/**
 * An API doc for a class that has no more specific role.
 */
export interface DaffApiClassDoc extends DaffDocsApiClass {
  role: DaffDocsApiRole.CLASS;
}

/**
 * An API doc for a function that has no more specific role.
 */
export interface DaffApiFunctionDoc extends DaffDocsApiFunction {
  role: DaffDocsApiRole.FUNCTION;
}

/**
 * An API doc for an interface.
 */
export interface DaffApiInterfaceDoc extends DaffApiType {
  role: DaffDocsApiRole.INTERFACE;
}

/**
 * An API doc for an enum.
 */
export interface DaffApiEnumDoc extends DaffApiType {
  role: DaffDocsApiRole.ENUM;
}
