import type { DaffDocsConfig } from './config';

/**
 * What every hook can use.
 */
export interface DaffDocsContext {
  config: DaffDocsConfig;
  /**
   * The absolute path of the root.
   */
  root: string;
  /**
   * The absolute path of the output folder.
   */
  outDir: string;
  /**
   * Reports a problem that doesn't fail the build.
   */
  warn: (message: string) => void;
}
