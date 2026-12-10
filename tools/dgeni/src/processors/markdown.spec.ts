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

      expect(doc.contents).toContain('href="/docs/guides/developer-tools/workspace-configuration#application-builder"');
    });

    it('should keep the anchor of an external link once', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[config](https://angular.dev/reference/configs/workspace-config#alternate-build-configurations)' }]);

      expect(doc.contents).toContain('href="https://angular.dev/reference/configs/workspace-config#alternate-build-configurations"');
    });

    it('should keep the anchor of a link to an aliased document', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[drivers](/docs/guides/essentials/drivers.md#builders)' }]);

      expect(doc.contents).toContain('href="/docs/guides/essentials/drivers#builders"');
    });

    it('should keep the anchor of a link to a document without an alias once', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[bar](/docs/guides/essentials/bar.md#baz)' }]);

      expect(doc.contents).toContain('href="/docs/guides/essentials/bar#baz"');
    });

    it('should keep the path of a document that is already absolute', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: '/docs/guides/foo', content: '[bar](#bar)' }]);

      expect(doc.contents).toContain('href="/docs/guides/foo#bar"');
    });

    it('should not rewrite an external link to a file in the repository', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[source](https://github.com/graycoreio/daffodil/blob/develop/libs/design/README.md#usage)' }]);

      expect(doc.contents).toContain('href="https://github.com/graycoreio/daffodil/blob/develop/libs/design/README.md#usage"');
    });

    it('should leave an empty link alone', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[todo]()' }]);

      expect(doc.contents).toContain('href=""');
    });

    it('should leave a bare hash alone', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[top](#)' }]);

      expect(doc.contents).toContain('href="#"');
    });

    it('should leave an anchor alone when parsing without a document path', () => {
      expect(processor.parse('[bar](#bar)')).toContain('href="#bar"');
    });

    it('should not carry the document path over to a later parse', () => {
      processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[bar](#bar)' }]);

      expect(processor.parse('[bar](#bar)')).toContain('href="#bar"');
    });

    it('should resolve a link without an anchor', () => {
      const [doc] = processor.$process([{ docType: 'guide', title: 'Guide', path: 'docs/guides/foo', content: '[bar](/docs/guides/essentials/bar.md)' }]);

      expect(doc.contents).toContain('href="/docs/guides/essentials/bar"');
    });
  });
});
