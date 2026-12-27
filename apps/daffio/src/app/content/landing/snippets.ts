// The snippets of the landing pages, already highlighted.
// The site never highlights code in the browser, so these are the output of highlight.js,
// the highlighter that the docs build uses. Highlight a snippet again when you change it.

/**
 * A service of a storefront that loads a product from whichever driver is provided.
 */
export const DAFFIO_LANDING_STOREFRONT_SNIPPET = `<span class="hljs-keyword">import</span> { inject, <span class="hljs-title class_">Injectable</span> } <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@angular/core&#x27;</span>;

<span class="hljs-keyword">import</span> { <span class="hljs-title class_">DaffProductDriver</span> } <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@daffodil/product/driver&#x27;</span>;

<span class="hljs-meta">@Injectable</span>({ <span class="hljs-attr">providedIn</span>: <span class="hljs-string">&#x27;root&#x27;</span> })
<span class="hljs-keyword">export</span> <span class="hljs-keyword">class</span> <span class="hljs-title class_">ProductPageService</span> {
  <span class="hljs-keyword">private</span> driver = <span class="hljs-title function_">inject</span>(<span class="hljs-title class_">DaffProductDriver</span>);

  <span class="hljs-title function_">load</span>(<span class="hljs-params"><span class="hljs-attr">url</span>: <span class="hljs-built_in">string</span></span>) {
    <span class="hljs-keyword">return</span> <span class="hljs-variable language_">this</span>.<span class="hljs-property">driver</span>.<span class="hljs-title function_">getByUrl</span>(url);
  }
}`;

/**
 * An app config that provides the Magento drivers.
 */
export const DAFFIO_LANDING_MAGENTO_CONFIG_SNIPPET = `<span class="hljs-keyword">import</span> { <span class="hljs-title class_">ApplicationConfig</span> } <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@angular/core&#x27;</span>;

<span class="hljs-keyword">import</span> { provideMagentoDriver } <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@daffodil/driver/magento/2.4.8&#x27;</span>;
<span class="hljs-keyword">import</span> { provideDaffProductMagentoDriver } <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@daffodil/product/driver/magento/2.4.7&#x27;</span>;

<span class="hljs-keyword">export</span> <span class="hljs-keyword">const</span> <span class="hljs-attr">appConfig</span>: <span class="hljs-title class_">ApplicationConfig</span> = {
  <span class="hljs-attr">providers</span>: [
    <span class="hljs-title function_">provideMagentoDriver</span>({
      <span class="hljs-attr">uri</span>: <span class="hljs-string">&#x27;https://demo.mage-os.org/graphql&#x27;</span>,
    }),
    <span class="hljs-title function_">provideDaffProductMagentoDriver</span>(),
  ],
};`;

/**
 * An app config that provides the Shopify drivers.
 */
export const DAFFIO_LANDING_SHOPIFY_CONFIG_SNIPPET = `<span class="hljs-keyword">import</span> { <span class="hljs-title class_">ApplicationConfig</span> } <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@angular/core&#x27;</span>;

<span class="hljs-keyword">import</span> { provideShopifyDriver } <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@daffodil/driver/shopify&#x27;</span>;
<span class="hljs-keyword">import</span> { provideDaffProductShopifyDriver } <span class="hljs-keyword">from</span> <span class="hljs-string">&#x27;@daffodil/product/driver/shopify&#x27;</span>;

<span class="hljs-keyword">export</span> <span class="hljs-keyword">const</span> <span class="hljs-attr">appConfig</span>: <span class="hljs-title class_">ApplicationConfig</span> = {
  <span class="hljs-attr">providers</span>: [
    <span class="hljs-title function_">provideShopifyDriver</span>({
      <span class="hljs-attr">domain</span>: <span class="hljs-string">&#x27;https://your-store.myshopify.com&#x27;</span>,
      <span class="hljs-attr">accessToken</span>: <span class="hljs-string">&#x27;your-public-storefront-access-token&#x27;</span>,
    }),
    <span class="hljs-title function_">provideDaffProductShopifyDriver</span>(),
  ],
};`;

/**
 * The commands that create a storefront.
 */
export const DAFFIO_LANDING_INSTALL_SNIPPET = `npx @angular/cli@22 new my-store --ssr --style=scss
<span class="hljs-built_in">cd</span> my-store
npx ng add @daffodil/commerce
npm start`;
