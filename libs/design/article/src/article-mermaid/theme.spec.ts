import { daffArticleMermaidThemeConfig } from './theme';

describe('@daffodil/design/article | daffArticleMermaidThemeConfig', () => {
  let hostElement: HTMLElement;

  beforeEach(() => {
    hostElement = document.createElement('div');
    document.body.appendChild(hostElement);
  });

  afterEach(() => {
    hostElement.remove();
  });

  it('should use the neutral theme outside of a Daffodil theme', () => {
    hostElement.style.setProperty('--daff-base-bg', '');
    hostElement.style.setProperty('--daff-base-text', '');
    hostElement.style.setProperty('--daff-theme-primary', '');

    expect(daffArticleMermaidThemeConfig(hostElement)['theme']).toEqual('neutral');
  });

  it('should build theme variables from a light Daffodil theme', () => {
    hostElement.style.setProperty('--daff-base-bg', '#ffffff');
    hostElement.style.setProperty('--daff-base-text', '#000000');
    hostElement.style.setProperty('--daff-theme-primary', '#1f66ff');

    expect(daffArticleMermaidThemeConfig(hostElement)).toEqual(jasmine.objectContaining({
      theme: 'base',
      look: 'classic',
      themeVariables: jasmine.objectContaining({
        darkMode: false,
        background: '#ffffff',
        textColor: '#000000',
        primaryBorderColor: '#1f66ff',
        edgeLabelBackground: '#ffffff',
      }),
    }));
  });

  it('should turn on dark mode for a dark Daffodil theme', () => {
    hostElement.style.setProperty('--daff-base-bg', '#1a1a1a');
    hostElement.style.setProperty('--daff-base-text', '#ffffff');
    hostElement.style.setProperty('--daff-theme-primary', '#79a7ff');

    expect(daffArticleMermaidThemeConfig(hostElement)['themeVariables']).toEqual(jasmine.objectContaining({
      darkMode: true,
      background: '#1a1a1a',
    }));
  });
});
