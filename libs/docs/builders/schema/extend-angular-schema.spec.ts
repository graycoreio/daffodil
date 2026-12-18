import {
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsExtendAngularSchema } from './extend-angular-schema.ts';

describe('daffDocsExtendAngularSchema', () => {
  it('should add the docs options to the options of the Angular schema and keep the rest of it', () => {
    const schema = daffDocsExtendAngularSchema(
      {
        $schema: 'http://json-schema.org/draft-07/schema',
        title: 'Angular',
        description: 'The Angular builder.',
        type: 'object',
        properties: { tsConfig: { type: 'string' }},
        required: ['tsConfig'],
        additionalProperties: false,
        definitions: { assetPattern: { type: 'string' }},
      },
      {
        title: 'Docs',
        description: 'The docs builder.',
        properties: { docsConfig: { type: 'string' }},
      },
    );

    expect(schema).toEqual({
      $schema: 'http://json-schema.org/draft-07/schema',
      title: 'Docs',
      description: 'The docs builder.',
      type: 'object',
      properties: { docsConfig: { type: 'string' }, tsConfig: { type: 'string' }},
      required: ['tsConfig'],
      additionalProperties: false,
      definitions: { assetPattern: { type: 'string' }},
    });
  });

  it('should throw when the Angular schema already has an option of the same name', () => {
    expect(() => daffDocsExtendAngularSchema(
      { properties: { docsConfig: { type: 'number' }}},
      { title: 'Docs', description: 'The docs builder.', properties: { docsConfig: { type: 'string' }}},
    )).toThrowError('The Angular builder already has the options docsConfig.');
  });
});
