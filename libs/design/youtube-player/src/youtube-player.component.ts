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

/**
 * DaffYoutubePlayerComponent embeds a YouTube video in an `<iframe>` that keeps the aspect ratio of its `width` and `height`.
 *
 * @example
 * ```html
 * <daff-youtube-player
 *   [src]="'https://www.youtube.com/embed/<video-id>' | daffYoutubeSafe"
 *   title="Video title"
 *   width="560"
 *   height="315">
 * </daff-youtube-player>
 * ```
 */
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
   * The embed URL of the YouTube video, such as `https://www.youtube.com/embed/<video-id>`.
   * Mark it as trusted with {@link DaffYoutubeSafePipe}. Nothing is rendered until it is set.
   */
  src = input<SafeUrl>();

  /**
   * The title of the YouTube video.
   */
  title = input('');

  /**
   * The maximum width of the player in pixels. Throws an error if it is not set.
   */
  width = input.required({ transform: validateInput('width') });

  /**
   * The height of the player in pixels, which sets the player's aspect ratio with `width`. Throws an error if it is not set.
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
