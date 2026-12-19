import type {
  ApiDoc,
  ApiPipelineConfig,
  ComponentPage,
} from './config';
import { hoistPrivateParents } from './hoist';
import {
  AliasMap,
  type ApiLinkState,
  linkInlineTag,
} from './links';
import {
  convertToJson,
  collectRoutablePaths,
  renderContent,
  type ApiOutputFile,
} from './output';
import {
  computeIds,
  computePaths,
  filterOutPrivateProperties,
  packages,
  type PackageJsonReader,
} from './paths';
import {
  constFunctions,
  filterContainedDocs,
  removeDuplicates,
} from './read';
import {
  addImportExamples,
  addPackageExports,
  createApiMarkdownRenderer,
  createNavList,
  makeTypesHtmlCompatible,
  processInlineTags,
  renderMarkdown,
} from './render';
import { addRoles } from './role';
import {
  createApiSerializers,
  navListSerialize,
  createPackageSerializer,
} from './serializers';
import { addSourceBlocks } from './source-block';
import {
  addBreadcrumbs,
  addExamples,
  addPackage,
  addSubpackageExports,
  collectLinkableSymbols,
} from './structure';
import {
  extractTags,
  parseTags,
} from './tags';
import { createInlineTagReplacer } from '../jsdoc/inline-tags';
import { daffDocsTypeScriptApiRoles } from '../roles/public_api';
import type {
  TsDoc,
  TsReaderHost,
} from '../ts/model';
import {
  linkInheritedDocs,
  readTsModules,
} from '../ts/read-modules';
import type { TS } from '../ts/typescript';

export interface ApiPipelineInput {
  config: ApiPipelineConfig;
  program: TS.Program;
  host: TsReaderHost;
  /**
   * The entry points of the program, relative to the config's base path.
   */
  fileNames: ReadonlyArray<string>;
  links: ApiLinkState;
  readPackageJson: PackageJsonReader;
  /**
   * Returns the component page that shows the docs of a source file, for a pipeline whose docs are not pages.
   */
  componentPage: (file: string) => ComponentPage | undefined;
  projectRoot: string;
}

/**
 * One set of API docs, processed in steps.
 *
 * The pipelines share what they collect in `links`.
 * The symbols that a pipeline's docs link to depend on which pipelines collected theirs before each step.
 */
export interface ApiPipeline {
  /**
   * Reads the docs and computes their ids and paths.
   */
  read: () => void;
  /**
   * Collects the symbols, packages and pages of the docs.
   */
  collect: () => void;
  /**
   * Renders the docs and returns the files to write.
   */
  finish: () => Array<ApiOutputFile>;
}

export const createApiPipeline = (input: ApiPipelineInput): ApiPipeline => {
  const { config, host, links } = input;
  const aliasMap = new AliasMap();
  const replaceInlineTags = createInlineTagReplacer([linkInlineTag(aliasMap, links)]);
  const render = createApiMarkdownRenderer(aliasMap, links);
  let docs: Array<ApiDoc> = [];

  return {
    read: () => {
      const read = readTsModules(host, input.program, {
        fileNames: input.fileNames,
        basePath: config.basePath,
        hidePrivateMembers: true,
      });
      docs = constFunctions(host, read.docs);
      linkInheritedDocs(host, <Array<TsDoc>>docs, read.exportSymbolsToDocs);
      hoistPrivateParents(docs, aliasMap, links);
      if (config.removeDuplicates) {
        docs = removeDuplicates(docs);
      }
      parseTags(docs);
      extractTags(docs);
      docs = filterContainedDocs(docs);
      packages(docs, config, input.readPackageJson, createPackageSerializer(input.projectRoot));
      computeIds(docs, aliasMap);
      computePaths(docs, config);
      docs = filterOutPrivateProperties(docs);
      addSubpackageExports(docs);
      addBreadcrumbs(docs, config);
    },
    collect: () => {
      collectLinkableSymbols(docs, config, links, input.componentPage);
    },
    finish: () => {
      addExamples(docs);
      addPackage(docs);
      addRoles(docs, [...config.roles ?? [], ...daffDocsTypeScriptApiRoles], {
        serializers: createApiSerializers((markdown) => render(markdown), links, input.projectRoot),
        links,
        processInlineTags: (contained) => processInlineTags(contained, replaceInlineTags),
      });
      addSourceBlocks(docs);
      renderMarkdown(docs, render);
      makeTypesHtmlCompatible(docs);
      addPackageExports(docs);
      addImportExamples(docs);
      processInlineTags(docs, replaceInlineTags);
      // the docs of a pipeline whose docs are not pages have no nav list and no routes
      if (config.pages) {
        docs.push(createNavList(docs, config.apiPath.slice(1), navListSerialize));
      }
      renderContent(docs, replaceInlineTags);
      const files = convertToJson(docs, config, input.projectRoot);
      if (config.pages) {
        collectRoutablePaths(docs, links);
      }
      return files;
    },
  };
};
