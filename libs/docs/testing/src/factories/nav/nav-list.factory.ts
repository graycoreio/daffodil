import { Injectable } from '@angular/core';
import { faker } from '@faker-js/faker/locale/en_US';

import { DaffDocsAngularComponentNavList } from '@daffodil/docs-compiler/angular-components/contract';
import {
  DaffDocsNavList,
  DaffDocsApiNavList,
} from '@daffodil/docs-compiler/contract';

import { DaffAngularComponentNavDocFactory } from './angular-component-nav-doc.factory';
import { DaffApiNavDocFactory } from './api-nav-doc.factory';
import { DaffApiNavPackageDocFactory } from './api-nav-package-doc.factory';
import { DaffNavDocFactory } from './nav-doc.factory';

/**
 * A factory for creating a {@link DaffDocsNavList}.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffDocsNavListFactory {
  constructor(
    private navDocFactory: DaffNavDocFactory,
  ) {}

  create(partial: Partial<DaffDocsNavList> = {}): DaffDocsNavList {
    const baseDoc = this.navDocFactory.create();
    return {
      ...baseDoc,
      children: this._createChildren(faker.number.int({ min: 0, max: 4 })),
      ...partial,
    };
  }

  createMany(qty = 1, partial: Partial<DaffDocsNavList> = {}): DaffDocsNavList[] {
    return Array.from({ length: qty }, () => this.create(partial));
  }

  private _createChildren(depth: number): DaffDocsNavList[] {
    if (depth <= 0) {
      return [];
    }

    const childCount = faker.number.int({ min: 1, max: 3 });
    return Array.from({ length: childCount }, () => {
      const child = this.navDocFactory.create();
      return {
        ...child,
        children: this._createChildren(depth - 1),
      };
    });
  }
}

/**
 * A factory for creating a {@link DaffDocsAngularComponentNavList}.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffDocsAngularComponentNavListFactory {
  constructor(
    private angularComponentNavDocFactory: DaffAngularComponentNavDocFactory,
  ) {}

  create(partial: Partial<DaffDocsAngularComponentNavList> = {}): DaffDocsAngularComponentNavList {
    const baseDoc = this.angularComponentNavDocFactory.create();
    return {
      ...baseDoc,
      children: this._createChildren(faker.number.int({ min: 0, max: 3 })),
      ...partial,
    };
  }

  createMany(qty = 1, partial: Partial<DaffDocsAngularComponentNavList> = {}): DaffDocsAngularComponentNavList[] {
    return Array.from({ length: qty }, () => this.create(partial));
  }

  private _createChildren(depth: number): DaffDocsAngularComponentNavList[] {
    if (depth <= 0) {
      return [];
    }

    const childCount = faker.number.int({ min: 1, max: 4 });
    return Array.from({ length: childCount }, () => {
      const child = this.angularComponentNavDocFactory.create();
      return {
        ...child,
        children: this._createChildren(depth - 1),
      };
    });
  }
}

/**
 * A factory for creating a {@link DaffDocsApiNavList}.
 */
@Injectable({
  providedIn: 'root',
})
export class DaffDocsApiNavListFactory {
  constructor(
    private apiNavDocFactory: DaffApiNavDocFactory,
    private apiNavPackageDocFactory: DaffApiNavPackageDocFactory,
  ) {}

  create(partial: Partial<DaffDocsApiNavList> = {}): DaffDocsApiNavList {
    const usePackageDoc = faker.datatype.boolean({ probability: 0.3 });
    const baseDoc = usePackageDoc
      ? this.apiNavPackageDocFactory.create()
      : this.apiNavDocFactory.create();

    return {
      ...baseDoc,
      children: this._createChildren(faker.number.int({ min: 0, max: 3 })),
      ...partial,
    };
  }

  createMany(qty = 1, partial: Partial<DaffDocsApiNavList> = {}): DaffDocsApiNavList[] {
    return Array.from({ length: qty }, () => this.create(partial));
  }

  private _createChildren(depth: number): DaffDocsApiNavList[] {
    if (depth <= 0) {
      return [];
    }

    const childCount = faker.number.int({ min: 1, max: 5 });
    return Array.from({ length: childCount }, () => {
      const usePackageDoc = faker.datatype.boolean({ probability: 0.2 });
      const child = usePackageDoc
        ? this.apiNavPackageDocFactory.create()
        : this.apiNavDocFactory.create();

      return {
        ...child,
        children: this._createChildren(depth - 1),
      };
    });
  }
}
