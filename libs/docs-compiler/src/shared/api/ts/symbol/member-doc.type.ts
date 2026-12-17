import { DaffDocsTsBaseDoc } from './base-doc.type';
import { DaffDocsTsParameterDoc } from './parameter-doc.type';
import type { DaffDocsTsDecorator } from '../../../../contract';

/**
 * A member of a class, interface, or enum.
 */
export interface DaffDocsTsMemberDoc extends DaffDocsTsBaseDoc {
  /**
   * The anchor of the member on the page of its container.
   */
  anchor: string;
  accessibility: string;
  decorators: Array<DaffDocsTsDecorator> | undefined;
  type: string;
  isOptional: boolean;
  isGetAccessor: boolean;
  isSetAccessor: boolean;
  isReadonly: boolean;
  isAbstract: boolean;
  isStatic: boolean;
}

/**
 * A method, constructor, call signature, or accessor of a class or interface.
 */
export interface DaffDocsTsMethodMemberDoc extends DaffDocsTsMemberDoc {
  parameterDocs: Array<DaffDocsTsParameterDoc>;
  /**
   * The source text of each parameter.
   */
  parameters: Array<string>;
  /**
   * The source text of the type parameters, including the angle brackets.
   */
  typeParameters: string;
  overloads: Array<DaffDocsTsMethodMemberDoc>;
}

/**
 * A property of a class or interface.
 * Getters and setters are merged into one property doc.
 */
export interface DaffDocsTsPropertyMemberDoc extends DaffDocsTsMemberDoc {
  getAccessor: DaffDocsTsMethodMemberDoc | null;
  setAccessor: DaffDocsTsMethodMemberDoc | null;
}
