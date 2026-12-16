import {
  daffDocsApiRoleGetSectionLabel,
  daffDocsApiRoleGetTagLabel,
} from './labels';

describe('@daffodil/docs | daffDocsApiRoleGetTagLabel', () => {
  it('should return the label of a built-in role', () => {
    expect(daffDocsApiRoleGetTagLabel('model-factory')).toEqual('Model Factory');
  });

  it('should turn a role of its own into words', () => {
    expect(daffDocsApiRoleGetTagLabel('validator')).toEqual('Validator');
  });

  it('should be empty for a doc without a role', () => {
    expect(daffDocsApiRoleGetTagLabel(undefined)).toEqual('');
  });
});

describe('@daffodil/docs | daffDocsApiRoleGetSectionLabel', () => {
  it('should return the label of a built-in role', () => {
    expect(daffDocsApiRoleGetSectionLabel('class')).toEqual('Classes');
  });

  it('should turn a role of its own into words', () => {
    expect(daffDocsApiRoleGetSectionLabel('route-guard')).toEqual('Route Guards');
  });
});
