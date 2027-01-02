import {
  inject,
  shallowRef,
  toValue,
  watchEffect,
  type InjectionKey,
  type MaybeRefOrGetter,
} from 'vue';

import type { DaffProduct } from '@daffodil/product';

import type { Daffodil } from '../daffodil';

/**
 * Carries the drivers to the composables.
 */
export const DAFFODIL: InjectionKey<Daffodil> = Symbol('Daffodil');

/**
 * Loads a product with the product driver.
 */
export const useProduct = (id: MaybeRefOrGetter<DaffProduct['id']>) => {
  const daffodil = inject(DAFFODIL);
  const loading = shallowRef(true);
  const product = shallowRef<DaffProduct>();
  const error = shallowRef<unknown>();

  watchEffect((onCleanup) => {
    loading.value = true;
    const subscription = daffodil.product.get(toValue(id)).subscribe({
      next: (response) => {
        product.value = response.products.find((p) => p.id === response.id);
        loading.value = false;
      },
      error: (e) => {
        error.value = e;
        loading.value = false;
      },
    });
    // The driver returns an observable, so a request that is no longer wanted can be dropped.
    onCleanup(() => subscription.unsubscribe());
  });

  return { loading, product, error };
};
