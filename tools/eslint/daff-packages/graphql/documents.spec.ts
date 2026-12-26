import { join } from 'node:path';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { createDocumentReader } from './documents';

describe('graphql | createDocumentReader', () => {
  const packages = (workspace: string): string => join(import.meta.dirname, '..', 'test', 'fixtures', 'graphql-key-fields', workspace, 'packages');

  it('reads a template with the fragments of the documents that it interpolates', () => {
    const read = createDocumentReader(packages('selected'), '@daffodil');
    const [document] = read(join(packages('selected'), 'product/driver/magento/2.4.7/src/get-product.ts'));

    expect(document.unreadable).toBeUndefined();
    expect(document.definitions.map((definition) => definition.kind)).toEqual(['OperationDefinition']);
    expect([...document.fragments.keys()]).toEqual(['product', 'image']);
  });

  it('gives the position in the file of an offset in the document', () => {
    const read = createDocumentReader(packages('missing'), '@daffodil');
    const [document] = read(join(packages('missing'), 'product/driver/magento/2.4.7/src/get-product.ts'));
    const [query] = document.definitions;

    expect(document.position(query.loc.start)).toEqual({ line: 4, column: 3 });
  });

  it('says why it cannot read a template that interpolates something else', () => {
    const read = createDocumentReader(packages('unreadable'), '@daffodil');
    const [document] = read(join(packages('unreadable'), 'product/driver/magento/2.4.7/src/product-fragment.ts'));

    expect(document.unreadable).toEqual('${fields} cannot be read without running it');
    expect(document.definitions).toEqual([]);
  });

  it('reads no document from a file that has no template', () => {
    const read = createDocumentReader(packages('selected'), '@daffodil');

    expect(read(join(packages('selected'), 'driver/magento/src/index.ts'))).toEqual([]);
  });
});
