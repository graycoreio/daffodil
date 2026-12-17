declare module 'markdown-toc' {
  interface TocEntry {
    content: string;
    slug: string;
    lvl: number;
    i: number;
    seen: number;
  }

  interface Toc {
    (markdown: string): { json: Array<TocEntry> };
    slugify: (text: string, options?: { num: number }) => string;
  }

  const toc: Toc;
  export = toc;
}
