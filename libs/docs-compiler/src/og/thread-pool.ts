import * as os from 'node:os';

/**
 * Sizes the thread pool of Node.js to the number of CPUs, so that the Open Graph images are encoded on all of them.
 * Node.js reads `UV_THREADPOOL_SIZE` when the pool starts, which is the first time that the process uses it,
 * so this must run before anything else. A size that is already set is kept.
 */
process.env['UV_THREADPOOL_SIZE'] ??= String(os.availableParallelism());
