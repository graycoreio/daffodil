import {
  type BuilderContext,
  type BuilderOutput,
  createBuilder,
} from '@angular-devkit/architect';
import type { JsonObject } from '@angular-devkit/core';
import {
  readFile,
  writeFile,
  mkdir,
} from 'node:fs/promises';
import { join } from 'node:path';
import { create } from 'xmlbuilder2';

interface RoutesSitemap extends JsonObject {
  routes: string;
}

interface PrerenderedRoutesSitemap extends JsonObject {
  prerenderedRoutes: string;
}

interface Options extends JsonObject {
  sitemaps: Record<string, RoutesSitemap | PrerenderedRoutesSitemap>;
  output: string;
  domain: string;
  baseUrl: string;
  robots: boolean;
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

const createSitemap = (paths: Array<string>, base: string) => paths.reduce(
  (acc, path) =>
    acc.ele('url')
      .ele('loc').txt(`${base}${path}`).up()
      // .ele('lastmod').txt(path).up()
      .ele('changefreq').txt('monthly').up()
      .up(),
  create({ version: '1.0' }).ele('urlset', { xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9' }),
).end({ prettyPrint: true });

const createRobots = (base: string) => `User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`;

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

  for (const name in options.sitemaps) {
    if (!Object.hasOwn(options.sitemaps, name)) {
      continue;
    }

    const sitemap = options.sitemaps[name];
    if ('prerenderedRoutes' in sitemap) {
      try {
        const routes = Object.keys(JSON.parse(await readFile(join(context.workspaceRoot, sitemap.prerenderedRoutes as string), 'utf-8')).routes);
        const outputPath = join(context.workspaceRoot, options.output, `${name}.xml`);
        context.reportStatus(`Found ${routes.length} routes for ${name} sitemap`);
        await writeFile(outputPath, createSitemap(routes, base));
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
        await writeFile(outputPath, createSitemap(routes, base));
        context.reportStatus(`Wrote ${name} sitemap to disk at ${outputPath}`);
      } catch (error) {
        return failure(error.toString());
      }
    }
  }
  const output = join(context.workspaceRoot, options.output, 'sitemap.xml');
  await writeFile(output, createSitemapIndex(Object.keys(options.sitemaps), base));
  context.reportStatus(`Wrote sitemap index to disk at ${output}`);

  if (options.robots) {
    const robotsOutput = join(context.workspaceRoot, options.output, 'robots.txt');
    await writeFile(robotsOutput, createRobots(base));
    context.reportStatus(`Wrote robots.txt to disk at ${robotsOutput}`);
  }

  return success();
});
