import { makeEnvironmentProviders } from '@angular/core';

import { provideDaffDesignAccordionExamplesContent } from '@daffodil/design-examples/accordion';
import { provideDaffDesignArticleExamplesContent } from '@daffodil/design-examples/article';
import { provideDaffDesignArticleEncapsulatedExamplesContent } from '@daffodil/design-examples/article-encapsulated';
import { provideDaffDesignBadgeExamplesContent } from '@daffodil/design-examples/badge';
import { provideDaffDesignBeaconExamplesContent } from '@daffodil/design-examples/beacon';
import { provideDaffDesignBreadcrumbExamplesContent } from '@daffodil/design-examples/breadcrumb';
import { provideDaffDesignButtonExamplesContent } from '@daffodil/design-examples/button';
import { provideDaffDesignCalloutExamplesContent } from '@daffodil/design-examples/callout';
import { provideDaffDesignCardExamplesContent } from '@daffodil/design-examples/card';
import { provideDaffDesignCheckboxExamplesContent } from '@daffodil/design-examples/checkbox';
import { provideDaffDesignContainerExamplesContent } from '@daffodil/design-examples/container';
import { provideDaffDesignFormFieldExamplesContent } from '@daffodil/design-examples/form-field';
import { provideDaffDesignHeroExamplesContent } from '@daffodil/design-examples/hero';
import { provideDaffDesignImageExamplesContent } from '@daffodil/design-examples/image';
import { provideDaffDesignImageLiteExamplesContent } from '@daffodil/design-examples/image-lite';
import { provideDaffDesignInputExamplesContent } from '@daffodil/design-examples/input';
import { provideDaffDesignListExamplesContent } from '@daffodil/design-examples/list';
import { provideDaffDesignMediaGalleryExamplesContent } from '@daffodil/design-examples/media-gallery';
import { provideDaffDesignMenuExamplesContent } from '@daffodil/design-examples/menu';
import { provideDaffDesignModalExamplesContent } from '@daffodil/design-examples/modal';
import { provideDaffDesignNativeSelectExamplesContent } from '@daffodil/design-examples/native-select';
import { provideDaffDesignNavbarExamplesContent } from '@daffodil/design-examples/navbar';
import { provideDaffDesignNotificationExamplesContent } from '@daffodil/design-examples/notification';
import { provideDaffDesignPaginatorExamplesContent } from '@daffodil/design-examples/paginator';
import { provideDaffDesignProgressBarExamplesContent } from '@daffodil/design-examples/progress-bar';
import { provideDaffDesignRadioExamplesContent } from '@daffodil/design-examples/radio';
import { provideDaffDesignRtiExamplesContent } from '@daffodil/design-examples/roving-tab-index';
import { provideDaffDesignSelectExamplesContent } from '@daffodil/design-examples/select';
import { provideDaffDesignSidebarExamplesContent } from '@daffodil/design-examples/sidebar';
import { provideDaffDesignSpinnerExamplesContent } from '@daffodil/design-examples/spinner';
import { provideDaffDesignStickyExamplesContent } from '@daffodil/design-examples/sticky';
import { provideDaffDesignSwatchExamplesContent } from '@daffodil/design-examples/swatch';
import { provideDaffDesignSwitchExamplesContent } from '@daffodil/design-examples/switch';
import { provideDaffDesignTabsExamplesContent } from '@daffodil/design-examples/tabs';
import { provideDaffDesignTagExamplesContent } from '@daffodil/design-examples/tag';
import { provideDaffDesignTextSnippetExamplesContent } from '@daffodil/design-examples/text-snippet';
import { provideDaffDesignTextareaExamplesContent } from '@daffodil/design-examples/textarea';
import { provideDaffDesignToastExamplesContent } from '@daffodil/design-examples/toast';
import { provideDaffDesignTreeExamplesContent } from '@daffodil/design-examples/tree';
import { provideDaffDesignYoutubePlayerExamplesContent } from '@daffodil/design-examples/youtube-player';
import { provideDaffDocsColorPaletteGeneratorExampleContent } from '@daffodil/docs';

import { provideDaffioDesignColorPalettesExampleContent } from '../containers/color-palettes/provider';

export const provideDaffioDesignExamplesContent = () => makeEnvironmentProviders([
  provideDaffioDesignColorPalettesExampleContent(),
  provideDaffDocsColorPaletteGeneratorExampleContent(),
  provideDaffDesignAccordionExamplesContent(),
  provideDaffDesignArticleExamplesContent(),
  provideDaffDesignBadgeExamplesContent(),
  provideDaffDesignBeaconExamplesContent(),
  provideDaffDesignBreadcrumbExamplesContent(),
  provideDaffDesignButtonExamplesContent(),
  provideDaffDesignCalloutExamplesContent(),
  provideDaffDesignCardExamplesContent(),
  provideDaffDesignCheckboxExamplesContent(),
  provideDaffDesignContainerExamplesContent(),
  provideDaffDesignFormFieldExamplesContent(),
  provideDaffDesignHeroExamplesContent(),
  provideDaffDesignImageExamplesContent(),
  provideDaffDesignImageLiteExamplesContent(),
  provideDaffDesignInputExamplesContent(),
  provideDaffDesignListExamplesContent(),
  provideDaffDesignMediaGalleryExamplesContent(),
  provideDaffDesignMenuExamplesContent(),
  provideDaffDesignModalExamplesContent(),
  provideDaffDesignNativeSelectExamplesContent(),
  provideDaffDesignNavbarExamplesContent(),
  provideDaffDesignNotificationExamplesContent(),
  provideDaffDesignPaginatorExamplesContent(),
  provideDaffDesignProgressBarExamplesContent(),
  provideDaffDesignRadioExamplesContent(),
  provideDaffDesignRtiExamplesContent(),
  provideDaffDesignSelectExamplesContent(),
  provideDaffDesignSidebarExamplesContent(),
  provideDaffDesignSpinnerExamplesContent(),
  provideDaffDesignStickyExamplesContent(),
  provideDaffDesignSwatchExamplesContent(),
  provideDaffDesignSwitchExamplesContent(),
  provideDaffDesignTabsExamplesContent(),
  provideDaffDesignTagExamplesContent(),
  provideDaffDesignTextSnippetExamplesContent(),
  provideDaffDesignTextareaExamplesContent(),
  provideDaffDesignToastExamplesContent(),
  provideDaffDesignTreeExamplesContent(),
  provideDaffDesignYoutubePlayerExamplesContent(),
  provideDaffDesignArticleEncapsulatedExamplesContent(),
]);
