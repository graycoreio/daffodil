import { MarkdownCodeProcessor } from './markdown';

describe('MarkdownCodeProcessor', () => {
  let processor: MarkdownCodeProcessor;

  beforeEach(() => {
    processor = new MarkdownCodeProcessor({
      getDocs: (link: string) => link === '/docs/guides/essentials/drivers.md'
        ? [{ path: 'docs/guides/essentials/drivers' }]
        : [],
    });
    processor.docTypes = ['guide'];
  });

  describe('links', () => {
    it('should point an anchor on the same page at the document path', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/developer-tools/workspace-configuration', content: '[builder](#application-builder)' }]);

      expect(doc.contents).toContain('href="docs/guides/developer-tools/workspace-configuration#application-builder"');
    });

    it('should keep the anchor of an external link once', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[config](https://angular.dev/reference/configs/workspace-config#alternate-build-configurations)' }]);

      expect(doc.contents).toContain('href="https://angular.dev/reference/configs/workspace-config#alternate-build-configurations"');
    });

    it('should keep the anchor of a link to an aliased document', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[drivers](/docs/guides/essentials/drivers.md#builders)' }]);

      expect(doc.contents).toContain('href="docs/guides/essentials/drivers#builders"');
    });

    it('should keep the anchor of a link to a document without an alias once', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[bar](/docs/guides/essentials/bar.md#baz)' }]);

      expect(doc.contents).toContain('href="/docs/guides/essentials/bar#baz"');
    });

    it('should resolve a link without an anchor', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[bar](/docs/guides/essentials/bar.md)' }]);

      expect(doc.contents).toContain('href="/docs/guides/essentials/bar"');
    });
  });
});
