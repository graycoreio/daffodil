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

## How this repo is made

This repo is generated. It holds exactly what these two commands create, with Daffodil {{version}}:

```bash
npx @angular/cli new storefront --style=scss --defaults
npx ng add @daffodil/commerce --driver=in-memory
```

Each Daffodil release is one commit and one tag here. To see what an upgrade changes in a storefront, compare two tags, for example `git diff v0.95.0 v0.95.1`.

Pull requests to this repo are overwritten by the next release. To change the starter, open a pull request on [Daffodil's schematic](https://github.com/graycoreio/daffodil/tree/develop/tools/schematics).

## Help and feedback

- [Documentation](https://www.daff.io/docs/guides/getting-started)
- [Report a problem](https://github.com/graycoreio/daffodil/issues)

If the starter is useful to you, [star Daffodil on GitHub](https://github.com/graycoreio/daffodil).

## License

MIT
