import type * as TS from 'typescript';

/**
 * The `typescript` module that reads the program.
 * It is passed in rather than imported, so that the reader always uses the same module as the program,
 * whose enum values differ between TypeScript versions.
 */
export type TsModule = typeof TS;

export type { TS };
