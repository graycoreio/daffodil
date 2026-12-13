import { capitalize } from './capitalize';

/**
 * Turns a file or folder name into readable text, e.g. `developer-tools` becomes `Developer tools`.
 */
export const humanize = (segment: string): string => capitalize(segment.replace(/-/g, ' '));
