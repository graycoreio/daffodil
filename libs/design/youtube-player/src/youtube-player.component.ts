import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import {
  DomSanitizer,
  SafeStyle,
  SafeUrl,
} from '@angular/platform-browser';

const validateInput = (prop: string) => (value: number | string): number => {
  if (value === null || value === undefined || value === '') {
    throw new Error(`DaffYoutubePlayerComponent must have a defined ${prop} attribute.`);
  }

  return numberAttribute(value);
};

@Component({
  selector: 'daff-youtube-player',
  templateUrl: './youtube-player.component.html',
  styleUrl: './youtube-player.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.max-width]': 'width() + "px"',
  },
})
export class DaffYoutubePlayerComponent {
  /**
   * The URL of the YouTube video.
   */
  src = input<SafeUrl>();

  /**
   * The title of the YouTube video.
   */
  title = input('');

  /**
   * The width of the player.
   */
  width = input.required({ transform: validateInput('width') });

  /**
   * The height of the player.
   */
  height = input.required({ transform: validateInput('height') });

  constructor(private sanitizer: DomSanitizer) {}

  /**
   * @docs-private
   */
  _aspectRatio = computed<SafeStyle>(
    () => this.sanitizer.bypassSecurityTrustStyle(
      this.width() + ' / ' + this.height(),
    ),
  );
}
