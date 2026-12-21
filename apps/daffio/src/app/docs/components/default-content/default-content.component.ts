import {
  Component,
  ChangeDetectionStrategy,
  input,
} from '@angular/core';

import { DaffDocsDocRendererComponent } from '@daffodil/docs';
import { DaffPackageGuideDoc } from '@daffodil/docs-compiler/angular-components/contract';
import { DaffArticleDoc } from '@daffodil/docs-compiler/contract';

import { DaffioDocsDynamicContent } from '../../dynamic-content/dynamic-content.type';
import { DaffioDocViewerComponent } from '../doc-viewer/doc-viewer.component';

@Component({
  selector: 'daffio-doc-default-content',
  templateUrl: './default-content.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DaffioDocViewerComponent,
    DaffDocsDocRendererComponent,
  ],
})
export class DaffioDocsDefaultContentComponent implements DaffioDocsDynamicContent<DaffArticleDoc | DaffPackageGuideDoc> {
  doc = input.required<DaffArticleDoc | DaffPackageGuideDoc>();
}
