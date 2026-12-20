import { ResolveFn } from '@angular/router';

import { DaffDocsNavList } from '@daffodil/docs-compiler/contract';

/**
 * A function that lazy loads a docs nav index.
 * The generated JSON is resolved directly from `dist/docs-assets` via the `@daffodil/*` path alias.
 */
export type DaffioDocsIndexLoader = () => Promise<{ default: unknown }>;

/**
 * Creates a resolver for the nav index of a docs section.
 *
 * The indices are bundled as lazy JS chunks rather than fetched as JSON assets.
 * An index is shared by every doc page of its section (the API index is >1MB),
 * so it must not be serialized into each prerendered page via transfer state.
 * As a content-hashed chunk, the browser downloads it once and caches it across pages.
 */
export const daffioDocsIndexResolver = <T extends DaffDocsNavList = DaffDocsNavList>(loader: DaffioDocsIndexLoader): ResolveFn<T> =>
  async () => <T>(await loader()).default;
