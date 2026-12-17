
import type { ApiDoc } from './config';
import { EXPORT_DOC_TYPES } from './read';
import { htmlDecodeBrackets } from './serializers';
import { DaffDocsApiType } from '../../../contract';

const indent = (str: string): string => str.replaceAll(/^(.)/gm, (match) => `  ${match}`);

const getMemberModifiers = (member: ApiDoc): string =>
  `${member.accessibility !== 'public' ? `${member.accessibility} ` : ''}${member.isAbstract ? 'abstract ' : ''}${member.isStatic ? 'static ' : ''}${member.isReadonly ? 'readonly ' : ''}`;

const getParameters = (params: Array<string>): string => {
  if (params.length === 0) {
    return '';
  }
  if (params.length === 1) {
    return params[0];
  }
  return params.reduce((acc, param) => `${acc}${indent(param)}\n`, '\n');
};

const memberDecorators = (doc: ApiDoc): string => doc.decorators?.length > 0
  ? doc.decorators.reduce((acc: string, decorator: ApiDoc) => `${acc}@${decorator.name}() `, '')
  : '';

const enumBlock = (doc: ApiDoc): string => {
  const members = doc.members.reduce((acc: string, member: ApiDoc) => `${acc}${indent(member.name)} = ${member.type},\n`, '\n');
  return `enum ${doc.name} {${members}}`;
};

const functionBlock = (doc: ApiDoc): string => {
  const returnType = doc.type ? `: ${doc.type}` : '';
  return `function ${doc.name}${doc.typeParameters}(${getParameters(doc.parameters)})${returnType}`;
};

const typePropertyMember = (doc: ApiDoc): string => {
  const decorators = memberDecorators(doc);
  const type = doc.type ? `: ${doc.type}` : '';
  if ((doc.isGetAccessor || doc.isSetAccessor) && !(doc.isGetAccessor && doc.isSetAccessor)) {
    let property = decorators;
    if (doc.isGetAccessor) {
      property = `${property ? `${property}\n` : ''}${getMemberModifiers(doc)}get ${doc.name}()${type}`;
    }
    if (doc.isSetAccessor) {
      property = `${property ? `${property}\n` : ''}${getMemberModifiers(doc)}set ${doc.name}(value)${type}`;
    }
    return property;
  }
  return `${decorators}${getMemberModifiers(doc)}${doc.name}${type}`;
};

const classPropertyMember = (doc: ApiDoc): string => `${typePropertyMember(doc)}${doc.default ? ` = ${doc.default}` : ''}`;

const typeMethodMember = (doc: ApiDoc): string => {
  const returnType = doc.type ? `: ${doc.type}` : '';
  return `${memberDecorators(doc)}${getMemberModifiers(doc)}${doc.name}${doc.typeParameters}(${getParameters(doc.parameters)})${returnType}`;
};

const memberLines = (members: Array<ApiDoc> | undefined, print: (member: ApiDoc) => string): string => members?.length
  ? members.reduce((acc, member) => `${acc}${indent(print(member))}\n`, '\n')
  : '';

const interfaceBlock = (doc: ApiDoc): string =>
  `interface ${doc.name}${doc.typeParams} {${memberLines(doc.props, typePropertyMember)}${memberLines(doc.methods, typeMethodMember)}}`;

const heritage = (clauses: Array<ApiDoc>, keyword: string): string => clauses.length > 0
  ? clauses.reduce((acc, parent, i, ary) => `${acc}${parent.text}${i === ary.length - 1 ? '' : ', '}`, ` ${keyword} `)
  : '';

const classBlock = (doc: ApiDoc): string => {
  const decorators = doc.decorators?.length > 0
    ? doc.decorators.reduce((acc: string, decorator: ApiDoc) => `${acc}@${decorator.name}()\n`, '')
    : '';
  // Dgeni quirk: the type parameters already have angle brackets, and get another pair
  const typeParams = doc.typeParams ? `<${doc.typeParams}> ` : '';
  const inputs = 'inputs' in doc ? memberLines(doc.inputs, classPropertyMember) : '';
  const outputs = 'outputs' in doc ? memberLines(doc.outputs, classPropertyMember) : '';
  return `${decorators}${doc.isAbstract ? 'abstract ' : ''}class ${doc.name}${typeParams}${heritage(doc.extendsClauses, 'extends')}${heritage(doc.implementsClauses, 'implements')} {${memberLines(doc.props, classPropertyMember)}${inputs}${outputs}${memberLines(doc.methods, typeMethodMember)}}`;
};

const getSourceBlock = (doc: ApiDoc): string => {
  switch (doc.docType) {
    case DaffDocsApiType.CLASS:
      return classBlock(doc);
    case DaffDocsApiType.TYPE_ALIAS:
      return `type ${doc.name}${doc.typeParameters} = ${doc.typeDefinition}`;
    case DaffDocsApiType.INTERFACE:
      return interfaceBlock(doc);
    case DaffDocsApiType.FUNCTION:
      return functionBlock(doc);
    case DaffDocsApiType.CONST:
      return `const ${doc.name}: ${doc.type}`;
    case DaffDocsApiType.ENUM:
      return enumBlock(doc);
    default:
      return '';
  }
};

/**
 * Adds a TypeScript block that sums up the API of each export doc.
 */
export const addSourceBlocks = (docs: ReadonlyArray<ApiDoc>): void => {
  docs.forEach((doc) => {
    if (EXPORT_DOC_TYPES.includes(doc.docType)) {
      doc.sourceApiBlock = htmlDecodeBrackets(getSourceBlock(doc));
    }
  });
};
