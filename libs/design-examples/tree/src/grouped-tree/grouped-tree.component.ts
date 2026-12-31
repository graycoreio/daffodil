import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

import {
  DaffTreeData,
  DAFF_TREE_COMPONENTS,
} from '@daffodil/design/tree';

@Component({
  selector: 'grouped-tree-example',
  templateUrl: './grouped-tree.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_TREE_COMPONENTS,
  ],
})
export class GroupedTreeExampleComponent {
  tree: DaffTreeData<unknown> = {
    title: 'Shop',
    items: [
      { title: 'New arrivals', url: '#', id: '', items: [], data: {}},
      {
        title: 'Men',
        items: [
          {
            title: 'Clothing',
            items: [
              { title: 'Shirts', url: '#', id: '', items: [], data: {}},
              { title: 'Pants', url: '#', id: '', items: [], data: {}},
              { title: 'Outerwear', url: '#', id: '', items: [], data: {}},
            ],
            url: '#',
            id: '',
            data: {},
          },
          { title: 'Shoes', url: '#', id: '', items: [], data: {}},
          { title: 'Accessories', url: '#', id: '', items: [], data: {}},
        ],
        url: '#',
        id: '',
        data: {},
      },
      {
        title: 'Women',
        items: [
          {
            title: 'Clothing',
            items: [
              { title: 'Dresses', url: '#', id: '', items: [], data: {}},
              { title: 'Tops', url: '#', id: '', items: [], data: {}},
              { title: 'Skirts', url: '#', id: '', items: [], data: {}},
            ],
            url: '#',
            id: '',
            data: {},
          },
          { title: 'Shoes', url: '#', id: '', items: [], data: {}},
          { title: 'Bags', url: '#', id: '', items: [], data: {}},
        ],
        url: '#',
        id: '',
        data: {},
      },
    ],
    url: '',
    id: '',
    data: {},
  };
}
