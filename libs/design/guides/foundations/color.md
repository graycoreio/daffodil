---
description: The color palettes, palette generator, contrast, and color tokens of Daffodil Design, an Angular component library.
---

# Color
Color helps to distinguish and create consistent experiences across products. It highlights key areas, conveys status, urgency, and guides attention.

## Color palettes
Daffodil Design's default theme features three core palettes that defines Daffodil's brand identity, three status indicating palettes, and a neutral palette that is dominant throughout the design system. These palettes are built using [HSLuv](https://www.hsluv.org/), a perceptually uniform color space designed to be more human-friendly than traditional models like RGB and HSL. By addressing the inconsistencies of conventional color spaces, HSLuv ensures predictable contrast and visual harmony.

Each palette consists of a collection of [perceptually uniform colors](https://programmingdesignsystems.com/color/perceptually-uniform-color-spaces/) with consistent contrast ratios, enhancing accessibility and usability across the design system. Check out the default Daffodil Design palettes [here](https://github.com/graycoreio/daffodil/blob/develop/libs/design/scss/theming/_color-palettes.scss).

For guidance on how to set up your theme with customized palettes, see theming's [create custom palettes](/libs/design/guides/theming/customize-your-own-theme.md#create-custom-palettes) guide.

<example name="color-palettes" simple></example>

## Color palette generator
Use this generator to create custom color palettes from a single hex color. It uses the HSLuv color space to produce perceptually uniform colors, ensuring consistent lightness and contrast across each palette step.

You can then customize your theme with the generated palette by following the [create custom palettes](/libs/design/guides/theming/customize-your-own-theme.md#create-custom-palettes) guide.

<example name="color-palette-generator" simple></example>

## Accessibility
We are committed to complying with the [Web Content Accessibility Guidelines (WCAG) 2.1](https://www.w3.org/TR/WCAG/). The design system is built to meet these guidelines automatically. If you choose to identify your own color palettes outside of Daffodil's colors, please make sure to choose primary, secondary, tertiary, and extended colors that will pass the guidelines. Ensure there is sufficient color contrast between elements so that people who are visually impaired can see and use your products.

### Color Contrast
We have encoded many of the WCAG requirements into our SASS mixins and functions. This means that if you swap to a color palette that does not meet the requirements of WCAG compliance and try to use it within the components, our code will proactively complain and issue errors. This is entirely intentional and will not be changed. The current state of accessibility is lacking, and as a result, we are enforcing accessibility requirements at development time in order to make it easier for developers to accommodate these issues before they are in the hands of users.

To verify contrast ratios, we recommend using this [contrast ratio calculator](https://contrast-ratio.com/).

**Normal Text**

Normal text must have a contrast ratio of at least 4.5:1 to pass AA guidelines and 7:1 to pass AAA guidelines. This is accurate only if your font is **at least 16px with regular weight or heavier.**

**Large Text**

Large text must have a contrast ratio of at least 3:1 to pass AA guidelines and 4.5:1 to pass AAA guidelines. This is accurate only if your font is **at least 18.66px with bold weight or 24px.**

The `10-50` steps all meet a 4:5:1 contrast ratio or higher against `$black (#070707)` or darker, while the `60-100` steps all meet a 4:5:1 contrast ratio against `$daff-neutral, 10 (#fafafa)`.

**As a result, we've ensured that in the palettes that we provide, the following are enforced:**

- "70" (e.g. 80 - 10) palette steps apart guarantees at least a 7:1 ratio
- "60" (e.g. 70 - 10) palette steps apart guarantees at least a 4.5:1 ratio

> There may be smaller increments that allow for the contrast ratios to be met (e.g. "20/70" passes a 4.5:1 ratio), but this is not consistently reliable across and within palettes, so please use this at your discretion.

## Tokens
Tokens replace static HEX values and are used to apply color consistently across products. See the tokens page for the full list of color tokens and their descriptions.