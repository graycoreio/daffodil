import { Directive } from '@angular/core';

/**
 * Sidebar header title is a child directive of `DaffSidebarHeaderComponent`
 * that can be used to provide a title for the sidebar.
 *
 * ```html
 * <div daffSidebarHeaderTitle>Title</div>
 * ```
 */
@Directive({
  selector: '[daffSidebarHeaderTitle]',
  host: {
    class: 'daff-sidebar-header__title',
  },
})
export class DaffSidebarHeaderTitleDirective {}
