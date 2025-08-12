import { marked } from 'marked';
import { logToolCall } from './logger';
import { MarkdownToHtmlInput, MarkdownToHtmlOutput, MarkdownToHtmlOutputSchema } from './types';

export async function mdToHtml(input: MarkdownToHtmlInput): Promise<MarkdownToHtmlOutput> {
  logToolCall('mdToHtml', 'start', { size: input.markdown.length });
  // Basic conversion. Security note: assumes trusted markdown; sanitize before untrusted rendering.
  const html = marked.parse(input.markdown, { async: false });
  const result: MarkdownToHtmlOutput = { html: typeof html === 'string' ? html : String(html) };
  MarkdownToHtmlOutputSchema.parse(result);
  logToolCall('mdToHtml', 'success', { outputLength: result.html.length });
  return result;
}
