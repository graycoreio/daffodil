<p align="center">
  <a href="https://github.com/graycoreio/daffodil"><img src="https://raw.githubusercontent.com/graycoreio/daffodil/develop/apps/daffio/src/assets/appicons/icon-384x384.png" alt="Daffodil" width="120" height="120"></a>
</p>

# Angular ecommerce starter

An open source ecommerce starter and storefront template for Angular, built with [Daffodil](https://github.com/graycoreio/daffodil). It is a headless ecommerce boilerplate that runs on demo data out of the box, and connects to Magento, Adobe Commerce, Mage-OS, or Shopify.

[See the live demo](https://demo.daff.io)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F{{repo}})

## Run it

Select **Use this template** on GitHub to make your own copy, or clone this repo. Then:

```bash
npm install
npm start
```

Open `http://localhost:4200` to see the storefront.

## What's included

- A home page
- A product list page
- A product page
- Navigation
- Routing for product and category URLs
- A not found page

The pages are Angular components in `src/app/daff`. They are yours to change.

## Connect it to your store

The storefront starts on the in-memory driver, which serves demo data and needs no backend. To use your own catalog, replace the driver in `src/app/app.config.ts`:

- [Magento, Adobe Commerce, and Mage-OS](https://www.daff.io/docs/guides/platforms/magento)
- [Shopify](https://www.daff.io/docs/guides/platforms/shopify)

To learn how drivers work, read the [drivers guide](https://www.daff.io/docs/guides/essentials/drivers).

## Help and feedback

- [Documentation](https://www.daff.io/docs/guides/getting-started)
- [Ask a question on Discord](https://discord.gg/BdaJVZ53sR)
- [Report a problem](https://github.com/graycoreio/daffodil/issues)

If the starter is useful to you, [star Daffodil on GitHub](https://github.com/graycoreio/daffodil).

## License

MIT
