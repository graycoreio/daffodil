import { daffDocsCapitalize } from './capitalize';

/**
 * Turns a file or folder name into readable text, e.g. `developer-tools` becomes `Developer tools`.
 */
export const daffDocsHumanize = (segment: string): string => daffDocsCapitalize(segment.replace(/-/g, ' '));
