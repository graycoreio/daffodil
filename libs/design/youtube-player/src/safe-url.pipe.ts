import {
  Pipe,
  PipeTransform,
} from '@angular/core';
import {
  DomSanitizer,
  SafeUrl,
} from '@angular/platform-browser';

/**
 * DaffYoutubeSafePipe marks a URL as trusted so that it can be used as the `src` of {@link DaffYoutubePlayerComponent}.
 *
 * It skips Angular's security checks for the URL. Only use it with URLs that you control, never with URLs from user input.
 *
 * @example
 * ```html
 * <daff-youtube-player
 *   [src]="'https://www.youtube.com/embed/<video-id>' | daffYoutubeSafe"
 *   width="560"
 *   height="315">
 * </daff-youtube-player>
 * ```
 */
@Pipe({
  name: 'daffYoutubeSafe',
})
export class DaffYoutubeSafePipe implements PipeTransform {
  constructor(private domSanitizer: DomSanitizer) {}

  /**
   * Returns the URL marked as a trusted resource URL.
   */
  transform(url: string): SafeUrl {
    return this.domSanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
