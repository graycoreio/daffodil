import { styleText } from 'node:util';

/**
 * How often the dots of a status line change, in milliseconds.
 */
const FRAME_MS = 300;

/**
 * Moves to the start of the line and clears it.
 */
const CLEAR_LINE = '\r\x1b[2K';

/**
 * A line that says what the builder is doing, until the next line that it prints.
 */
export interface DaffDocsStatusLine {
  /**
   * Prints the text followed by dots. In a terminal, the dots are animated on the same line until the status stops,
   * and the text is blue unless `NO_COLOR` is set. Elsewhere, it prints the text and three dots once.
   */
  start: (text: string) => void;
  /**
   * Stops the animation and clears its line. Does nothing if it does not run.
   */
  stop: () => void;
}

/**
 * Returns a status line that prints to `out`.
 * While it is animated, anything written to `out` or to one of `others` stops it and clears its line first,
 * so that what follows starts on a clean line.
 * Its timer does not keep the process running.
 */
export const daffDocsStatusLine = (
  out: NodeJS.WriteStream = process.stdout,
  others: Array<NodeJS.WriteStream> = [process.stderr],
  env: NodeJS.ProcessEnv = process.env,
): DaffDocsStatusLine => {
  let timer: ReturnType<typeof setInterval> | undefined;
  const restores: Array<() => void> = [];
  // writes to `out` without stopping the status line
  let print: (text: string) => void = () => undefined;

  const stop = () => {
    if (!timer) {
      return;
    }
    clearInterval(timer);
    timer = undefined;
    print(CLEAR_LINE);
    restores.splice(0).forEach((restore) => restore());
  };

  const start = (text: string) => {
    if (!out.isTTY) {
      out.write(`${text}...\n`);
      return;
    }
    stop();
    const label = env['NO_COLOR'] ? text : styleText('blue', text, { validateStream: false });
    const outWrite = out.write;
    print = (line) => Reflect.apply(outWrite, out, [line]);
    let dots = 0;
    const draw = () => {
      dots = dots % 3 + 1;
      print(`${CLEAR_LINE}${label}${'.'.repeat(dots)}`);
    };
    // a write that does not come from the status line stops it first
    new Set([out, ...others]).forEach((stream) => {
      const original = stream.write;
      const write = function(this: unknown, ...args: Parameters<typeof original>) {
        stop();
        return Reflect.apply(original, stream, args);
      } as typeof original;
      stream.write = write;
      restores.push(() => {
        if (stream.write === write) {
          stream.write = original;
        }
      });
    });
    draw();
    timer = setInterval(draw, FRAME_MS);
    timer.unref();
  };

  return { start, stop };
};
