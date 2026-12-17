/**
 * Compares two elements. Returns `1`, `0` or `-1`.
 * Any other value, such as `undefined` for elements that can't be compared, inserts the element at the start.
 */
export type DaffDocsComparer<T> = (a: T, b: T) => number | undefined;

/**
 * A recursive binary search over a sorted array to find the insertion point.
 * https://stackoverflow.com/questions/1344500/efficient-way-to-insert-a-number-into-a-sorted-array-of-numbers
 */
const locationOf = <T>(element: T, array: Array<T>, comparer: DaffDocsComparer<T>, start = 0, end = array.length): number | undefined => {
  if (array.length === 0) {
    return -1;
  }

  // eslint-disable-next-line no-bitwise
  const pivot = (start + end) >> 1;

  const c = comparer(element, array[pivot]);
  if (end - start <= 1) {
    return c === -1 ? pivot - 1 : pivot;
  }

  switch (c) {
    case -1: return locationOf(element, array, comparer, start, pivot);
    case 0: return pivot;
    case 1: return locationOf(element, array, comparer, pivot, end);
    default: return undefined;
  };
};

const defaultCompare = <T>(a: T, b: T): number | undefined => {
  if (a > b) {
    return 1;
  }
  if (a === b) {
    return 0;
  }
  if (a < b) {
    return -1;
  }
  return undefined;
};

/**
 * Inserts into a sorted array quickly. Changes and returns the array.
 * This assumes that the array is sorted. If it is not, the element is inserted at the first location that fits.
 */
export const daffDocsSortedArrayInsert = <T>(element: T, array: Array<T>, comparer: DaffDocsComparer<T> = defaultCompare): Array<T> => {
  // an unknown location is NaN, which splice treats as 0
  array.splice((locationOf(element, array, comparer) ?? NaN) + 1, 0, element);
  return array;
};
