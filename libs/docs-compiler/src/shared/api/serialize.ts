/**
 * A doc that a serializer reads fields from.
 * The docs of the API pipelines are plain objects whose fields are not typed,
 * so a serializer's output type is checked by its key lists and by the contract check in `integration-tests`.
 */
export type SourceDoc = Readonly<Record<string, unknown>>;

/**
 * Turns a doc, or a field of a doc, into what is written.
 */
export type Serializer<In, Out> = (doc: In) => Out;

/**
 * The keys of `T` that are not optional.
 */
type RequiredKeys<T> = {
  [K in keyof T]-?: object extends Pick<T, K> ? never : K;
}[keyof T];

/**
 * An empty tuple when every required key of `Out` is covered.
 * Otherwise a tuple that asks for the missing keys, so that the call does not compile and the error names them.
 */
type CoverCheck<Out, Covered> = [Exclude<RequiredKeys<Out>, Covered>] extends [never]
  ? []
  : [missingRequiredKeys: Exclude<RequiredKeys<Out>, Covered>];

/**
 * Serializers for fields of the output. The field's value is passed in as it is on the doc.
 */
type ChildSerializers<Out> = {
  [K in keyof Out]?: (value: never) => Out[K];
};

type UntypedChild = (value: unknown) => unknown;

/**
 * Returns a factory of serializers that write `Out`.
 *
 * A serializer copies the listed fields of a doc and the fields with a child serializer,
 * after the fields that the `compose` serializers return.
 * A field with a child serializer is written as the child's result, or as it is when the result is falsy.
 *
 * The listed fields and child serializers must be keys of `Out`,
 * and together with the keys of the composed output they must cover every required key of `Out`.
 * A serializer that does not cover them does not compile.
 */
export const serializeFactory = <Out extends object>() => {
  function create<
    const Fields extends ReadonlyArray<keyof Out & string>,
    Children extends ChildSerializers<Out>,
    Composed extends object,
  >(
    fields: Fields,
    childSerializers: Children,
    compose: ReadonlyArray<Serializer<SourceDoc, Composed>>,
    ...check: CoverCheck<Out, Fields[number] | keyof Children | keyof Composed>
  ): Serializer<SourceDoc, Out>;
  function create(
    fields: ReadonlyArray<string>,
    childSerializers: Readonly<Record<string, UntypedChild | undefined>>,
    compose: ReadonlyArray<Serializer<SourceDoc, object>>,
    // only checked by the compiler
    ..._check: ReadonlyArray<unknown>
  ): Serializer<SourceDoc, object> {
    const keys = [...new Set([...fields, ...Object.keys(childSerializers)])];
    return (doc) => keys
      .reduce<Record<string, unknown>>((acc, key) => {
        if (Object.hasOwn(doc, key)) {
          acc[key] = childSerializers[key]?.(doc[key]) || doc[key];
        }
        return acc;
      }, compose.reduce<Record<string, unknown>>((acc, serializer) => ({
        ...acc,
        ...serializer(doc),
      }), {}));
  }
  return create;
};

/**
 * Serializes each item of a list. A missing list becomes an empty one.
 */
export const arraySerializer = <In, Out>(serializer: Serializer<In, Out>): Serializer<ReadonlyArray<In> | undefined, Array<Out>> =>
  (list) => list?.map(serializer) || [];

/**
 * What a doc adds to a search index: its own entry, and more entries of the same index.
 */
export interface Index<Out, Entry = Out> {
  doc: Out;
  extraIndices: Array<Entry>;
}

export type Indexer<In, Out, Entry = Out> = (doc: In) => Index<Out, Entry>;

/**
 * Indexers for fields of the entry. Their extra entries are entries of the same index.
 */
type ChildIndexers<Out> = {
  [K in keyof Out]?: (value: never) => Index<Out[K], Out>;
};

type UntypedChildIndexer = (value: unknown) => Index<unknown, unknown>;

/**
 * Returns a factory of indexers that write entries of type `Out`.
 *
 * An indexer copies the listed fields of a doc and the fields with a child indexer,
 * after the fields that the `compose` indexers return.
 * The listed fields and child indexers must be keys of `Out`, and they must cover its required keys
 * together with the keys of the composed entries, like the fields of {@link serializeFactory}.
 */
export const indexerFactory = <Out extends object>() => {
  function create<
    const Fields extends ReadonlyArray<keyof Out & string>,
    Children extends ChildIndexers<Out>,
    Composed extends object,
  >(
    fields: Fields,
    childIndexers: Children,
    compose: ReadonlyArray<Indexer<SourceDoc, Composed, Out>>,
    ...check: CoverCheck<Out, Fields[number] | keyof Children | keyof Composed>
  ): Indexer<SourceDoc, Out>;
  function create(
    fields: ReadonlyArray<string>,
    childIndexers: Readonly<Record<string, UntypedChildIndexer | undefined>>,
    compose: ReadonlyArray<Indexer<SourceDoc, object, unknown>>,
    // only checked by the compiler
    ..._check: ReadonlyArray<unknown>
  ): Indexer<SourceDoc, object, unknown> {
    const keys = [...new Set([...fields, ...Object.keys(childIndexers)])];
    return (doc) => keys
      .reduce((acc, key) => {
        if (Object.hasOwn(doc, key)) {
          const child = childIndexers[key];
          if (child) {
            const { doc: indexedDoc, extraIndices } = child(doc[key]);
            acc.doc[key] = indexedDoc;
            acc.extraIndices.push(...extraIndices);
          } else {
            acc.doc[key] = doc[key];
          }
        }
        return acc;
      }, compose.reduce<Index<Record<string, unknown>, unknown>>((acc, indexer) => {
        const { doc: indexedDoc, extraIndices } = indexer(doc);
        acc.doc = {
          ...acc.doc,
          ...indexedDoc,
        };
        acc.extraIndices.push(...extraIndices);
        return acc;
      }, { doc: {}, extraIndices: []}));
  }
  return create;
};
