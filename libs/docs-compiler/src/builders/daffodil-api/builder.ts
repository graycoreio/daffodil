import { daffDocsDaffodilApiRoles } from './roles';
import { daffDocsApiBuilder } from '../../shared/api/builder';

/**
 * Builds the API docs of packages in the Daffodil ecosystem. Symbols have the roles of Daffodil, such as `facade` or `model-factory`,
 * and those of Angular.
 */
export const daffDocsDaffodilApiBuilder = daffDocsApiBuilder('daffodil-api', daffDocsDaffodilApiRoles);
