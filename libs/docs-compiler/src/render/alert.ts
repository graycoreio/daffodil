import type {
  Lexer,
  MarkedExtension,
  MarkedOptions,
  Token,
  Tokens,
} from 'marked';

/**
 * The kinds of alert that GitHub flavored markdown supports.
 */
const ALERT_TITLES = {
  note: 'Note',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
};

/**
 * Matches an alert marker, like `[!NOTE]`, that sits alone on the first line of a blockquote.
 */
const ALERT_MARKER = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][^\S\n]*(?:\n|$)/i;

interface AlertToken extends Tokens.Generic {
  type: 'alert';
  kind: keyof typeof ALERT_TITLES;
}

/**
 * The parts of the `Marked` instance that `walkTokens` is called on.
 */
interface WalkTokensThis {
  Lexer: typeof Lexer;
  defaults: MarkedOptions;
}

/**
 * A marked extension that renders GitHub alerts.
 * A blockquote that starts with a marker like `[!NOTE]` becomes
 * a `<div class="daff-article-alert daff-article-alert--note">`.
 *
 * @see https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts
 */
export const daffDocsMarkedAlert = (): MarkedExtension => ({
  walkTokens(token) {
    if (token.type !== 'blockquote') {
      return;
    }

    const instance = <WalkTokensThis><unknown>this;
    const tokens: Array<Token> = token.tokens ?? [];
    const first = tokens[0];
    if (first?.type !== 'paragraph') {
      return;
    }

    const paragraph = <Tokens.Paragraph>first;
    const match = ALERT_MARKER.exec(paragraph.text);
    if (!match) {
      return;
    }

    const text = paragraph.text.slice(match[0].length);
    // Like GitHub, a marker with no content after it stays a regular blockquote.
    if (!text.trim() && tokens.length === 1) {
      return;
    }

    if (text.trim()) {
      paragraph.raw = paragraph.raw.slice(match[0].length);
      paragraph.text = text;
      // The marker is gone, so the inline tokens that were built from it are stale.
      paragraph.tokens = instance.Lexer.lexInline(text, instance.defaults);
    } else {
      tokens.shift();
    }

    Object.assign(token, {
      type: 'alert',
      kind: match[1].toLowerCase(),
    });
  },
  extensions: [
    {
      name: 'alert',
      level: 'block',
      renderer(token) {
        const { kind, tokens } = <AlertToken>token;

        return `<div class="daff-article-alert daff-article-alert--${kind}" role="note">\n`
          + `<p class="daff-article-alert__title">${ALERT_TITLES[kind]}</p>\n`
          + this.parser.parse(tokens ?? [])
          + '</div>\n';
      },
    },
  ],
});
