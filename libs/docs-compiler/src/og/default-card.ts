import {
  DaffOgImageCard,
  DaffOgImageElement,
  DaffOgImageTemplate,
} from './type';

/**
 * The plain card that is used when the config names none: dark text on white, with the logo, if there is one,
 * above the context and the title.
 */
export const daffDocsOgDefaultTemplate: DaffOgImageTemplate = (card: DaffOgImageCard, assets): DaffOgImageElement => {
  const children: Array<DaffOgImageElement> = [];
  if (assets.logo) {
    children.push({ type: 'img', props: { src: assets.logo, width: 96, height: 96, style: { marginBottom: 32 }}});
  }
  if (card.context.text) {
    children.push({
      type: 'div',
      props: {
        style: { fontSize: 28, color: '#555555', marginBottom: 16, ...(card.context.isPackage ? {} : { textTransform: 'uppercase' }) },
        children: card.context.text,
      },
    });
  }
  children.push({
    type: 'div',
    props: { style: { fontSize: card.title.length <= 40 ? 72 : 56, fontWeight: 700, lineHeight: 1.1 }, children: card.title },
  });

  return {
    type: 'div',
    props: {
      style: {
        width: assets.width,
        height: assets.height,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 80,
        background: '#ffffff',
        color: '#111111',
        fontFamily: assets.fonts[0],
      },
      children,
    },
  };
};
