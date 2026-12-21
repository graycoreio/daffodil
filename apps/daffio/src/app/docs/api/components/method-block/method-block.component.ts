import {
  ChangeDetectionStrategy,
  Component,
  HostBinding,
  Input,
  ViewEncapsulation,
  input,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faCode } from '@fortawesome/free-solid-svg-icons';

import { DaffDocsApiTypeMethod } from '@daffodil/docs-compiler/contract';

import { DaffioSafeHtmlPipe } from '../../../../core/html-sanitizer/safe.pipe';
import { DaffioInterceptNavigationDirective } from '../../../../core/router/intercept-navigation.directive';
import { DaffioDocsMemberHeadingNameDirective } from '../../../components/member-heading/member-heading-name/member-heading-name.directive';
import { DaffioDocsMemberHeadingComponent } from '../../../components/member-heading/member-heading.component';

@Component({
  selector: 'daffio-docs-api-method-block',
  templateUrl: './method-block.component.html',
  styleUrl: './method-block.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  imports: [
    DaffioSafeHtmlPipe,
    DaffioDocsMemberHeadingComponent,
    DaffioDocsMemberHeadingNameDirective,
    FaIconComponent,
    DaffioInterceptNavigationDirective,
  ],
})
export class DaffioDocsApiMethodBlockComponent {
  readonly faCode = faCode;

  readonly method = input.required<DaffDocsApiTypeMethod>();
  @Input() child = false;

  @HostBinding('id')
  get id(): string {
    return this.method().anchor;
  }
}
