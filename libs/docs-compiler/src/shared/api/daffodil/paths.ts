import * as path from 'node:path';

import type {
  ApiDoc,
  ApiPipelineConfig,
} from './config';
import type { AliasMap } from './links';
import { EXPORT_DOC_TYPES } from './read';
import type { ApiFileSerializer } from './serializers';
import { isPublic } from './tags';
import {
  daffDocsGetAssetPath,
  DaffDocsApiType,
} from '../../../contract';
import { daffDocsReadInput } from '../../../inputs/inputs';

/**
 * Reads a `package.json`. Returns `undefined` if there is none.
 */
export interface PackageJsonReader {
  (file: string): { description?: string } | undefined;
  /**
   * The files that were asked for, whether they exist or not.
   */
  files: () => Array<string>;
}

/**
 * Reads `package.json` files once per build, since several pipelines read the same ones.
 */
export const createPackageJsonReader = (): PackageJsonReader => {
  const cache = new Map<string, { description?: string } | undefined>();
  const read = (file: string) => {
    if (!cache.has(file)) {
      try {
        const content = daffDocsReadInput(file);
        cache.set(file, content === undefined ? undefined : JSON.parse(content));
      } catch {
        cache.set(file, undefined);
      }
    }
    return cache.get(file);
  };
  return Object.assign(read, { files: () => Array.from(cache.keys()) });
};

/**
 * Turns module docs into package docs.
 */
export const packages = (docs: ReadonlyArray<ApiDoc>, config: ApiPipelineConfig, readPackageJson: PackageJsonReader, serializer: ApiFileSerializer): void => {
  docs.forEach((doc) => {
    if (doc.docType === 'module') {
      doc.id = doc.id
        .replace('src/', '')
        .replace('/src', '')
        .replace(new RegExp(`^.*${path.posix.basename(config.libsPath)}/`), '');
      doc.docType = DaffDocsApiType.PACKAGE;
      // Dgeni quirk: the package.json is looked up in libs for every pipeline,
      // so design and storefront packages whose ids are relative to their own folder have no description
      const packageJson = readPackageJson(path.posix.join(config.libsPath, doc.id, 'package.json'));
      if (packageJson) {
        doc.description = packageJson.description;
      }
      doc.name = config.packageName(doc.id);
      doc.depth = doc.id.split('/').length - 1;
      doc.aliases?.push(doc.id);
      doc.serializer = serializer;
    }
  });
};

/**
 * Adds every doc to the alias map, then removes the base path from the ids.
 * The id, such as `cart/src/DaffCart`, is also the doc's `symbolId`, which its file keeps,
 * since the file's own `id` is the path of its page.
 */
export const computeIds = (docs: ReadonlyArray<ApiDoc>, aliasMap: AliasMap): void => {
  docs.forEach((doc) => aliasMap.addDoc(doc));
  docs.forEach((doc) => {
    doc.id = doc.id.replace(`${doc.fileInfo?.basePath || doc.basePath}/`, '');
    doc.symbolId = doc.id;
  });
};

/**
 * Computes the URL path and the output path of each doc.
 * The output path is the file that `daffDocsGetAssetPath` maps the URL path to.
 * The docs of a pipeline whose docs are not pages have no file, and so no output path.
 */
export const computePaths = (docs: ReadonlyArray<ApiDoc>, config: ApiPipelineConfig): void => {
  const apiFolder = config.apiPath;
  docs.forEach((doc) => {
    if (doc.docType === DaffDocsApiType.PACKAGE) {
      if (!doc.path) {
        doc.moduleFolder = `${apiFolder}/${doc.id.replace(config.libsPath, '')}`;
        doc.path = doc.moduleFolder;
      }
      if (!doc.outputPath && config.pages) {
        doc.outputPath = daffDocsGetAssetPath(doc.path);
      }
    } else if (EXPORT_DOC_TYPES.includes(doc.docType)) {
      // lodash templates print a missing value as an empty string
      if (!doc.path) {
        doc.path = `${doc.moduleDoc.moduleFolder ?? ''}/${doc.name ?? ''}`;
      }
      if (!doc.outputPath && config.pages) {
        doc.outputPath = daffDocsGetAssetPath(doc.path);
      }
    }
  });
};

/**
 * Drops the docs and members that are tagged `@docs-private`.
 */
export const filterOutPrivateProperties = (docs: ReadonlyArray<ApiDoc>): Array<ApiDoc> =>
  docs
    .filter(isPublic)
    .map((doc) => {
      if (doc.members) {
        doc.members = doc.members.filter(isPublic);
      }
      return doc;
    });
