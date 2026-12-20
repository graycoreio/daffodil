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
   * The commands as they are copied, one per line.
   */
  readonly text = computed(() => [this.commands().install, this.commands().dev].filter(Boolean).join('\n'));

  readonly copied = signal(false);
  private copiedTimeout?: ReturnType<typeof setTimeout>;

  toggleFeature(id: string) {
    this.features.update((features) => features.includes(id) ? features.filter((feature) => feature !== id) : [...features, id]);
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
