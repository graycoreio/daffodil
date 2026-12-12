import { Package } from 'dgeni';

import {
  DAFF_DOC_KIND_PATH_SEGMENT_MAP,
  DAFF_DOCS_DESIGN_PATH,
  DAFF_DOCS_PATH,
  DAFF_DOCS_STOREFRONT_PATH,
  DaffDocKind,
} from '@daffodil/docs-utils';

import {
  transformDesignGuideDocFactory,
  transformGuideDoc,
} from './helpers/generateGuideList';
import {
  designGuideFileReaderFactory,
  guideFileReaderFactory,
  INDEX_FILE_READER_PROVIDER,
} from './reader/guide-file.reader';
import { DAFF_DGENI_EXCLUDED_PACKAGES_REGEX } from '../../constants/excluded-packages';
import { AbsolutifyPathsProcessor } from '../../processors/absolutify-paths';
import {
  ADD_API_SYMBOLS_TO_PACKAGES_PROCESSOR_PROVIDER,
  AddApiSymbolsToPackagesProcessor,
} from '../../processors/add-api-symbols-to-package';
import { AddKindProcessor } from '../../processors/add-kind';
import { BreadcrumbProcessor } from '../../processors/breadcrumb';
import { CollectRoutablePathsProcessor } from '../../processors/collect-routable-paths';
import { ConvertToJsonProcessor } from '../../processors/convertToJson';
import { FILTER_NAV_INDEX_PROCESSOR_PROVIDER } from '../../processors/filter-nav-index';
import {
  GENERATE_NAV_LIST_PROCESSOR_PROVIDER,
  GenerateNavListProcessor,
} from '../../processors/generateNavList';
import {
  INDEXABLE_PROCESSOR_PROVIDER,
  IndexableProcessor,
} from '../../processors/indexable';
import {
  LONG_DESCRIPTION_PROCESSOR_PROVIDER,
  LongDescriptionProcessor,
} from '../../processors/long-description';
import { MarkdownCodeProcessor } from '../../processors/markdown';
import { IdSanitizer } from '../../services/id-sanitizer';
import { outputPathsConfigurator } from '../../utils/configurator/output';
import { pathsConfigurator } from '../../utils/configurator/path';
import { generateNavigationTrieFromDocuments } from '../../utils/navigation-trie';
import { sortTrie } from '../../utils/trie-sort';
import {
  DESIGN_PATH,
  DOCS_SOURCE_PATH,
  PROJECT_ROOT,
  STOREFRONT_PATH,
} from '../config';
import { daffodilBasePackage } from '../daffodil-base-package';
import {
  ADD_PACKAGE_TO_GUIDE_PROCESSOR_PROVIDER,
  AddPackageToGuideProcessor,
} from './processors/add-package-to-guide';
import { DRIVER_SUPPORT_PROCESSOR_PROVIDER } from './processors/driver-support';

const docTypes = ['guide', 'package-guide'];

