import { daffDocsApiBuilder } from '../../shared/api/builder';
import { daffDocsAngularApiRoles } from '../../shared/api/roles/public_api';

/**
 * Builds the API docs of Angular packages. Symbols have the roles of Angular, such as `service` or `token`,
 * and the others have the roles of the `typescript-api` builder.
 */
export const daffDocsAngularApiBuilder = daffDocsApiBuilder('angular-api', daffDocsAngularApiRoles);
