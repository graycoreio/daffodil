/**
 * The value of a decorator argument.
 * Literals are kept as their source text. Arrays and object literals are parsed into arrays and objects.
 */
export type DaffDocsTsDecoratorArgumentInfo = string | Array<string> | {
  [key: string]: DaffDocsTsDecoratorArgumentInfo;
};

/**
 * A decorator on a TS symbol.
 */
export interface DaffDocsTsDecorator {
  /**
   * The name of the decorator, like `Component`.
   */
  name: string;
  /**
   * Whether the decorator is called, like `@Input()`, rather than used as is.
   */
  isCallExpression: boolean;
  /**
   * The source text of each argument.
   */
  arguments?: Array<string>;
  /**
   * The parsed value of each argument.
   */
  argumentInfo?: Array<DaffDocsTsDecoratorArgumentInfo>;
}
