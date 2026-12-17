import { Marked } from 'marked';
import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { daffDocsMarkedAlert } from './alert';

describe('daffDocsMarkedAlert', () => {
  let marked: Marked;

  beforeEach(() => {
    marked = new Marked(daffDocsMarkedAlert());
  });

  it('should render a blockquote that starts with an alert marker as an alert', () => {
    expect(marked.parse('> [!NOTE]\n> Useful information.')).toEqual(
      '<div class="daff-article-alert daff-article-alert--note" role="note">\n'
      + '<p class="daff-article-alert__title">Note</p>\n'
      + '<p>Useful information.</p>\n'
      + '</div>\n',
    );
  });

  it('should render each kind of alert', () => {
    expect(marked.parse('> [!TIP]\n> Text')).toContain('daff-article-alert--tip');
    expect(marked.parse('> [!IMPORTANT]\n> Text')).toContain('daff-article-alert--important');
    expect(marked.parse('> [!WARNING]\n> Text')).toContain('daff-article-alert--warning');
    expect(marked.parse('> [!CAUTION]\n> Text')).toContain('daff-article-alert--caution');
  });

  it('should ignore the case of the marker', () => {
    expect(marked.parse('> [!warning]\n> Text')).toContain('<p class="daff-article-alert__title">Warning</p>');
  });

  it('should allow trailing whitespace after the marker', () => {
    expect(marked.parse('> [!IMPORTANT]  \n> Text')).toEqual(
      '<div class="daff-article-alert daff-article-alert--important" role="note">\n'
      + '<p class="daff-article-alert__title">Important</p>\n'
      + '<p>Text</p>\n'
      + '</div>\n',
    );
  });

  it('should render inline markdown in the content', () => {
    expect(marked.parse('> [!NOTE]\n> Use `code` and [links](/somewhere).')).toContain(
      '<p>Use <code>code</code> and <a href="/somewhere">links</a>.</p>',
    );
  });

  it('should render content that starts in a later paragraph', () => {
    expect(marked.parse('> [!TIP]\n>\n> First.\n>\n> - one\n> - two')).toEqual(
      '<div class="daff-article-alert daff-article-alert--tip" role="note">\n'
      + '<p class="daff-article-alert__title">Tip</p>\n'
      + '<p>First.</p>\n'
      + '<ul>\n<li>one</li>\n<li>two</li>\n</ul>\n'
      + '</div>\n',
    );
  });

  it('should leave a regular blockquote alone', () => {
    expect(marked.parse('> Just a quote.')).toEqual('<blockquote>\n<p>Just a quote.</p>\n</blockquote>\n');
  });

  it('should leave a blockquote alone when the marker shares a line with text', () => {
    expect(marked.parse('> [!NOTE] Text')).toContain('<blockquote>');
  });

  it('should leave a blockquote alone when the marker is not a known kind', () => {
    expect(marked.parse('> [!DANGER]\n> Text')).toContain('<blockquote>');
  });

  it('should leave a blockquote alone when the marker has no content', () => {
    expect(marked.parse('> [!NOTE]')).toContain('<blockquote>');
  });
});
