import { createRoot } from 'react-dom/client';

import {
  DaffodilContext,
  useProduct,
} from './use-product';
import { createDaffodil } from '../daffodil';

const Product = ({ id }: { id: string }) => {
  const { loading, product, error } = useProduct(id);

  if (loading) {
    return <p>Loading</p>;
  }
  if (error) {
    return <p id="error">{String(error)}</p>;
  }
  return (
    <article id="product">
      <h1>{product.name}</h1>
      <p>{product.type}, {product.price}</p>
    </article>
  );
};

const params = new URLSearchParams(location.search);

createDaffodil({ magentoUrl: params.get('magento') ?? '/graphql' }).then((daffodil) => {
  createRoot(document.getElementById('root')).render(
    <DaffodilContext.Provider value={daffodil}>
      <Product id={params.get('sku') ?? 'sku-1'} />
    </DaffodilContext.Provider>,
  );
});