const base = new Package('daffodil-guides-base', [daffodilBasePackage])
  .processor(...FILTER_NAV_INDEX_PROCESSOR_PROVIDER)
  .processor(...INDEXABLE_PROCESSOR_PROVIDER)
  .factory('guideFileReader', guideFileReaderFactory)
  .factory(...INDEX_FILE_READER_PROVIDER)
  .config((
    markdown: MarkdownCodeProcessor,
    addKind: AddKindProcessor,
    breadcrumb: BreadcrumbProcessor,
    collectRoutablePaths: CollectRoutablePathsProcessor,
  ) => {
    collectRoutablePaths.docTypes.push(...docTypes);
    addKind.docTypes.push(...docTypes);
    markdown.docTypes.push(...docTypes);
    breadcrumb.docTypes.push(...docTypes);
  })
  .config((readFilesProcessor, guideFileReader, indexFileReader) => {
    readFilesProcessor.$enabled = true;
    readFilesProcessor.fileReaders.push(guideFileReader, indexFileReader);
  })
  .config((indexable: IndexableProcessor) => {
    indexable.docTypes.push('guide', 'package-guide');
  })
  .config((computeIdsProcessor, idSanitizer: IdSanitizer) => {
    computeIdsProcessor.idTemplates.push({
      docTypes: ['guide'],
      getId: (doc) => idSanitizer.sanitize(doc.fileInfo.relativePath),
      getAliases: (doc) => [doc.id, doc.fileInfo.filePath.replace(PROJECT_ROOT, '')],
    });
    idSanitizer.segmentsToRemove = [
      'src/',
      'docs/',
      'guides/',
      '/README',
      /\.\w*$/,
    ];
  })
  .config((generateNavList: GenerateNavListProcessor) => {
    generateNavList.transform = (docs) => sortTrie(
      generateNavigationTrieFromDocuments(
        docs
          .filter((doc) => doc.docType !== 'index')
          .map(transformGuideDoc),
        { id: '', title: '', path: '' },
      ),
      docs.reduce((acc, doc) => {
        if (doc.docType === 'index') {
          acc[doc.id] = doc.content;
        }
        return acc;
      }, {}),
    );
  })
  .config((convertToJson: ConvertToJsonProcessor) => {
    convertToJson.extraFields.push('api');
  });

// global
export const packageDocsPackage = outputPathsConfigurator({
  kind: DaffDocKind.PACKAGE,
  outputPath: DAFF_DOCS_PATH,
  docTypes,
})(new Package('daffodil-package-docs', [base]))
  .config((readFilesProcessor) => {
    readFilesProcessor.basePath = PROJECT_ROOT;
    readFilesProcessor.sourceFiles = [
      'libs',
      'tools',
    ].map((basePath) => ({
      basePath,
      include: [
        // TODO: remove extra path prefix when dgeni is fixed
        `${basePath}/${DAFF_DGENI_EXCLUDED_PACKAGES_REGEX}*/**/README.md`,
        `${basePath}/${DAFF_DGENI_EXCLUDED_PACKAGES_REGEX}/guides/**/*.md`,
        `${basePath}/${DAFF_DGENI_EXCLUDED_PACKAGES_REGEX}/guides/**/index.json`,
      ],
    }));
  })
  .processor(...ADD_PACKAGE_TO_GUIDE_PROCESSOR_PROVIDER)
  .config((
    addPackageToGuide: AddPackageToGuideProcessor,
  ) => {
    addPackageToGuide.docTypes.push(...docTypes);
  });

export const guideDocsPackage = pathsConfigurator({
  kind: DaffDocKind.GUIDE,
  outputPath: DAFF_DOCS_PATH,
  inputPathBase: DOCS_SOURCE_PATH,
  docTypes,
})(new Package('daffodil-guide', [base]))
  .processor(...DRIVER_SUPPORT_PROCESSOR_PROVIDER);

export const explanationDocsPackage = pathsConfigurator({
  kind: DaffDocKind.EXPLANATION,
  outputPath: DAFF_DOCS_PATH,
  inputPathBase: DOCS_SOURCE_PATH,
  docTypes,
})(new Package('daffodil-explanation', [base]))
  // daffio has no pages for explanations, so they must not be listed as routes to prerender
  .config((collectRoutablePaths: CollectRoutablePathsProcessor) => {
    collectRoutablePaths.$enabled = false;
  });
//

// design
const design = new Package('design-base', [base])
  .config((idSanitizer: IdSanitizer) => {
    idSanitizer.segmentsToRemove.push(
      'atoms/',
      'molecules/',
    );
  })
  .factory('guideFileReader', designGuideFileReaderFactory);

