import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';

import { DAFF_YOUTUBE_PLAYER_COMPONENTS } from '@daffodil/design/youtube-player';

@Component({
  selector: 'basic-youtube-player-example',
  templateUrl: './basic-youtube-player.component.html',
  styleUrl: './basic-youtube-player.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DAFF_YOUTUBE_PLAYER_COMPONENTS,
  ],
})
export class BasicYoutubePlayerExampleComponent {

}
