import {
  BuilderContext,
  BuilderOutput,
  createBuilder,
} from '@angular-devkit/architect';
import { JsonObject } from '@angular-devkit/core';
import {
  readFile,
  writeFile,
  mkdir,
} from 'node:fs/promises';
import { join } from 'node:path';
import { create } from 'xmlbuilder2';

type ChangeFreq = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';

interface SitemapOptions extends JsonObject {
  changefreq?: ChangeFreq;
  lastmod?: boolean;
}

interface RoutesSitemap extends SitemapOptions {
  routes: string;
}

interface PrerenderedRoutesSitemap extends SitemapOptions {
  prerenderedRoutes: string;
}

interface Options extends JsonObject {
  sitemaps: Record<string, RoutesSitemap | PrerenderedRoutesSitemap>;
  output: string;
  domain: string;
  baseUrl: string;
}

const success = () => ({ success: true });
const failure = error => ({
  success: false,
  error,
});

const createSitemapIndex = (sitemaps: Array<string>, base: string) => sitemaps.reduce(
  (acc, sitemap) =>
    acc.ele('sitemap')
      .ele('loc').txt(`${base}/${sitemap}.xml`).up()
      .up(),
  create({ version: '1.0', encoding: 'UTF-8' }).ele('sitemapindex', { xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9' }),
).end({ prettyPrint: true });

interface CreateSitemapOptions {
  changefreq?: ChangeFreq;
  lastmod?: string;
}

export const createSitemap = (paths: Array<string>, base: string, options: CreateSitemapOptions = {}) => paths.reduce(
  (acc, path) => {
    const url = acc.ele('url')
      .ele('loc').txt(`${base}${path}`).up();
    if (options.lastmod) {
      url.ele('lastmod').txt(options.lastmod).up();
    }
    if (options.changefreq) {
      url.ele('changefreq').txt(options.changefreq).up();
    }
    return url.up();
  },
  create({ version: '1.0' }).ele('urlset', { xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9' }),
).end({ prettyPrint: true });

export default createBuilder(async (
  options: Options,
  context: BuilderContext,
): Promise<BuilderOutput> => {
  context.reportRunning();
  await mkdir(join(context.workspaceRoot, options.output), { recursive: true });

  const base = `${options.domain}${options.baseUrl || ''}`;
  try {
    new URL(base);
  } catch (error) {
    return failure(`${base} is not a valid URL`);
  }

  const buildDate = new Date().toISOString().slice(0, 10);

  for (const name in options.sitemaps) {
    if (!Object.hasOwn(options.sitemaps, name)) {
      continue;
    }

    const sitemap = options.sitemaps[name];
    const sitemapOptions = {
      changefreq: sitemap.changefreq,
      lastmod: sitemap.lastmod ? buildDate : undefined,
    };
    if ('prerenderedRoutes' in sitemap) {
      try {
        const routes = Object.keys(JSON.parse(await readFile(join(context.workspaceRoot, <string>sitemap.prerenderedRoutes), 'utf-8')).routes);
        const outputPath = join(context.workspaceRoot, options.output, `${name}.xml`);
        context.reportStatus(`Found ${routes.length} routes for ${name} sitemap`);
        await writeFile(outputPath, createSitemap(routes, base, sitemapOptions));
        context.reportStatus(`Wrote ${name} sitemap to disk at ${outputPath}`);
      } catch (error) {
        return failure(error.toString());
      }
    } else {
      try {
        const file = await readFile(join(context.workspaceRoot, sitemap.routes), 'utf-8');
        const routes = file.split('\n').filter(route => route.trim().length > 0);
        const outputPath = join(context.workspaceRoot, options.output, `${name}.xml`);
        context.reportStatus(`Found ${routes.length} routes for ${name} sitemap`);
        await writeFile(outputPath, createSitemap(routes, base, sitemapOptions));
        context.reportStatus(`Wrote ${name} sitemap to disk at ${outputPath}`);
      } catch (error) {
        return failure(error.toString());
      }
    }
  }
  const output = join(context.workspaceRoot, options.output, 'sitemap.xml');
  await writeFile(output, createSitemapIndex(Object.keys(options.sitemaps), base));
  context.reportStatus(`Wrote sitemap index to disk at ${output}`);

  return success();
});
