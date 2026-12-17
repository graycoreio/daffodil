import { DaffDocsRenderedContent } from '../rendered-content.type';
import { DaffApiDocBase } from './base.type';
import { DaffDocsApiType } from '../../api/public_api';

export interface DaffDocsApiFunctionParam {
  name: string;
  isOptional: boolean;
  isRestParam: boolean;
  /**
   * The source text of the default value, if there is one.
   */
  defaultValue: string | undefined;
  /**
   * Parameters without a declared or inferred type have none.
   */
  type?: DaffDocsRenderedContent;
  description: DaffDocsRenderedContent;
  /**
   * Only the parameters of functions have an anchor. The parameters of methods have none.
   */
  anchor?: string;
}

export interface DaffDocsApiFunction extends DaffApiDocBase {
  /**
   * The source text of the type parameters, including the angle brackets.
   */
  typeParameters: string;
  parameterDocs: Array<DaffDocsApiFunctionParam>;
  /**
   * The return type of the function, with links to the API pages of the symbols in it.
   * It is not called `type`, since `type` says what shape a page doc has.
   */
  returnType: DaffDocsRenderedContent;
  docType: DaffDocsApiType.FUNCTION;
}
