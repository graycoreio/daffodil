import {
  InputSignal,
  Type,
  WritableSignal,
} from '@angular/core';

import {
  DaffApiDoc,
  DaffApiDocBase,
  DaffApiDocPageField,
  DaffDocsApiRole,
  DaffDocTableOfContents,
  DaffEmbeddedApiDoc,
} from '@daffodil/docs-compiler/contract';

/**
 * An API doc without the fields of its page.
 * Fragments draw the docs of API pages and the docs that component pages embed, which have no page of their own.
 */
export type DaffioDocsApiFragmentDoc<T extends DaffApiDocBase = DaffApiDocBase> = Omit<T, DaffApiDocPageField>;

/**
 * A component that draws one section of the docs of an API symbol, such as its inputs or its parameters.
 */
export interface DaffioDocsApiFragment<T extends DaffioDocsApiFragmentDoc> {
  /**
   * The doc to draw.
   */
  readonly doc: InputSignal<T>;
  /**
   * Whether the doc is drawn inside the page of another doc, such as a component page, instead of on its own page.
   */
  readonly child: InputSignal<boolean>;
  /**
   * The table of contents of the section, which the fragment sets from its headers.
   */
  readonly toc: InputSignal<WritableSignal<DaffDocTableOfContents>>;
}

/**
 * The inputs of a fragment component.
 * It extends `Record<string, unknown>` so that it fits `ngComponentOutletInputs`.
 */
export interface DaffioDocsApiFragmentInputs extends Record<string, unknown> {
  doc: DaffioDocsApiFragmentDoc;
  child: boolean;
  toc: WritableSignal<DaffDocTableOfContents>;
}

/**
 * The class of a fragment component.
 */
export interface DaffioDocsApiFragmentType<T extends DaffioDocsApiFragmentDoc> extends Type<DaffioDocsApiFragment<T>> {
  /**
   * Whether the doc has anything for the fragment's section.
   * The fragment is not drawn when this returns false, so an empty section adds no element to the page.
   * A fragment without it is always drawn.
   */
  hasContent?(doc: T, child: boolean): boolean;
}

/**
 * A fragment component and how to pass it a doc of type `T`.
 *
 * `T` only appears as a parameter, so a definition for a doc type also fits any narrower doc type.
 * A fragment that draws any {@link DaffioDocsApiFragmentDoc} fits every role, and one that draws a directive only fits directives and components.
 */
export interface DaffioDocsApiFragmentDef<in T extends DaffioDocsApiFragmentDoc> {
  readonly component: Type<unknown>;
  readonly inputs: (doc: T, child: boolean, toc: WritableSignal<DaffDocTableOfContents>) => DaffioDocsApiFragmentInputs;
  /**
   * Whether the fragment has anything to draw for the doc.
   */
  readonly hasContent: (doc: T, child: boolean) => boolean;
}

/**
 * Defines a fragment from its component. The component's `doc` input decides which docs it fits.
 */
export const daffioDocsApiFragment = <T extends DaffioDocsApiFragmentDoc>(component: DaffioDocsApiFragmentType<T>): DaffioDocsApiFragmentDef<T> => ({
  component,
  inputs: (doc, child, toc) => ({ doc, child, toc }),
  hasContent: (doc, child) => component.hasContent?.(doc, child) ?? true,
});

/**
 * The API doc of a role, without the fields of its page.
 */
export type DaffioDocsApiRoleDoc<R extends DaffDocsApiRole> = DaffEmbeddedApiDoc<Extract<DaffApiDoc, { role: R }>>;

/**
 * The fragments that draw the docs of each role, in order.
 * Every role is listed, and each role's fragments must fit that role's doc.
 */
export type DaffioDocsApiFragmentRegistry = {
  readonly [R in DaffDocsApiRole]: ReadonlyArray<DaffioDocsApiFragmentDef<DaffioDocsApiRoleDoc<R>>>;
};

/**
 * A fragment bound to the doc that it draws, ready for `ngComponentOutlet`.
 */
export interface DaffioDocsApiBoundFragment {
  readonly component: Type<unknown>;
  readonly inputs: DaffioDocsApiFragmentInputs;
  /**
   * The table of contents of the fragment's section.
   */
  readonly toc: WritableSignal<DaffDocTableOfContents>;
}
