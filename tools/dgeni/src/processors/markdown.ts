import { Document } from 'dgeni';
import hljs from 'highlight.js';
import bash from 'highlight.js/lib/languages/bash';
import graphql from 'highlight.js/lib/languages/graphql';
import scss from 'highlight.js/lib/languages/scss';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import { slugify } from 'markdown-toc';
import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';

import {
  DaffDocExample,
  daffDocsGetLinkUrl,
} from '@daffodil/docs-utils';

import { FilterableProcessor } from '../utils/filterable-processor.type';
import { linkSymbols } from '../utils/link-symbols';

hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('scss', scss);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('graphql', graphql);
hljs.registerLanguage('gql', graphql);

export const MARKDOWN_CODE_PROCESSOR_NAME = 'markdown';

export class MarkdownCodeProcessor implements FilterableProcessor {
  /**
   * Stores a list of headings for the current document.
   * Needed so that `slugify` can generate unique slugs.
   */
  private headingList: Array<string> = [];
  /**
   * The path of the document being parsed, used to resolve anchors on the same page.
   */
  private docPath: string | undefined;
  private marked = new Marked(
    markedHighlight({
      highlight: (code, lang, info) => {
        const language = hljs.getLanguage(lang) ? lang : 'plaintext';
        return lang === 'ts' || lang === 'typescript'
          ? linkSymbols(hljs.highlight(code, { language }).value)
          : hljs.highlight(code, { language }).value;
      },
    }),
    {
      walkTokens: (token) => {
        switch (token.type) {
          case 'link':
            token.href = this.resolveHref(token.href);
            break;

          default:
            break;
        }
      },
      renderer: {
        heading: (text: string, level: number, raw: string) => {
          const count = this.headingList.filter((heading) => heading === raw).length;
          this.headingList.push(raw);
          return `<h${level} id="${slugify(raw, count > 0 ? { num: count } : undefined)}">${text}</h${level}>`;
        },
        codespan: (text: string): string | false =>
          `<code>${linkSymbols(text)}</code>`,
      },
    },
  );

  name = MARKDOWN_CODE_PROCESSOR_NAME;
  $runAfter = ['paths-computed'];
  $runBefore = ['rendering-docs'];
  docTypes = [];
  contentKey = 'contents';

  constructor(
    private aliasMap,
  ) {}

  $process(docs: Document[]) {
    const processed = docs.map((doc) => {
      if (this.docTypes.includes(doc.docType)) {
        this.docPath = doc.path;
        doc[this.contentKey] = this.parse(typeof doc.description === 'undefined' ? doc.content : doc.description);
        if (doc.examples) {
          doc.examples = (<Array<DaffDocExample>>doc.examples).map((example) => ({
            ...example,
            body: this.parse(example.body),
          }));
        }
        if (doc.longDescription) {
          doc.longDescription = this.parse(doc.longDescription).replaceAll(/(^<p>)|(<\/p>(\n)*$)/gm, '');
        }
        doc.slug = slugify(doc.name || doc.title);
        if (doc.sourceApiBlock) {
          doc.sourceApiBlock = this.parse(`\`\`\`ts\n${doc.sourceApiBlock}\n\`\`\``);
        }
      };
      return doc;
    });
    this.docPath = undefined;
    return processed;
  }

  /**
   * Resolves a link to the URL of the document it references, keeping its anchor.
   * An anchor on the same page is resolved against the current document's path,
   * since the app's base href would otherwise point it at the root.
   */
  private resolveHref(href: string): string {
    const hashIndex = href.indexOf('#');
    const link = hashIndex < 0 ? href : href.slice(0, hashIndex);
    const anchor = hashIndex < 0 ? '' : href.slice(hashIndex);
    if (!link) {
      return this.docPath ? `${this.docPath}${anchor}` : href;
    }
    const alias = this.aliasMap.getDocs(link)[0];
    return `${alias?.path || daffDocsGetLinkUrl(link)}${anchor}`;
  }

  parse(text: string): string {
    this.headingList = [];
    return <string>this.marked.parse(text);
  }
};

export const MARKDOWN_CODE_PROCESSOR_PROVIDER = <const>[
  MARKDOWN_CODE_PROCESSOR_NAME,
  (aliasMap) => new MarkdownCodeProcessor(aliasMap),
];
