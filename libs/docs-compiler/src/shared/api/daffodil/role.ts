
import type { ApiDoc } from './config';
import {
  getDirectiveDecorator,
  parseHostDirectives,
} from './hoist';
import {
  inferMethodType,
  inferPropType,
} from './infer-type';
import type { ApiLinkState } from './links';
import { EXPORT_DOC_TYPES } from './read';
import type { ApiSerializers } from './serializers';
import { DaffDocsApiType } from '../../../contract';
import type {
  DaffDocsApiFields,
  DaffDocsApiRoleRule,
} from '../roles/public_api';
import { createFunctionDoc } from '../ts/export-docs';
import { isTsMethodDoc } from '../ts/model';

export interface RoleContext {
  serializers: ApiSerializers;
  links: ApiLinkState;
  /**
   * Replaces the inline tags in the descriptions of docs, like members and parameters.
   */
  processInlineTags: (docs: ReadonlyArray<ApiDoc>) => void;
}

const isProperty = (member: ApiDoc): boolean => !isTsMethodDoc(<any>member);

/**
 * Sets a description for each parameter that has none from the `@param` tags of its function.
 */
const describeParameters = (doc: ApiDoc): void => {
  doc.tags.tagsByName.get('param')?.forEach((tag: ApiDoc) => {
    const param = doc.parameterDocs.find(({ name }: ApiDoc) => name === tag.name);
    if (param && !param.description) {
      param.description = tag.description;
    }
  });
};

const type = (doc: ApiDoc, ctx: RoleContext): void => {
  doc.serializer = ctx.serializers.type;
  doc.indexer = ctx.serializers.typeSearchIndex;
  ctx.processInlineTags(doc.members || []);
  doc.props = doc.members
    ?.filter(isProperty)
    .map((prop: ApiDoc) => {
      if (!prop.inheritedFrom) {
        prop.type = inferPropType(prop);
      }
      return {
        ...prop,
        anchor: `${prop.containerDoc.name}.${prop.anchor}`,
      };
    }) || [];
  doc.methods = doc.members
    ?.filter((member: ApiDoc) => !isProperty(member))
    .map((method: ApiDoc) => {
      if (!method.type) {
        method.type = inferMethodType(method);
      }
      describeParameters(method);
      ctx.processInlineTags(method.parameterDocs);
      return {
        ...method,
        anchor: `${method.containerDoc.name}.${method.anchor}`,
      };
    }) || [];
};

const klass = (doc: ApiDoc, ctx: RoleContext): void => {
  type(doc, ctx);
  doc.serializer = ctx.serializers.klass;
  doc.indexer = ctx.serializers.typeSearchIndex;
  doc.props.forEach((prop: ApiDoc) => {
    prop.default = prop.declaration?.initializer?.getText();
  });
};

const service = (doc: ApiDoc, ctx: RoleContext): void => {
  klass(doc, ctx);
  doc.serializer = ctx.serializers.service;
  doc.indexer = ctx.serializers.typeSearchIndex;
  doc.providedIn = doc.decorators.find(({ name }: ApiDoc) => name === 'Injectable').argumentInfo[0]?.['providedIn'] || '';
};

const directive = (doc: ApiDoc, ctx: RoleContext): void => {
  klass(doc, ctx);
  doc.serializer = ctx.serializers.directive;
  doc.indexer = ctx.serializers.directiveSearchIndex;
  const directiveArg = (<ApiDoc>getDirectiveDecorator(doc)).argumentInfo[0];
  doc.inputs = [];
  doc.outputs = [];
  doc.selector = directiveArg.selector;
  doc.hostDirectives = directiveArg.hostDirectives ? parseHostDirectives(directiveArg.hostDirectives, ctx.links) : [];
  doc.props = doc.props.reduce((acc: Array<ApiDoc>, prop: ApiDoc) => {
    if (prop.decorators?.find(({ name }: ApiDoc) => name === 'Input') || prop.type.startsWith('InputSignal')) {
      doc.inputs.push({
        ...prop,
        default: prop.default?.replace(/input(<.*>)?\((.*)\)/, '$2'),
        required: !prop.isOptional,
      });
    } else if (prop.decorators?.find(({ name }: ApiDoc) => name === 'Output') || prop.type.startsWith('OutputEmitterRef')) {
      doc.outputs.push(prop);
    } else {
      acc.push(prop);
    }
    return acc;
  }, []);
};

const func = (doc: ApiDoc, ctx: RoleContext): void => {
  doc.serializer = ctx.serializers.func;
  doc.indexer = ctx.serializers.baseSearchIndex;
  if (!doc.parameterDocs) {
    const functionDoc = createFunctionDoc(
      doc.host,
      doc.moduleDoc,
      doc.variableDeclaration?.initializer?.symbol || doc.typeChecker.getTypeAtLocation(doc.variableDeclaration.name).getSymbol(),
    );
    Object.assign(doc, ctx.serializers.constFunc(functionDoc));
  }
  if (!doc.type) {
    doc.type = inferMethodType(doc);
  }
  describeParameters(doc);
  doc.parameterDocs.forEach((param: ApiDoc) => {
    param.anchor = `${doc.name}~${param.name}`;
  });
  ctx.processInlineTags(doc.parameterDocs);
};

const constant = (doc: ApiDoc, ctx: RoleContext): void => {
  doc.serializer = ctx.serializers.constant;
  doc.indexer = ctx.serializers.baseSearchIndex;
  doc.type = doc.typeChecker.typeToString(doc.typeChecker.getTypeAtLocation(doc.variableDeclaration)) || doc.type;
};

const FIELDS: Record<DaffDocsApiFields, (doc: ApiDoc, ctx: RoleContext) => void> = {
  type,
  class: klass,
  service,
  directive,
  function: func,
  constant,
};

/**
 * Returns the fields that a doc gets from what it is.
 */
const defaultFields = (doc: ApiDoc): DaffDocsApiFields => {
  switch (doc.docType) {
    case DaffDocsApiType.CLASS:
      return 'class';
    case DaffDocsApiType.FUNCTION:
      return 'function';
    case DaffDocsApiType.CONST:
      return 'constant';
    default:
      return 'type';
  }
};

/**
 * Returns which fields are written for a doc with the role of the rule.
 * The fields of services and directives are read from class decorators, so other docs don't get them.
 */
const fieldsOf = (doc: ApiDoc, rule: DaffDocsApiRoleRule | undefined): DaffDocsApiFields =>
  !rule?.fields || (['service', 'directive'].includes(rule.fields) && doc.docType !== DaffDocsApiType.CLASS)
    ? defaultFields(doc)
    : rule.fields;

/**
 * Gives each export doc a role, from its `@role` tag or from the first rule that matches it,
 * and prepares the fields that the role's serializer writes.
 */
export const addRoles = (docs: ReadonlyArray<ApiDoc>, rules: ReadonlyArray<DaffDocsApiRoleRule>, ctx: RoleContext): void => {
  docs.forEach((doc) => {
    if (EXPORT_DOC_TYPES.includes(doc.docType)) {
      const rule = rules.find(({ role, matches }) => doc.role ? role === doc.role : matches?.(<any>doc));
      doc.role ||= rule?.role;
      FIELDS[fieldsOf(doc, rule)](doc, ctx);
    }
  });
};
