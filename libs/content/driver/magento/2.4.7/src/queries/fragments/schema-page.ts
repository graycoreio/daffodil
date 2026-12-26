import { gql } from 'apollo-angular';

export const cmsSchemaPageFragment = gql`
  fragment cmsSchemaPage on CmsPage {
    identifier
    title
    # eslint-disable-next-line daff-packages/graphql-known-fields -- graycore/magento2-cms-ai-builder
    content_schema_json
    meta_description
    meta_title
  }
`;
