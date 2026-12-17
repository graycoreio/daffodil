import { DaffNavDoc } from './type';

interface DaffApiNavDocBase extends DaffNavDoc {
  path: string;
  docType: string;
  role?: string;
}

/**
 * A navigation item for an API doc.
 */
export interface DaffApiNavDoc extends DaffApiNavDocBase {
  deprecated?: string;
}

/**
 * A navigation item for an API doc of a package entrypoint.
 */
export interface DaffApiNavPackageDoc extends DaffApiNavDocBase {
  docType: 'package';
  description: string;
}
