import { DaffDocsAngularComponentNavList } from '@daffodil/docs-compiler/angular-components/contract';

import { daffioDocsComponentCards } from './component-cards';

describe('daffioDocsComponentCards', () => {
  it('should list the components of the folder', () => {
    const index: DaffDocsAngularComponentNavList = {
      id: 'design',
      title: 'Design',
      path: '/docs/design',
      children: [
        {
          id: 'components',
          title: 'Components',
          path: '/docs/design/components',
          children: [
            { id: 'button', title: 'Button', path: '/docs/design/components/button', description: 'A button.', children: []},
            { id: 'card', title: 'Card', path: '/docs/design/components/card', description: 'A card.', children: []},
          ],
        },
        {
          id: 'behaviors',
          title: 'Behaviors',
          path: '/docs/design/behaviors',
          children: [
            { id: 'colorable', title: 'Colorable', path: '/docs/design/behaviors/colorable', children: []},
          ],
        },
      ],
    };

    expect(daffioDocsComponentCards(index, 'components')).toEqual([
      { id: 'button', title: 'Button', path: '/docs/design/components/button', description: 'A button.', children: []},
      { id: 'card', title: 'Card', path: '/docs/design/components/card', description: 'A card.', children: []},
    ]);
  });

  it('should list the children of a sub-folder in its place', () => {
    const index: DaffDocsAngularComponentNavList = {
      id: 'design',
      title: 'Design',
      path: '/docs/design',
      children: [
        {
          id: 'components',
          title: 'Components',
          path: '/docs/design/components',
          children: [
            {
              id: 'form',
              title: 'Form',
              path: '/docs/design/components/form',
              children: [
                { id: 'input', title: 'Input', path: '/docs/design/components/form/input', children: []},
                { id: 'select', title: 'Select', path: '/docs/design/components/form/select', children: []},
              ],
            },
            { id: 'button', title: 'Button', path: '/docs/design/components/button', children: []},
          ],
        },
      ],
    };

    expect(daffioDocsComponentCards(index, 'components')).toEqual([
      { id: 'input', title: 'Input', path: '/docs/design/components/form/input', children: []},
      { id: 'select', title: 'Select', path: '/docs/design/components/form/select', children: []},
      { id: 'button', title: 'Button', path: '/docs/design/components/button', children: []},
    ]);
  });

  it('should leave out entries without an id', () => {
    const index: DaffDocsAngularComponentNavList = {
      id: 'design',
      title: 'Design',
      path: '/docs/design',
      children: [
        {
          id: 'components',
          title: 'Components',
          path: '/docs/design/components',
          children: [
            { id: '', title: 'Overview', path: '/docs/design/components', children: []},
            { id: 'button', title: 'Button', path: '/docs/design/components/button', children: []},
          ],
        },
      ],
    };

    expect(daffioDocsComponentCards(index, 'components')).toEqual([
      { id: 'button', title: 'Button', path: '/docs/design/components/button', children: []},
    ]);
  });

  it('should list nothing for a folder that is not in the index', () => {
    const index: DaffDocsAngularComponentNavList = {
      id: 'design',
      title: 'Design',
      path: '/docs/design',
      children: [],
    };

    expect(daffioDocsComponentCards(index, 'components')).toEqual([]);
  });
});
