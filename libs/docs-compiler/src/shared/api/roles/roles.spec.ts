import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { daffDocsAngularApiBuilder } from '../../../builders/angular-api/builder';
import { daffDocsDaffodilApiBuilder } from '../../../builders/daffodil-api/builder';
import { daffDocsTypeScriptApiBuilder } from '../../../builders/typescript-api/builder';
import { daffDocsResolveConfig } from '../../../config/resolve';
import type { DaffDocsSource } from '../../../config/source';
import { daffDocsCreateCompiler } from '../../../pipeline/compile';
import { daffDocsApiBuilder } from '../builder';

describe('the roles of API docs', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'daff-docs-roles-'));
    fs.mkdirSync(path.join(root, 'libs/kit/src'), { recursive: true });
    fs.writeFileSync(path.join(root, 'libs/kit/package.json'), '{ "name": "@acme/kit" }');
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    fs.rmSync(root, { recursive: true, force: true });
  });

  /**
   * Builds a tree with one source from the sources in `libs/kit`, and returns the page of each symbol by its name.
   */
  const build = async (options: Pick<DaffDocsSource, 'builder'> & Record<string, unknown>, source: string): Promise<Record<string, any>> => {
    fs.writeFileSync(path.join(root, 'libs/kit/src/index.ts'), source);
    await daffDocsCreateCompiler(await daffDocsResolveConfig({
      root,
      outDir: 'out',
      trees: [{ path: '/api', sources: [<DaffDocsSource>{ source: 'libs/*', ...options }]}],
    }, path.join(root, 'docs.config.ts'))).build();
    const folder = path.join(root, 'out/api/kit');
    return Object.fromEntries(fs.readdirSync(folder)
      .map((file) => JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8')))
      .map((doc) => [doc.name, doc]));
  };

  const roles = (docs: Record<string, any>): Record<string, string> =>
    Object.fromEntries(Object.entries(docs).map(([name, doc]) => [name, doc.role]));

  it('should give TypeScript symbols the role of what they are, whatever their names are', async () => {
    const docs = await build({ builder: daffDocsTypeScriptApiBuilder }, `
      export class Parser {}
      export class ParserFactory {}
      export class ParseError extends Error {}
      export class MockTurtle {}
      export function provideFood(): string { return ''; }
      export const priceReducer = (): number => 1;
      export const MAX = 3;
      export interface Options { a: string }
      export type Name = string;
      export enum Size { Small }
    `);

    expect(roles(docs)).toEqual({
      Parser: 'class',
      ParserFactory: 'class',
      ParseError: 'class',
      MockTurtle: 'class',
      provideFood: 'function',
      priceReducer: 'function',
      MAX: 'constant',
      Options: 'interface',
      Name: 'type',
      Size: 'enum',
    });
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('should give Angular symbols the roles of Angular, and the others the roles of TypeScript', async () => {
    const docs = await build({ builder: daffDocsAngularApiBuilder }, `
      import { Component, Directive, Injectable, NgModule, Pipe } from '@angular/core';
      class InjectionToken<T> { constructor(name: string) {} }
      @Component({ selector: 'acme-card', template: '' })
      export class Card {}
      @Directive({ selector: '[acmeTip]' })
      export class Tip {}
      @Pipe({ name: 'price' })
      export class PricePipe {}
      @NgModule({})
      export class CardModule {}
      @Injectable({ providedIn: 'root' })
      export class Auth {}
      @Injectable({ providedIn: 'root' })
      export class AuthFacade {}
      @Injectable({ providedIn: 'root' })
      export class AuthGuard {}
      @Injectable({ providedIn: 'root' })
      export class UserResolver {}
      export const AUTH_URL = new InjectionToken<string>('url');
      export const provideAuth = (): Array<unknown> => [];
      export class AuthError extends Error {}
      export interface User { id: string }
    `);

    expect(roles(docs)).toEqual({
      Card: 'component',
      Tip: 'directive',
      PricePipe: 'pipe',
      CardModule: 'module',
      Auth: 'service',
      AuthFacade: 'service',
      AuthGuard: 'guard',
      UserResolver: 'resolver',
      AUTH_URL: 'token',
      provideAuth: 'provider',
      AuthError: 'class',
      User: 'interface',
    });
    expect(docs.Card.selector).toEqual('\'acme-card\'');
    expect(docs.Auth.providedIn).toEqual('\'root\'');
  });

  it('should give symbols of the Daffodil ecosystem the roles of Daffodil', async () => {
    const docs = await build({ builder: daffDocsDaffodilApiBuilder }, `
      import { Injectable } from '@angular/core';
      interface Action { type: string }
      @Injectable({ providedIn: 'root' })
      export class CartFacade {}
      @Injectable({ providedIn: 'root' })
      export class CartFactory {}
      @Injectable({ providedIn: 'root' })
      export class CartService {}
      export class CartError extends Error {}
      export class CartLoad implements Action { type = 'load'; }
      export class MockCart {}
      export class CartMath {}
      export const cartReducer = (): number => 1;
      export const isCart = (): boolean => true;
      export interface Cart { id: string }
      export enum CartKind { Guest }
    `);

    expect(roles(docs)).toEqual({
      CartFacade: 'facade',
      CartFactory: 'model-factory',
      CartService: 'service',
      CartError: 'error',
      CartLoad: 'action',
      MockCart: 'mock',
      CartMath: 'helper',
      cartReducer: 'reducer',
      isCart: 'helper',
      Cart: 'type',
      CartKind: 'enum',
    });
    expect(docs.CartFacade.providedIn).toEqual('\'root\'');
    expect(console.warn).toHaveBeenCalledTimes(1);
  });

  it('should try the roles of the builder before those of TypeScript', async () => {
    const docs = await build({
      builder: daffDocsApiBuilder('acme-api', [{ role: 'validator', matches: ({ name }) => name.endsWith('Validator') }]),
    }, `
      export class EmailValidator {}
      export class Email {}
    `);

    expect(roles(docs)).toEqual({ EmailValidator: 'validator', Email: 'class' });
  });

  it('should use the role of a @role tag, also when no rule has it', async () => {
    const docs = await build({ builder: daffDocsTypeScriptApiBuilder }, `
      /**
       * An entity.
       *
       * @role entity
       */
      export class Email { address = ''; }
    `);

    expect(docs.Email.role).toEqual('entity');
    expect(docs.Email.props.map(({ name }: { name: string }) => name)).toEqual(['address']);
  });
});
