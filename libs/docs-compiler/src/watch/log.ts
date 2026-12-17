import type { DaffDocsBuildResult } from '../pipeline/compile';

/**
 * Prints a one-line summary of a build, followed by its warnings.
 * For a build that was skipped because the docs were up to date, the warnings are those of the build that wrote them.
 */
export const daffDocsLogBuild = (result: DaffDocsBuildResult): void => {
  const { stats } = result;
  // eslint-disable-next-line no-console
  console.log(result.upToDate
    ? `docs: up to date, checked the inputs and ${stats.outputs} outputs in ${stats.durationMs}ms`
    : `docs: ${result.written.length} written, ${result.removed.length} removed, `
      + `${stats.extracted} of ${stats.files} files read, ${stats.rendered} rendered in ${stats.durationMs}ms`);
  result.warnings.forEach((warning) => console.warn(warning));
};
