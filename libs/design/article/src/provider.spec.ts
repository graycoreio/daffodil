import { InjectionToken } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  ɵmakeDaffArticleFeature,
  provideDaffArticle,
} from './provider';

describe('@daffodil/design/article | provideDaffArticle', () => {
  it('should provide the providers of each feature', () => {
    const first = new InjectionToken<string>('first');
    const second = new InjectionToken<string>('second');

    TestBed.configureTestingModule({
      providers: [
        provideDaffArticle(
          ɵmakeDaffArticleFeature('first', [{ provide: first, useValue: 'one' }]),
          ɵmakeDaffArticleFeature('second', [{ provide: second, useValue: 'two' }]),
        ),
      ],
    });

    expect(TestBed.inject(first)).toEqual('one');
    expect(TestBed.inject(second)).toEqual('two');
  });
});
