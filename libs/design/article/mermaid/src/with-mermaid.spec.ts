import { TestBed } from '@angular/core/testing';

import {
  DAFF_ARTICLE_MERMAID_OPTIONS,
  provideDaffArticle,
} from '@daffodil/design/article';

import { withMermaid } from './with-mermaid';

describe('@daffodil/design/article/mermaid | withMermaid', () => {
  it('should provide Mermaid options that load Mermaid', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideDaffArticle(withMermaid()),
      ],
    });

    const options = TestBed.inject(DAFF_ARTICLE_MERMAID_OPTIONS);
    const mermaid = await options.load();

    expect(options.config).toBeUndefined();
    expect(mermaid.initialize).toEqual(jasmine.any(Function));
    expect(mermaid.render).toEqual(jasmine.any(Function));
  });
});
