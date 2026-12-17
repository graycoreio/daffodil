import {
  describe,
  expect,
  it,
} from 'vitest';

import {
  componentNavItem,
  guideNavItem,
  staticNavRoot,
} from './nav-items';

describe('guideNavItem', () => {
  it('should list a package README with its heading', () => {
    expect(guideNavItem({
      collection: 'packages',
      type: 'article',
      id: 'cart',
      title: '@daffodil/cart',
      path: '/docs/packages/cart',
    })).toEqual({ id: 'cart', title: '@daffodil/cart', path: '/docs/packages/cart' });
  });
});

describe('componentNavItem', () => {
  it('should describe a component with its long description', () => {
    const item = componentNavItem({
      collection: 'design',
      type: 'article',
      id: 'components/button',
      title: 'Button',
      path: '/docs/design/components/button',
      longDescription: 'Buttons.',
    });

    expect(JSON.stringify(item)).toEqual('{"id":"components/button","title":"Button","path":"/docs/design/components/button","description":"Buttons."}');
  });
});

describe('staticNavRoot', () => {
  it('should be a folder in the section with an empty description', () => {
    expect(staticNavRoot('behaviors', 'Behaviors', '/docs/design')).toEqual({
      id: 'behaviors',
      title: 'Behaviors',
      path: '/docs/design/behaviors',
      description: '',
    });
  });
});
