import { ClipboardModule } from '@angular/cdk/clipboard';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  OnDestroy,
  signal,
} from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faCheck,
  faCopy,
} from '@fortawesome/free-solid-svg-icons';

import { DAFF_BUTTON_COMPONENTS } from '@daffodil/design/button';
import {
  DAFF_DOCS_PACKAGE_MANAGERS,
  DaffDocInstall,
  daffDocsInstallCommands,
  DaffDocsPackageManager,
} from '@daffodil/docs-compiler/contract';

/**
 * A part of a command, with the highlight.js class that colors it, if any.
 */
export interface DaffDocsInstallToken {
  text: string;
  class?: string;
}

/**
 * Returns the highlighted parts of one word of a command, by its position.
 */
const highlightWord = (word: string, index: number): Array<DaffDocsInstallToken> => {
  if (index === 0) {
    return [{ text: word, class: 'hljs-built_in' }];
  }
  if (index === 1) {
    return [{ text: word }];
  }
  if (word.startsWith('-')) {
    return [{ text: word, class: 'hljs-attr' }];
  }
  const quote = word.startsWith('"') ? '"' : '';
  const spec = quote ? word.slice(1, -1) : word;
  // a scoped name starts with `@`, so the range starts at the next one
  const at = spec.indexOf('@', 1);
  const name = at < 0 ? spec : spec.slice(0, at);
  return [
    { text: `${quote}${name}`, class: 'hljs-string' },
    ...at < 0 ? [] : [{ text: spec.slice(at), class: 'hljs-number' }],
    ...quote ? [{ text: quote, class: 'hljs-string' }] : [],
  ];
};

/**
 * Splits a command into parts that the site's highlight.js theme colors:
 * the package manager as a built-in, flags as attributes, package names as strings, and version ranges as numbers.
 * The commands are made in the browser, so the compiler can't highlight them like the code blocks of a page.
 */
export const daffDocsHighlightInstallCommand = (command: string): Array<DaffDocsInstallToken> =>
  (command.match(/"[^"]*"|\S+/g) ?? []).flatMap((word, index) => [
    ...index ? [{ text: ' ' }] : [],
    ...highlightWord(word, index),
  ]);

let installIncrementalId = 0;

/**
 * Shows the commands that install a package with npm, pnpm and Yarn, one tab each.
 * A reader picks the package's features and driver, and whether to install what its tests need,
 * and the commands name the packages that each package manager won't install on its own.
 */
@Component({
  selector: 'daff-docs-install',
  templateUrl: './install.component.html',
  styleUrl: './install.component.scss',
  host: {
    class: 'daff-docs-install',
  },
  imports: [
    ClipboardModule,
    DAFF_BUTTON_COMPONENTS,
    FaIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DaffDocsInstallComponent implements OnDestroy {
  private readonly uid = installIncrementalId++;
  readonly driverId = `daff-docs-install-${this.uid}-driver`;
  readonly testingId = `daff-docs-install-${this.uid}-testing`;
  readonly managers = DAFF_DOCS_PACKAGE_MANAGERS;
  readonly faCopy = faCopy;
  readonly faCheck = faCheck;

  /**
   * The install data of the package, which the doc embeds.
   */
  install = input.required<DaffDocInstall>();

  /**
   * The ids of the features and the driver that start selected, such as `['state', 'magento']`.
   */
  select = input<ReadonlyArray<string>>([]);

  readonly manager = signal<DaffDocsPackageManager>('npm');

  readonly features = linkedSignal(() => this.install().features
    .map((feature) => feature.id)
    .filter((id) => this.select().includes(id)));

  readonly driver = linkedSignal(() => this.install().drivers.find((driver) => this.select().includes(driver.id))?.id);

  readonly testing = signal(false);

  /**
   * Whether the package has testing entry points that need any package.
   */
  readonly hasTesting = computed(() => {
    const install = this.install();
    return [install, ...install.features, ...install.drivers].some((option) => option.testPackages.length > 0);
  });

  readonly commands = computed(() => daffDocsInstallCommands(
    this.install(),
    { features: this.features(), driver: this.driver(), testing: this.testing() },
    this.manager(),
  ));

  /**
   * The commands, split into highlighted parts, one command per line.
   */
  readonly lines = computed(() => [this.commands().install, this.commands().dev]
    .filter((command): command is string => !!command)
    .map(daffDocsHighlightInstallCommand));

  /**
   * The commands as they are copied, one per line.
   */
  readonly text = computed(() => [this.commands().install, this.commands().dev].filter(Boolean).join('\n'));

  readonly copied = signal(false);
  private copiedTimeout?: ReturnType<typeof setTimeout>;

  toggleFeature(id: string) {
    this.features.update((features) => features.includes(id) ? features.filter((feature) => feature !== id) : [...features, id]);
  }

  /**
   * Selects the driver that a reader picks from the driver list, or none.
   */
  selectDriver(event: Event) {
    this.driver.set((<HTMLSelectElement>event.target).value || undefined);
  }

  onCopied(success: boolean) {
    if (!success) {
      return;
    }
    clearTimeout(this.copiedTimeout);
    this.copied.set(true);
    this.copiedTimeout = setTimeout(() => this.copied.set(false), 1500);
  }

  ngOnDestroy() {
    clearTimeout(this.copiedTimeout);
  }
}
