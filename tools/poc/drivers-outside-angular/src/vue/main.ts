import {
  createApp,
  defineComponent,
  h,
} from 'vue';

import {
  DAFFODIL,
  useProduct,
} from './use-product';
import { createDaffodil } from '../daffodil';

const Product = defineComponent({
  props: { id: { type: String, required: true }},
  setup(props) {
    const { loading, product, error } = useProduct(() => props.id);

    return () => {
      if (loading.value) {
        return h('p', 'Loading');
      }
      if (error.value) {
        return h('p', { id: 'error' }, String(error.value));
      }
      return h('article', { id: 'product' }, [
        h('h1', product.value.name),
        h('p', `${product.value.type}, ${product.value.price}`),
      ]);
    };
  },
});

const params = new URLSearchParams(location.search);

createDaffodil({ magentoUrl: params.get('magento') ?? '/graphql' }).then((daffodil) => {
  createApp(Product, { id: params.get('sku') ?? 'sku-1' })
    .provide(DAFFODIL, daffodil)
    .mount('#root');
});
