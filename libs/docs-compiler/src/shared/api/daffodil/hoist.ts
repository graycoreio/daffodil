
import type { ApiDoc } from './config';
import {
  inferMethodType,
  inferPropType,
} from './infer-type';
import { inheritMember } from './inherited-members';
import {
  type AliasMap,
  type ApiLinkState,
  createRef,
  type ApiRef,
} from './links';
import { daffDocsApiParseHostDirective } from './parse-host-directive';
import { daffDocsApiParseHostDirectiveField } from './parse-host-directive-field';
import { parseTags } from './tags';
import { DaffDocsApiType } from '../../../contract';
import {
  createClassDoc,
  createInterfaceDoc,
} from '../ts/export-docs';
import { isTsMethodDoc } from '../ts/model';

/**
 * Returns the Angular decorator of a component or directive.
 */
export const getDirectiveDecorator = (doc: ApiDoc): ApiDoc | undefined =>
  doc.decorators?.find((decorator: ApiDoc) => decorator.name === 'Component' || decorator.name === 'Directive');

/**
 * Parses the source text of a list of fields, such as `['color', 'size: buttonSize']`.
 */
const parseFields = (list: string = ''): Array<ApiDoc> =>
  Array.from(list.matchAll(/(['"`])(.+?)\1/g), ([, , field]) => daffDocsApiParseHostDirectiveField(field));

/**
 * Parses the `hostDirectives` of a directive decorator into references to the directives and the fields they expose.
 */
export const parseHostDirectives = (hostDirectives: Array<string>, links: ApiLinkState): Array<{ directive: ApiRef; inputs: Array<ApiDoc>; outputs: Array<ApiDoc> }> =>
  hostDirectives
    .map(daffDocsApiParseHostDirective)
    .map(({ directive, inputs, outputs, type }) => ({
      directive: createRef(<string>(directive || type), links),
      inputs: parseFields(inputs),
      outputs: parseFields(outputs),
    }));

const isPublicApi = (member: ApiDoc): boolean => !member.content.includes('@docs-private') && member.accessibility === 'public';

/**
 * Infers a member's type and records where it was inherited from. This changes the member.
 *
 * @param hostDirective whether the container is a host directive of the doc. A type parameter of a host directive
 * prints as its default or constraint, since the doc can't give it a type argument.
 */
const transformMember = (member: ApiDoc, doc: ApiDoc, container: ApiDoc, ref: ApiRef | undefined, hostDirective = false): ApiDoc => {
  if (
    !member.inheritedFrom
    || container.extendsClauses?.find((parent: ApiDoc) =>
      parent.symbol.declarations.find((declaration: ApiDoc) =>
        member.host.ts.isClassDeclaration(declaration) && declaration.typeParameters?.find((typeParameter: ApiDoc) =>
          typeParameter.getFirstToken().getText() === member.type,
        ),
      ),
    )
  ) {
    member.default = member.declaration?.initializer?.getText();
    member.type = isTsMethodDoc(<any>member) ? inferMethodType(member) : inferPropType(member, container.declaration, hostDirective);
    member.required = !member.isOptional;
    member.inheritedFrom = ref;
    member.anchor = `${doc.name}.${member.anchor}`;
  }
  return member;
};

/**
 * Adds the public members of the classes that a class extends, and of the host directives of a directive.
 * Interfaces get nothing, since they are read from their implemented interfaces, which they can't have.
 */
export const hoistPrivateParents = (docs: ReadonlyArray<ApiDoc>, aliasMap: AliasMap, links: ApiLinkState): void => {
  docs.forEach((doc) => {
    if (doc.docType !== DaffDocsApiType.CLASS && doc.docType !== DaffDocsApiType.INTERFACE) {
      return;
    }
    const visit = (d: ApiDoc): Array<ApiDoc> => {
      const members: Array<ApiDoc> = [];
      const isClass = d.docType === DaffDocsApiType.CLASS;
      const field = isClass ? 'extendsClauses' : 'implementsClauses';
      d[field].forEach((parent: ApiDoc) => {
        const parentDoc = !parent.doc && parent.symbol?.valueDeclaration
          ? isClass ? createClassDoc(d.host, d.moduleDoc, parent.symbol) : createInterfaceDoc(d.host, d.moduleDoc, parent.symbol)
          : parent.doc;
        members.push(
          ...parentDoc.members
            .filter(isPublicApi)
            .map((member: ApiDoc) => transformMember(inheritMember(member), doc, parentDoc, { label: parentDoc.name, path: parentDoc.path })),
          ...visit(parentDoc),
        );
      });
      const decorator = getDirectiveDecorator(d);
      if (decorator?.argumentInfo[0].hostDirectives) {
        parseHostDirectives(decorator.argumentInfo[0].hostDirectives, links)
          .forEach(({ directive, inputs, outputs }) => {
            const directiveDoc = aliasMap.getDocs(directive.label || '')[0] || docs.find(({ name }) => name === directive.label);
            if (directiveDoc) {
              members.push(
                ...[
                  ...directiveDoc.members,
                  ...visit(directiveDoc),
                ]
                  .filter((member) =>
                    isPublicApi(member)
                    && (inputs.find((input) => input.field === member.name || input.parentField === member.name)
                      || outputs.find((output) => output.field === member.name || output.parentField === member.name)),
                  )
                  .map((member) => transformMember(inheritMember(member), doc, directiveDoc, directive, true)),
              );
            }
          });
      }
      return members;
    };

    doc.members = [
      ...doc.members,
      ...visit(doc),
    ]
      .filter((member, i, ary) => ary.findIndex((m) => m.name === member.name) === i && isPublicApi(member))
      .map((member) => transformMember(member, doc, doc, member.inheritedFrom));
    parseTags(doc.members);
  });
};
