import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import type { DaffProduct } from '@daffodil/product';

import type { Daffodil } from '../daffodil';

/**
 * Carries the drivers to the hooks.
 */
export const DaffodilContext = createContext<Daffodil>(null);

export interface ProductState {
  loading: boolean;
  product?: DaffProduct;
  error?: unknown;
}

/**
 * Loads a product with the product driver.
 */
export const useProduct = (id: DaffProduct['id']): ProductState => {
  const daffodil = useContext(DaffodilContext);
  const [state, setState] = useState<ProductState>({ loading: true });

  useEffect(() => {
    setState({ loading: true });
    const subscription = daffodil.product.get(id).subscribe({
      next: (response) => setState({
        loading: false,
        product: response.products.find((product) => product.id === response.id),
      }),
      error: (error) => setState({ loading: false, error }),
    });
    // The driver returns an observable, so a request that is no longer wanted can be dropped.
    return () => subscription.unsubscribe();
  }, [daffodil, id]);

  return state;
};