export const designDocsPackage = new Package('design-docs', [design])
  .processor(...GENERATE_NAV_LIST_PROCESSOR_PROVIDER)
  .processor(...ADD_API_SYMBOLS_TO_PACKAGES_PROCESSOR_PROVIDER)
  .processor(...LONG_DESCRIPTION_PROCESSOR_PROVIDER)
  .config((generateNavList: GenerateNavListProcessor) => {
    generateNavList.outputFolder = `${DAFF_DOCS_PATH}/${DAFF_DOCS_DESIGN_PATH}`;
  })
  .config((computePathsProcessor) => {
    computePathsProcessor.pathTemplates.push({
      docTypes,
      getPath: (doc) => {
        doc.moduleFolder = `${DAFF_DOCS_PATH}/${DAFF_DOCS_DESIGN_PATH}/${doc.id}`;
        return doc.moduleFolder;
      },
      outputPathTemplate: '${moduleFolder}.json',
    }, {
      docTypes: ['searchIndex'],
      getPath: (doc) => {
        doc.moduleFolder = `${DAFF_DOCS_PATH}/search-index/${DAFF_DOCS_DESIGN_PATH}/${doc.id}`;
        return doc.moduleFolder;
      },
      outputPathTemplate: '${moduleFolder}.json',
    });
  })
  .config((computeIdsProcessor, idSanitizer: IdSanitizer) => {
    computeIdsProcessor.idTemplates.push({
      docTypes: ['package-guide'],
      getId: (doc) => `components/${idSanitizer.sanitize(doc.fileInfo.relativePath)}`.replace('components/core', 'behaviors'),
      getAliases: (doc) => [doc.id],
    });
  })
  .config((addApiSymbolsToPackages: AddApiSymbolsToPackagesProcessor, longDescription: LongDescriptionProcessor) => {
    longDescription.docTypes.push('package-guide');
    addApiSymbolsToPackages.docTypes.push('package-guide');
    addApiSymbolsToPackages.lookup = (doc) => `design/${doc.id.replace('components/', '').replace('behaviors', 'core')}`;
  })
  .config((readFilesProcessor) => {
    readFilesProcessor.basePath = DESIGN_PATH;
    readFilesProcessor.sourceFiles = [
      { include: ['**/*.md', '**/index.json']},
    ];
  })
  .config((convertToJson: ConvertToJsonProcessor) => {
    convertToJson.extraFields.push('longDescription', 'symbols');
  })
  .config((absolutifyPaths: AbsolutifyPathsProcessor) => {
    absolutifyPaths.docTypes = docTypes;
  })
  .config((generateNavList: GenerateNavListProcessor) => {
    generateNavList.transform = (docs) => sortTrie(
      generateNavigationTrieFromDocuments([
        {
          id: 'components',
          title: 'Components',
          path: `/${DAFF_DOCS_PATH}/${DAFF_DOCS_DESIGN_PATH}/${DAFF_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.COMPONENT]}`,
          description: '',
        },
        {
          id: 'behaviors',
          title: 'Behaviors',
          path: `/${DAFF_DOCS_PATH}/${DAFF_DOCS_DESIGN_PATH}/behaviors`,
          description: '',
        },
        ...docs
          .filter((doc) => doc.docType !== 'index')
          .map(transformDesignGuideDocFactory(DAFF_DOCS_DESIGN_PATH)),
      ], {
        id: '',
        title: '',
        path: '',
      }),
      docs.reduce((acc, doc) => {
        if (doc.docType === 'index') {
          acc[doc.id] = doc.content;
        }
        return acc;
      }, {}),
    );
  });

export const designExplanationsPackage = pathsConfigurator({
  kind: DaffDocKind.EXPLANATION,
  outputPath: `${DAFF_DOCS_PATH}/${DAFF_DOCS_DESIGN_PATH}`,
  inputPathBase: DESIGN_PATH,
  docTypes,
})(new Package('design-explanations', [design]));
//

// storefront
const storefront = new Package('storefront-base', [base])
  .factory('guideFileReader', designGuideFileReaderFactory);

