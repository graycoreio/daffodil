import {
  Component,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DaffTreeAppearance } from '../../interfaces/tree-appearance';
import { DaffTreeData } from '../../interfaces/tree-data';
import { DaffTreeItemDirective } from '../../tree-item/tree-item.directive';
import { DaffTreeComponent } from '../tree.component';

@Component({
  template: `
    <ul daff-tree id="root" [tree]="data()" [grouped]="grouped()" [appearance]="appearance()">
      @if (customGroup()) {
        <ng-template #daffTreeGroupTpl let-node>
          <strong class="custom-group">{{ node.title }}</strong>
        </ng-template>
      }

      <ng-template #daffTreeItemWithChildrenTpl let-node>
          <button daffTreeItem [node]="node">{{ node.title }}</button>
      </ng-template>

      <ng-template #daffTreeItemTpl let-node>
          <a daffTreeItem [node]="node" href="node.url">{{ node.title }}</a>
      </ng-template>
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    DaffTreeComponent,
    DaffTreeItemDirective,
  ],
})
class WrapperComponent {
  data = signal<DaffTreeData<any>>(undefined);
  grouped = signal(false);
  appearance = signal<DaffTreeAppearance>(undefined);
  customGroup = signal(false);
}

describe('@daffodil/design/tree - DaffTreeComponent | grouped', () => {
  let wrapper: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  const visibleText = () => fixture.debugElement.queryAll(By.css('li:not(.hidden)'))
    .map((li) => li.nativeElement.textContent.trim());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WrapperComponent,
      ],
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    wrapper = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should add the grouped class to the tree', () => {
    wrapper.grouped.set(true);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('ul[daff-tree]')).classes['grouped']).toBeTrue();
  });

  it('should render a top-level node that has children as a label instead of an item', () => {
    wrapper.data.set({ title: 'Root', url: '', id: 'root', items: [
      { title: 'Group', url: '', id: 'group', items: [
        { title: 'Child', url: '', id: 'child', items: [], data: {}},
      ], data: {}},
    ], data: {}});
    wrapper.grouped.set(true);
    fixture.detectChanges();

    const label = fixture.debugElement.query(By.css('.daff-tree__group'));
    expect(label.nativeElement.textContent).toEqual('Group');
    expect(label.parent.query(By.directive(DaffTreeItemDirective))).toBeNull();
  });

  it('should render a top-level node without children as an item', () => {
    wrapper.data.set({ title: 'Root', url: '', id: 'root', items: [
      { title: 'Leaf', url: '', id: 'leaf', items: [], data: {}},
    ], data: {}});
    wrapper.grouped.set(true);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.daff-tree__group'))).toBeNull();
    expect(fixture.debugElement.query(By.css('a.daff-tree-item')).nativeElement.textContent).toEqual('Leaf');
  });

  it('should show the children of a group', () => {
    wrapper.data.set({ title: 'Root', url: '', id: 'root', items: [
      { title: 'Group', url: '', id: 'group', items: [
        { title: 'Child', url: '', id: 'child', items: [], data: {}},
      ], data: {}},
    ], data: {}});
    wrapper.grouped.set(true);
    fixture.detectChanges();

    expect(visibleText()).toEqual(['Group', 'Child']);
  });

  it('should keep the top-level nodes closed when the tree is not grouped', () => {
    wrapper.data.set({ title: 'Root', url: '', id: 'root', items: [
      { title: 'Group', url: '', id: 'group', items: [
        { title: 'Child', url: '', id: 'child', items: [], data: {}},
      ], data: {}},
    ], data: {}});
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.daff-tree__group'))).toBeNull();
    expect(visibleText()).toEqual(['Group']);
  });

  it('should keep a parent inside of a group closed until it is clicked', () => {
    wrapper.data.set({ title: 'Root', url: '', id: 'root', items: [
      { title: 'Group', url: '', id: 'group', items: [
        { title: 'Parent', url: '', id: 'parent', items: [
          { title: 'Grandchild', url: '', id: 'grandchild', items: [], data: {}},
        ], data: {}},
      ], data: {}},
    ], data: {}});
    wrapper.grouped.set(true);
    fixture.detectChanges();

    expect(visibleText()).toEqual(['Group', 'Parent']);

    fixture.debugElement.query(By.css('button')).nativeElement.click();
    fixture.detectChanges();

    expect(visibleText()).toEqual(['Group', 'Parent', 'Grandchild']);
  });

  it('should not close a group when escape is pressed on one of its children', () => {
    wrapper.data.set({ title: 'Root', url: '', id: 'root', items: [
      { title: 'Group', url: '', id: 'group', items: [
        { title: 'Child', url: '', id: 'child', items: [], data: {}},
      ], data: {}},
    ], data: {}});
    wrapper.grouped.set(true);
    fixture.detectChanges();

    fixture.debugElement.query(By.css('a.daff-tree-item')).triggerEventHandler('keydown.escape', {});
    fixture.detectChanges();

    expect(visibleText()).toEqual(['Group', 'Child']);
  });

  it('should render the group template in place of the default label', () => {
    wrapper.data.set({ title: 'Root', url: '', id: 'root', items: [
      { title: 'Group', url: '', id: 'group', items: [
        { title: 'Child', url: '', id: 'child', items: [], data: {}},
      ], data: {}},
    ], data: {}});
    wrapper.grouped.set(true);
    wrapper.customGroup.set(true);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.daff-tree__group'))).toBeNull();
    expect(fixture.debugElement.query(By.css('.custom-group')).nativeElement.textContent).toEqual('Group');
  });

  it('should not add the inset class by default', () => {
    expect(fixture.debugElement.query(By.css('ul[daff-tree]')).classes['inset']).toBeFalsy();
  });

  it('should add the inset class when the appearance is inset', () => {
    wrapper.appearance.set('inset');
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('ul[daff-tree]')).classes['inset']).toBeTrue();
  });

  it('should set the level of each node on its list item', () => {
    wrapper.data.set({ title: 'Root', url: '', id: 'root', items: [
      { title: 'Group', url: '', id: 'group', items: [
        { title: 'Parent', url: '', id: 'parent', items: [
          { title: 'Grandchild', url: '', id: 'grandchild', items: [], data: {}},
        ], data: {}},
      ], data: {}},
    ], data: {}});
    fixture.detectChanges();

    const levels = fixture.debugElement.queryAll(By.css('li'))
      .map((li) => li.nativeElement.style.getPropertyValue('--daff-tree-level'));
    expect(levels).toEqual(['1', '2', '3']);
  });
});
