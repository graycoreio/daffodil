import { DaffioDocsApiContentComponent } from './api-content.component';
import { provideDaffioDocsDynamicContentComponents } from '../../../dynamic-content/dynamic-content-components.token';
import { DaffioApiPackageComponent } from '../api-package/api-package.component';

/**
 * Renders the docs of type `api` with the API content component and the docs of type `api-package` with the API package component.
 */
export const provideDaffioDocsApiContentComponent = () => [
  ...provideDaffioDocsDynamicContentComponents(DaffioDocsApiContentComponent),
  ...provideDaffioDocsDynamicContentComponents(DaffioApiPackageComponent),
];
