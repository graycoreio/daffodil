/**
 * The JSON kind of a value, as the validator sees it.
 */
export type JsonKind = 'string' | 'number' | 'boolean' | 'array' | 'object';

/**
 * The JSON kinds that a TypeScript type is written as.
 */
type KindOf<V> = V extends string
  ? 'string'
  : V extends number
    ? 'number'
    : V extends boolean
      ? 'boolean'
      : V extends ReadonlyArray<unknown>
        ? 'array'
        : V extends object
          ? 'object'
          : never;

/**
 * The keys of `T` that every written file has.
 * A key whose type allows `undefined` is optional, since `JSON.stringify` leaves out `undefined`.
 */
type WrittenRequiredKeys<T> = {
  [K in keyof T]-?: undefined extends T[K] ? never : K;
}[keyof T];

type WrittenOptionalKeys<T> = Exclude<keyof T, WrittenRequiredKeys<T>>;

/**
 * The type of each item of a list, or the type of an object.
 */
type Nested<V> = Exclude<V, undefined> extends ReadonlyArray<infer I>
  ? I
  : Exclude<V, undefined> extends object
    ? Exclude<V, undefined>
    : never;

/**
 * What a written file of type `T` looks like, as data that the validator reads.
 *
 * The mapped types make the compiler check the shape against `T`.
 * Every key of `T` must be listed, as required or optional, with the JSON kind of its type.
 * A shape that does not match its type does not compile.
 */
export interface Shape<T> {
  required: { [K in WrittenRequiredKeys<T>]-?: KindOf<T[K]> };
  optional: { [K in WrittenOptionalKeys<T>]-?: KindOf<Exclude<T[K], undefined>> };
  /**
   * The shapes of the items of list fields and of object fields that are checked too.
   */
  nested?: { [K in keyof T]?: Shape<Nested<T[K]>> };
}

const kindOf = (value: unknown): JsonKind | 'null' | 'undefined' => {
  if (value === null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  const kind = typeof value;
  return kind === 'string' || kind === 'number' || kind === 'boolean' || kind === 'undefined' ? kind : 'object';
};

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> => kindOf(value) === 'object';

/**
 * Returns the problems of a value against a shape: missing required keys and values of the wrong JSON kind.
 * Keys that the shape does not list are allowed.
 *
 * @param at where the value is in its file, for the messages. Empty for the root.
 */
export const checkShape = <T>(value: unknown, shape: Shape<T>, at = ''): Array<string> => {
  const where = (key: string): string => at ? `${at}.${key}` : key;
  if (!isRecord(value)) {
    return [`${at || 'the file'}: expected an object, got ${kindOf(value)}`];
  }
  const required: Readonly<Record<string, JsonKind>> = shape.required;
  const optional: Readonly<Record<string, JsonKind>> = shape.optional;
  const nested: Readonly<Record<string, Shape<unknown> | undefined>> = shape.nested ?? {};

  const problems = Object.entries(required).flatMap(([key, kind]) => {
    if (!Object.hasOwn(value, key)) {
      return [`${where(key)}: missing required key`];
    }
    return kindOf(value[key]) === kind ? [] : [`${where(key)}: expected ${kind}, got ${kindOf(value[key])}`];
  });
  problems.push(...Object.entries(optional).flatMap(([key, kind]) =>
    !Object.hasOwn(value, key) || kindOf(value[key]) === kind ? [] : [`${where(key)}: expected ${kind}, got ${kindOf(value[key])}`]));
  problems.push(...Object.entries(nested).flatMap(([key, itemShape]) => {
    const field = value[key];
    if (!itemShape || field === undefined) {
      return [];
    }
    return Array.isArray(field)
      ? field.flatMap((item, i) => checkShape(item, itemShape, `${where(key)}[${i}]`))
      : checkShape(field, itemShape, where(key));
  }));
  return problems;
};

/**
 * Returns a problem when the value of a discriminator is not one of the allowed values.
 */
export const checkOneOf = (value: unknown, key: string, allowed: ReadonlyArray<string>): Array<string> => {
  const field = isRecord(value) ? value[key] : undefined;
  return typeof field === 'string' && allowed.includes(field)
    ? []
    : [`${key}: expected one of ${allowed.join(', ')}, got ${JSON.stringify(field)}`];
};

/**
 * Returns a problem when a string field is not a URL path with a leading slash.
 * A missing field or one of another type is left to `checkShape`.
 */
export const checkUrlPath = (value: unknown, key: string): Array<string> => {
  const field = isRecord(value) ? value[key] : undefined;
  return typeof field !== 'string' || field.startsWith('/')
    ? []
    : [`${key}: expected a URL path with a leading slash, got ${JSON.stringify(field)}`];
};

/**
 * Returns a problem when two string fields differ, such as the `id` and the `path` of a page doc.
 * A missing field or one of another type is left to `checkShape`.
 */
export const checkSameValue = (value: unknown, key: string, otherKey: string): Array<string> => {
  const field = isRecord(value) ? value[key] : undefined;
  const other = isRecord(value) ? value[otherKey] : undefined;
  return typeof field !== 'string' || typeof other !== 'string' || field === other
    ? []
    : [`${key}: expected the same value as ${otherKey}, got ${JSON.stringify(field)}`];
};

/**
 * Returns a problem when a value has a key that its contract leaves out.
 */
export const checkAbsent = (value: unknown, key: string): Array<string> =>
  isRecord(value) && Object.hasOwn(value, key) ? [`${key}: expected no ${key}, got ${JSON.stringify(value[key])}`] : [];
