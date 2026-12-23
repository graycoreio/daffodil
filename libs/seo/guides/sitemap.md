---
description: Generate XML sitemaps, a sitemap index, and a robots.txt for an Angular storefront with the generateSitemap builder of @daffodil/seo.
---

# Sitemap

A sitemap lists the pages of your storefront so that search engines can find them. The `generateSitemap` builder of `@daffodil/seo` writes XML sitemaps from the routes of your Angular app, and a sitemap index that lists them.

## Generate a sitemap

1. In `angular.json`, add a `generateSitemap` target to the `architect` section of your project. Paths are from the root of your workspace:

   ```json
   "generateSitemap": {
     "builder": "@daffodil/seo:generateSitemap",
     "options": {
       "domain": "https://www.example.com",
       "output": "dist/my-project/browser",
       "sitemaps": {
         "static-sitemap": {
           "prerenderedRoutes": "dist/my-project/prerendered-routes.json"
         }
       }
     }
   }
   ```

2. Build your app. The builder reads the routes that the build prerendered, so run it after each build.

3. Run the target. Replace `my-project` with your project's name:

   ```bash
   npx ng run my-project:generateSitemap
   ```

The builder writes `static-sitemap.xml` and `sitemap.xml` to the `output` folder. `sitemap.xml` is the sitemap index. Submit its URL to search engines, or let them find it with a [`robots.txt`](#write-a-robotstxt).

## Sources of routes

Each entry of `sitemaps` becomes a sitemap file with the name of the entry. An entry reads its routes from one of two sources:

| Source              | Description                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `prerenderedRoutes` | The path of the `prerendered-routes.json` file that Angular writes when it prerenders your app. |
| `routes`            | The path of a text file with one route on each line, such as `/products/shoes`.                 |

Use `routes` for the pages that your app doesn't prerender, such as product pages that it renders on the server. Write the file with your own script, then list both sources:

```json
"sitemaps": {
  "static-sitemap": {
    "prerenderedRoutes": "dist/my-project/prerendered-routes.json"
  },
  "product-sitemap": {
    "routes": "dist/product-routes.txt"
  }
}
```

## Write a robots.txt

To also write a `robots.txt` to the `output` folder, set `robots` to `true`. The file allows every crawler and points them at the sitemap index:

```json
"options": {
  "domain": "https://www.example.com",
  "output": "dist/my-project/browser",
  "robots": true,
  "sitemaps": {
    "static-sitemap": {
      "prerenderedRoutes": "dist/my-project/prerendered-routes.json"
    }
  }
}
```

> [!IMPORTANT]
> Crawlers only read `robots.txt` at the root of a domain. Only turn `robots` on if you serve the `output` folder there.

## Use different domains for different environments

The URLs of a sitemap include the `domain`. If you deploy your storefront to more than one domain, set the `domain` of each one in a configuration of the target:

```json
"generateSitemap": {
  "builder": "@daffodil/seo:generateSitemap",
  "options": {
    "domain": "https://staging.example.com",
    "output": "dist/my-project/browser",
    "sitemaps": {
      "static-sitemap": {
        "prerenderedRoutes": "dist/my-project/prerendered-routes.json"
      }
    }
  },
  "configurations": {
    "production": {
      "domain": "https://www.example.com"
    }
  }
}
```

Then pass the configuration when you run the target:

```bash
npx ng run my-project:generateSitemap:production
```

## Options

| Option     | Required | Description                                                                                              |
| ---------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `domain`   | Yes      | The domain of the sitemap URLs, with its protocol.                                                       |
| `output`   | Yes      | The folder that gets the sitemaps.                                                                       |
| `sitemaps` | Yes      | The sitemaps to write. See [sources of routes](#sources-of-routes).                                      |
| `baseUrl`  | No       | The path under which you serve the sitemaps. Defaults to `/`.                                            |
| `robots`   | No       | Whether to also write a `robots.txt`. Defaults to `false`. See [write a robots.txt](#write-a-robotstxt). |
