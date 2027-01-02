import {
  inject,
  Injectable,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  RouterStateSnapshot,
  TitleStrategy,
} from '@angular/router';

import { daffioGetDocTitle } from '../open-graph/meta';
import { daffioGetRouteDoc } from '../open-graph/route-doc';

/**
 * The title of pages that have no title of their own, such as the home page.
 */
export const DAFFIO_DEFAULT_TITLE = 'Daffodil: Angular ecommerce framework | One storefront. Any backend.';

/**
 * The site name that follows the title of a page.
 */
export const DAFFIO_TITLE_SUFFIX = 'Daffodil';

/**
 * Sets the title of every page.
 * A route's own `title` comes first. A route that shows a doc uses the doc's title.
 * Every other page gets the default title.
 */
@Injectable()
export class DaffioTitleStrategy extends TitleStrategy {
  private title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot) ?? daffioGetDocTitle(daffioGetRouteDoc(snapshot.root));

    this.title.setTitle(title ? `${title} | ${DAFFIO_TITLE_SUFFIX}` : DAFFIO_DEFAULT_TITLE);
  }
}
