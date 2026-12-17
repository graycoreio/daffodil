# Article
Article provides styles for common HTML elements to create readable, well-formatted content pages.

## Overview
Article is designed for content pages that display large blocks of text-driven information.

## Usage

Import `DAFF_ARTICLE_COMPONENTS` into your component:

```ts
import { DAFF_ARTICLE_COMPONENTS } from '@daffodil/design/article';

@Component({
  selector: 'custom-component',
  templateUrl: './custom-component.component.html',
  imports: [
    DAFF_ARTICLE_COMPONENTS,
  ],
})
export class CustomComponent {}
```

> [!WARNING]
> `DaffArticleModule` is deprecated. Use the standalone component imports instead.

## Custom elements

### Meta
Meta displays article metadata such as author name and date. It's a custom directive, not a native element selector. To use it, add `daffArticleMeta` to a paragraph (`<p>`).

<example name="article-meta"></example>

## Features

### Heading anchor
`<h2>`, `<h3>`, and `<h4>` headings include an anchor link that directs users to that section and a copy button that copies the heading URL to the clipboard. To disable this, add a `nolink` attribute to the heading element.

<example name="article-headings"></example>

### Code copy
Code blocks include a copy button by default. To disable this, add a `nocopy` attribute to the `pre` element.

#### Inline code
<example name="article-code-inline"></example>

#### Code blocks
<example name="article-code-block"></example>

### Mermaid diagrams
Article can render `mermaid` code blocks as [Mermaid](https://mermaid.js.org/) diagrams. Diagrams use the colors and font of your theme, and render again when the theme changes.

This feature is off by default. To turn it on:

1. Install `mermaid`:

   ```bash
   npm install mermaid --save
   ```

2. Provide the feature in your application's configuration:

   ```ts
   import { ApplicationConfig } from '@angular/core';

   import { provideDaffArticle } from '@daffodil/design/article';
   import { withMermaid } from '@daffodil/design/article/mermaid';

   export const appConfig: ApplicationConfig = {
     providers: [
       provideDaffArticle(
         withMermaid(),
       ),
     ],
   };
   ```

Article only loads Mermaid when it contains a diagram. Diagrams render in the browser, so server-rendered HTML contains the code block until the page loads. If a diagram fails to render, its code block stays in place.

<example name="article-mermaid"></example>

### Encapsulation
Articles support custom components like [accordion](/libs/design/accordion/README.md), [hero](/libs/design/hero/README.md), or [callout](/libs/design/callout/README.md). Unlike typical HTML elements (`<p>`, `<ol>`, `<ul>`, etc), these components must be style encapsulated to prevent article styles from bleeding into their content.

The following Daffodil Design components are already encapsulated and can be used directiy:
- Accordion
- Breadcrumb
- Button
- Callout
- Card
- Hero
- Link Set
- List
- Media Gallery
- Notification
- Tag
- Toast
- Tree

For custom components, use the `DaffArticleEncapsulatedDirective` to prevent article styles from bleeding in.

## Styled HTML elements

### Table
<example name="article-table"></example>

### Lists

#### Unordered list
<example name="article-ul"></example>

#### Ordered list
<example name="article-ol"></example>

### Horizontal rules
<example name="article-hr"></example>

### Blockquote
<example name="article-blockquote"></example>

### Alerts
Alerts call out information that readers should not miss. Article styles five kinds of alert: `note`, `tip`, `important`, `warning`, and `caution`.

To create an alert, add the `daff-article-alert` class and a `daff-article-alert--<kind>` class to an element. Put the label in a child with the `daff-article-alert__title` class:

```html
<div class="daff-article-alert daff-article-alert--warning" role="note">
  <p class="daff-article-alert__title">Warning</p>
  <p>This action cannot be undone.</p>
</div>
```

<example name="article-alert"></example>
