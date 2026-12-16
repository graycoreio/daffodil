import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  ReactiveFormsModule,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
  faCircleCheck,
  faMagnifyingGlass,
  faMinus,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

import { DAFF_FORM_FIELD_COMPONENTS } from '@daffodil/design/form-field';
import { DaffInputComponent } from '@daffodil/design/input';

import {
  DaffioDriverSupportMatrix,
  DaffioDriverSupportPackage,
} from '../../../../../../docs/driver-support/type';

const SCOPE = '@daffodil/';

const shortName = (name: string): string => name.startsWith(SCOPE) ? name.slice(SCOPE.length) : name;

const listFormat = new Intl.ListFormat('en', { type: 'conjunction' });

/**
 * The parts of a package name around the text that matches the name filter.
 */
export interface DaffioDriverSupportTableNameParts {
  before: string;
  match: string;
  after: string;
}

/**
 * An interactive table of the platforms each Daffodil package has drivers for.
 * Readers choose the platforms to compare and filter packages by name.
 *
 * The docs build generates the matrix from the packages' driver folders.
 */
@Component({
  selector: 'daffio-driver-support-table',
  templateUrl: './driver-support-table.component.html',
  styleUrl: './driver-support-table.component.scss',
  host: {
    class: 'daffio-driver-support-table',
  },
  imports: [
    DAFF_FORM_FIELD_COMPONENTS,
    DaffInputComponent,
    FaIconComponent,
    ReactiveFormsModule,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DaffioDriverSupportTableComponent {
  /**
   * The platforms and the packages that have drivers for them.
   */
  matrix = input.required<DaffioDriverSupportMatrix>();

  readonly scope = SCOPE;

  readonly faCircleCheck = faCircleCheck;
  readonly faMagnifyingGlass = faMagnifyingGlass;
  readonly faMinus = faMinus;
  readonly faXmark = faXmark;

  /**
   * The name filter's form control.
   */
  readonly queryControl = new FormControl('', { nonNullable: true });

  /**
   * The name filter.
   */
  readonly query = toSignal(this.queryControl.valueChanges, { initialValue: '' });

  /**
   * The ids of the platforms shown as columns.
   */
  readonly selectedPlatforms = linkedSignal(() => new Set(
    this.matrix().platforms.filter((platform) => platform.selected).map((platform) => platform.id),
  ));

  /**
   * Whether the table is scrolled away from its left edge.
   */
  readonly scrolled = signal(false);

  readonly columns = computed(() => this.matrix().platforms.filter((platform) => this.selectedPlatforms().has(platform.id)));

  private readonly normalizedQuery = computed(() => this.query().trim().toLowerCase().replace(/^@?daffodil\/?/, ''));

  /**
   * The areas with packages that match the name filter, each with only the matching packages.
   */
  readonly rows = computed(() => {
    const query = this.normalizedQuery();
    return this.matrix().areas
      .map((area) => ({
        ...area,
        packages: area.packages.filter((pkg) => shortName(pkg.name).toLowerCase().includes(query)),
      }))
      .filter((area) => area.packages.length > 0);
  });

  readonly shownCount = computed(() => this.rows().reduce((count, area) => count + area.packages.length, 0));

  readonly caption = computed(() => {
    const platforms = this.columns().map((platform) => platform.label).join(', ') || 'no platforms';
    return `Driver support for ${this.shownCount()} Daffodil packages on ${platforms}`;
  });

  togglePlatform(id: string) {
    this.selectedPlatforms.update((selected) => {
      const next = new Set(selected);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  clearFilters() {
    this.queryControl.setValue('');
  }

  /**
   * The number of packages among `packages` that have a driver for the platform.
   */
  coverage(packages: DaffioDriverSupportPackage[], platform: string): number {
    return packages.filter((pkg) => pkg.platforms.includes(platform)).length;
  }

  /**
   * Describes which of the shown platforms the package has drivers for.
   */
  supportSummary(pkg: DaffioDriverSupportPackage): string {
    const columns = this.columns();
    const yes = columns.filter((platform) => pkg.platforms.includes(platform.id)).map((platform) => platform.label);
    const no = columns.filter((platform) => !pkg.platforms.includes(platform.id)).map((platform) => platform.label);
    if (!yes.length) {
      return `No drivers for ${listFormat.format(no)}`;
    }
    return no.length
      ? `Drivers for ${listFormat.format(yes)}. None for ${listFormat.format(no)}`
      : `Drivers for ${listFormat.format(yes)}`;
  }

  /**
   * Splits a package name around the text that matches the name filter.
   */
  nameParts(name: string): DaffioDriverSupportTableNameParts {
    const short = shortName(name);
    const query = this.normalizedQuery();
    const index = query ? short.toLowerCase().indexOf(query) : -1;
    return index < 0
      ? { before: short, match: '', after: '' }
      : { before: short.slice(0, index), match: short.slice(index, index + query.length), after: short.slice(index + query.length) };
  }
}
