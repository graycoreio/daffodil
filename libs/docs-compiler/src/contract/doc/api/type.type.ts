import { DaffApiDocBase } from './base.type';
import { DaffDocsApiFunctionParam } from './function.type';
import {
  DaffDocsApiRef,
  DaffDocsApiRole,
} from '../../api/public_api';
import type { DaffDocsTsDecorator } from '../../ts/decorator.type';
import { DaffDocsRenderedContent } from '../rendered-content.type';

/**
 * What the properties and the methods of a type have in common.
 */
export interface DaffDocsApiTypeMember {
  name: string;
  aliases: Array<string>;
  accessibility: string;
  isAbstract: boolean;
  isStatic: boolean;
  isReadonly: boolean;
  isOptional: boolean;
  isGetAccessor: boolean;
  isSetAccessor: boolean;
  /**
   * The anchor of the member on the page of its type.
   */
  anchor: string;
  decorators: Array<DaffDocsTsDecorator>;
  description: DaffDocsRenderedContent;
  type: DaffDocsRenderedContent;
  /**
   * The deprecation message. Only deprecated members have one.
   */
  deprecated?: string;
  inheritedFrom?: DaffDocsApiRef;
}

export interface DaffDocsApiTypeProperty extends DaffDocsApiTypeMember {}

export interface DaffDocsApiTypeMethod extends DaffDocsApiTypeMember {
  /**
   * The source text of the type parameters, including the angle brackets.
   */
  typeParameters: string;
  parameterDocs: Array<DaffDocsApiFunctionParam>;
}

/**
 * A class or interface that a type extends or implements.
 */
export interface DaffDocsApiHeritageInfo {
  /**
   * The source text of the heritage clause, such as `DaffError`.
   */
  text: string;
}

/**
 * An API doc base for doc roles that are types.
 */
export interface DaffApiType<Prop extends DaffDocsApiTypeProperty = DaffDocsApiTypeProperty> extends DaffApiDocBase {
  name: string;
  /**
   * The type parameters of a class or interface. Enums and type aliases have none.
   */
  typeParams?: string;
  /**
   * A list of properties on this type.
   * This includes getters and setters in addition to basic fields.
   */
  props: Array<Prop>;
  /**
   * A list of methods on this type.
   */
  methods: Array<DaffDocsApiTypeMethod>;
  /**
   * Enums and type aliases have no decorators.
   */
  decorators?: Array<DaffDocsTsDecorator>;
  /**
   * Enums and type aliases have no heritage clauses.
   */
  extendsClauses?: Array<DaffDocsApiHeritageInfo>;
  implementsClauses?: Array<DaffDocsApiHeritageInfo>;
}

export interface DaffApiTypeDoc extends DaffApiType {
  role: DaffDocsApiRole.TYPE;
}
