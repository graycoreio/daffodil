import { DaffDocsTsBaseDoc } from './base-doc.type';

/**
 * A parameter of a function or method.
 */
export interface DaffDocsTsParameterDoc extends DaffDocsTsBaseDoc {
  /**
   * The type of the parameter, if it has one.
   */
  type: string | undefined;
  isOptional: boolean;
  isRestParam: boolean;
  /**
   * The source text of the default value, if there is one.
   */
  defaultValue: string | undefined;
  /**
   * The source text of the whole parameter.
   */
  paramText: string;
  description: string;
}
