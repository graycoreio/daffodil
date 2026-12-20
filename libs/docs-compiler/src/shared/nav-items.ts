import type { DaffAngularComponentNavDoc } from '../builders/angular-components/contract';
import type { DaffNavDoc } from '../contract';
import type { DaffodilDocRecord } from './record';

/**
 * The nav item of a guide, explanation or package doc.
 */
export const guideNavItem = (record: DaffodilDocRecord): DaffNavDoc => ({
  id: record.id,
  title: record.title,
  path: record.path,
});

/**
 * The nav item of a component page, with the component's description.
 */
export const componentNavItem = (record: DaffodilDocRecord): DaffAngularComponentNavDoc => ({
  id: record.id,
  title: record.title,
  path: record.path,
  description: record.longDescription,
});

/**
 * A folder of a component library's navigation that is listed even when no doc has its id.
 */
export const staticNavRoot = (id: string, title: string, sectionPath: string): DaffNavDoc => ({
  id,
  title,
  path: `${sectionPath}/${id}`,
});