export const storefrontDocsPackage = new Package('storefront-docs', [storefront])
  .processor(...GENERATE_NAV_LIST_PROCESSOR_PROVIDER)
  .processor(...ADD_API_SYMBOLS_TO_PACKAGES_PROCESSOR_PROVIDER)
  .processor(...LONG_DESCRIPTION_PROCESSOR_PROVIDER)
  .config((generateNavList: GenerateNavListProcessor) => {
    generateNavList.outputFolder = `${DAFF_DOCS_PATH}/${DAFF_DOCS_STOREFRONT_PATH}`;
  })
  .config((computePathsProcessor) => {
    computePathsProcessor.pathTemplates.push({
      docTypes,
      getPath: (doc) => {
        doc.moduleFolder = `${DAFF_DOCS_PATH}/${DAFF_DOCS_STOREFRONT_PATH}/${doc.id}`;
        return doc.moduleFolder;
      },
      outputPathTemplate: '${moduleFolder}.json',
    }, {
      docTypes: ['searchIndex'],
      getPath: (doc) => {
        doc.moduleFolder = `${DAFF_DOCS_PATH}/search-index/${DAFF_DOCS_STOREFRONT_PATH}/${doc.id}`;
        return doc.moduleFolder;
      },
      outputPathTemplate: '${moduleFolder}.json',
    });
  })
  .config((computeIdsProcessor, idSanitizer: IdSanitizer) => {
    computeIdsProcessor.idTemplates.push({
      docTypes: ['package-guide'],
      getId: (doc) => `components/${idSanitizer.sanitize(doc.fileInfo.relativePath)}`.replace('components/core', 'behaviors'),
      getAliases: (doc) => [doc.id],
    });
  })
  .config((addApiSymbolsToPackages: AddApiSymbolsToPackagesProcessor, longDescription: LongDescriptionProcessor) => {
    longDescription.docTypes.push('package-guide');
    addApiSymbolsToPackages.docTypes.push('package-guide');
    addApiSymbolsToPackages.lookup = (doc) => `storefront/${doc.id.replace('components/', '')}`;
  })
  .config((readFilesProcessor) => {
    readFilesProcessor.basePath = STOREFRONT_PATH;
    readFilesProcessor.sourceFiles = [
      { include: ['**/*.md', '**/index.json']},
    ];
  })
  .config((convertToJson: ConvertToJsonProcessor) => {
    convertToJson.extraFields.push('longDescription', 'symbols');
  })
  .config((absolutifyPaths: AbsolutifyPathsProcessor) => {
    absolutifyPaths.docTypes = docTypes;
  })
  .config((generateNavList: GenerateNavListProcessor) => {
    generateNavList.transform = (docs) => sortTrie(
      generateNavigationTrieFromDocuments([
        {
          id: 'components',
          title: 'Components',
          path: `/${DAFF_DOCS_PATH}/${DAFF_DOCS_STOREFRONT_PATH}/${DAFF_DOC_KIND_PATH_SEGMENT_MAP[DaffDocKind.COMPONENT]}`,
          description: '',
        },
        ...docs
          .filter((doc) => doc.docType !== 'index')
          .map(transformDesignGuideDocFactory(DAFF_DOCS_STOREFRONT_PATH)),
      ], {
        id: '',
        title: '',
        path: '',
      }),
      docs.reduce((acc, doc) => {
        if (doc.docType === 'index') {
          acc[doc.id] = doc.content;
        }
        return acc;
      }, {}),
    );
  });

export const storefrontExplanationsPackage = pathsConfigurator({
  kind: DaffDocKind.EXPLANATION,
  outputPath: `${DAFF_DOCS_PATH}/${DAFF_DOCS_STOREFRONT_PATH}`,
  inputPathBase: STOREFRONT_PATH,
  docTypes,
})(new Package('storefront-explanations', [storefront]));
//
