import { tool } from 'ai';

import { cloudCover } from '../tools/cloudCover';
import { geocode } from '../tools/geocode';
import { mdToHtml } from '../tools/mdToHtml';

import {
  CloudCoverInputSchema,
  GeocodeInputSchema,
  MarkdownToHtmlInputSchema
} from '../tools/types';

export const tools = {
  geocode: tool({
    description: 'Get latitude and longitude for a city and country.',
    parameters: GeocodeInputSchema,
    execute: geocode
  }),
  cloudCover: tool({
    description:
      'Get cloud cover percentage for coordinates. If you don`t have coordinates, just location name, you need first to use different tool to get those coordinates',
    parameters: CloudCoverInputSchema,
    execute: cloudCover
  }),
  mdToHtml: tool({
    description: 'Convert Markdown text to HTML.',
    parameters: MarkdownToHtmlInputSchema,
    execute: mdToHtml
  })
};
