import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { DaffDocInstall } from '@daffodil/docs-compiler/contract';

import {
  DaffDocsInstallComponent,
  daffDocsHighlightInstallCommand,
} from './install.component';

describe('@daffodil/docs | DaffDocsInstallComponent', () => {
  let fixture: ComponentFixture<DaffDocsInstallComponent>;
  const install: DaffDocInstall = {
    name: '@daffodil/cart',
    packages: ['@daffodil/core'],
    testPackages: ['@faker-js/faker'],
    features: [{ id: 'state', packages: ['@ngrx/store'], testPackages: []}],
    drivers: [{ id: 'magento', packages: ['apollo-angular'], testPackages: []}],
    peers: {
      '@daffodil/cart': { requiredPeers: ['@daffodil/core']},
      '@daffodil/core': { requiredPeers: []},
      '@ngrx/store': { range: '^22', requiredPeers: []},
      'apollo-angular': { range: '^14.0.0', requiredPeers: []},
      '@faker-js/faker': { range: '^10.3.0', requiredPeers: []},
    },
  };

  const lines = (): Array<string> =>
    Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.daff-docs-install__line')).map((line) => line.textContent ?? '');
  const button = (text: string): HTMLButtonElement | undefined =>
    Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button')).find((el) => el.textContent?.trim() === text);

  const selectDriver = (id: string) => {
    const select = <HTMLSelectElement>fixture.nativeElement.querySelector('select');
    select.value = id;
    select.dispatchEvent(new Event('change'));
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(DaffDocsInstallComponent);
    fixture.componentRef.setInput('install', install);
    fixture.detectChanges();
  });

  it('should show the npm command of the main entry point', () => {
    expect(lines()).toEqual(['npm install @daffodil/cart']);
  });

  it('should show the command of the package manager whose tab is clicked', () => {
    button('yarn')?.click();
    fixture.detectChanges();

    expect(lines()).toEqual(['yarn add @daffodil/cart @daffodil/core']);
  });

  it('should add what a feature and a driver need when they are clicked', () => {
    button('state')?.click();
    selectDriver('magento');
    fixture.detectChanges();

    expect(lines()).toEqual(['npm install @daffodil/cart @ngrx/store@^22 apollo-angular@^14.0.0']);
  });

  it('should add a dev command when test packages is clicked', () => {
    button('test packages')?.click();
    fixture.detectChanges();

    expect(lines()).toEqual(['npm install @daffodil/cart', 'npm install -D @faker-js/faker@^10.3.0']);
  });

  it('should drop the driver when none is selected', () => {
    fixture.componentRef.setInput('select', ['magento']);
    fixture.detectChanges();
    selectDriver('');
    fixture.detectChanges();

    expect(lines()).toEqual(['npm install @daffodil/cart']);
  });

  it('should start with the features and driver of select', () => {
    fixture.componentRef.setInput('select', ['state', 'magento']);
    fixture.detectChanges();

    expect(lines()).toEqual(['npm install @daffodil/cart @ngrx/store@^22 apollo-angular@^14.0.0']);
  });
});

describe('@daffodil/docs | daffDocsHighlightInstallCommand', () => {
  it('should color the package manager, flags, package names and ranges', () => {
    expect(daffDocsHighlightInstallCommand('npm install -D @daffodil/cart @ngrx/store@^22 "graphql@>=16 <17"')).toEqual([
      { text: 'npm', class: 'hljs-built_in' },
      { text: ' ' },
      { text: 'install' },
      { text: ' ' },
      { text: '-D', class: 'hljs-attr' },
      { text: ' ' },
      { text: '@daffodil/cart', class: 'hljs-string' },
      { text: ' ' },
      { text: '@ngrx/store', class: 'hljs-string' },
      { text: '@^22', class: 'hljs-number' },
      { text: ' ' },
      { text: '"graphql', class: 'hljs-string' },
      { text: '@>=16 <17', class: 'hljs-number' },
      { text: '"', class: 'hljs-string' },
    ]);
  });
});
