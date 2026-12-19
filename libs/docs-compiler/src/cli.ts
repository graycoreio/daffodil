#!/usr/bin/env node
// before any other import, see the file
// eslint-disable-next-line import/no-unassigned-import
import './og/thread-pool';

import * as path from 'node:path';

import { DAFF_DOCS_ROUTES_FILE } from './config/resolve';
import type { DaffDocsConfig } from './model/public_api';
import { daffDocsRenderOgImages } from './og/build';
import { daffDocsCreateCompiler } from './pipeline/compile';
import {
  DAFF_DOCS_CLI_USAGE,
  DaffDocsCliArgs,
  daffDocsParseCliArgs,
} from './watch/args';
import { daffDocsLoadConfig } from './watch/load-config';
import { daffDocsLogBuild } from './watch/log';

const message = (error: unknown): string => error instanceof Error ? error.message : String(error);

/**
 * Compiles the docs, then renders the Open Graph images from the docs that the compiler wrote.
 */
const build = async (config: DaffDocsConfig, root: string, outDir: string, args: DaffDocsCliArgs): Promise<void> => {
  daffDocsLogBuild(await daffDocsCreateCompiler(config, { force: args.force }).build());
  if (config.openGraph && !args.skipOgImages) {
    await daffDocsRenderOgImages(config.openGraph, root, outDir, config.routesFile ?? DAFF_DOCS_ROUTES_FILE);
  }
};

const main = async (): Promise<void> => {
  let args: DaffDocsCliArgs;
  try {
    args = daffDocsParseCliArgs(process.argv.slice(2));
  } catch (error) {
    console.error(message(error));
    console.error(DAFF_DOCS_CLI_USAGE);
    process.exit(1);
  }

  try {
    const loaded = await daffDocsLoadConfig(args.config, process.cwd());
    const root = path.resolve(loaded.root ?? process.cwd());
    // --out-dir is relative to the working directory, the outDir of the config to the root
    const outDir = args.outDir ? path.resolve(args.outDir) : path.resolve(root, loaded.outDir);
    const config = { ...loaded, outDir };

    if (args.command === 'build') {
      await build(config, root, outDir, args);
    } else {
      await daffDocsCreateCompiler(config, { force: args.force }).watch({
        onBuild: daffDocsLogBuild,
        onError: (error) => console.error(message(error)),
      });
    }
  } catch (error) {
    console.error(message(error));
    process.exit(1);
  }
};

main();
