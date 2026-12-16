# YouTube Player
YouTube player embeds a responsive YouTube video.

## Overview
YouTube player renders a YouTube video in an `<iframe>`. The player keeps the aspect ratio of its `width` and `height`. It's never wider than `width`, and shrinks to fit smaller containers.

<daff-docs-example-viewer example="basic-youtube-player"></daff-docs-example-viewer>

## Usage

Import `DAFF_YOUTUBE_PLAYER_COMPONENTS` into your component:

```ts
import { Component } from '@angular/core';
import { DAFF_YOUTUBE_PLAYER_COMPONENTS } from '@daffodil/design/youtube-player';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  imports: [
    DAFF_YOUTUBE_PLAYER_COMPONENTS,
  ],
})
export class CustomComponent {}
```

## Anatomy

```html
<daff-youtube-player
  [src]="'https://www.youtube.com/embed/<video-id>' | daffYoutubeSafe"
  title="Video title"
  width="560"
  height="315">
</daff-youtube-player>
```

- `daff-youtube-player`: the player. It renders nothing until `src` is set.

### Video URL
Use the embed URL of the video, not the URL of its page on YouTube. To get it, select **Share** on the video, then **Embed**, and copy the `src` of the code that YouTube shows.

Angular blocks URLs in an `<iframe>` that it does not trust. Pass the URL through the `daffYoutubeSafe` pipe to mark it as trusted.

> [!WARNING]
> `daffYoutubeSafe` skips Angular's security checks for the URL. Only use it with URLs that you control, never with URLs from user input.

## Accessibility

### Built-in behavior
- The video can be played in full screen.
- YouTube provides the controls and captions of the player.

### Developer responsibilities
- Set `title` to describe the video. Screen readers announce it as the name of the `<iframe>`.
