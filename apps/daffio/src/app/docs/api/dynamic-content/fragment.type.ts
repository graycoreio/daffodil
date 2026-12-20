import {
  InputSignal,
  Type,
  WritableSignal,
} from '@angular/core';

import {
  DaffApiDoc,
  DaffApiDocBase,
  DaffDocsApiRole,
  DaffDocTableOfContents,
} from '@daffodil/docs';

/**
 * A component that draws one section of the docs of an API symbol, such as its inputs or its parameters.
 * Its template draws nothing when the doc has nothing for its section.
 */
export interface DaffioDocsApiFragment<T extends DaffApiDocBase> {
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
 */
export interface DaffioDocsApiFragmentInputs {
  doc: DaffApiDocBase;
  child: boolean;
  toc: WritableSignal<DaffDocTableOfContents>;
}

/**
 * A fragment component and how to pass it a doc of type `T`.
 *
 * `T` only appears as a parameter, so a definition for a doc type also fits any narrower doc type.
 * A fragment that draws any {@link DaffApiDocBase} fits every role, and one that draws a directive only fits directives and components.
 */
export interface DaffioDocsApiFragmentDef<in T extends DaffApiDocBase> {
  readonly component: Type<unknown>;
  readonly inputs: (doc: T, child: boolean, toc: WritableSignal<DaffDocTableOfContents>) => DaffioDocsApiFragmentInputs;
}

/**
 * Defines a fragment from its component. The component's `doc` input decides which docs it fits.
 */
export const daffioDocsApiFragment = <T extends DaffApiDocBase>(component: Type<DaffioDocsApiFragment<T>>): DaffioDocsApiFragmentDef<T> => ({
  component,
  inputs: (doc, child, toc) => ({ doc, child, toc }),
});

/**
 * The API doc of a role.
 */
export type DaffioDocsApiRoleDoc<R extends DaffDocsApiRole> = Extract<DaffApiDoc, { role: R }>;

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
