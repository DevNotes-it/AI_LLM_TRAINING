import { z } from 'zod';
import { cloudCover } from '../tools/cloudCover';
import { geocode } from '../tools/geocode';
import { mdToHtml } from '../tools/mdToHtml';
import { CloudCoverInputSchema, GeocodeInputSchema, MarkdownToHtmlInputSchema, ToolName } from '../tools/types';

// Documentation reference: https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling

export interface ToolDef<TName extends ToolName = ToolName> {
  name: TName;
  description: string;
  schema: z.ZodTypeAny;
  run: (input: any) => Promise<unknown>;
}

export const toolRegistry: Record<ToolName, ToolDef> = {
  geocode: {
    name: 'geocode',
    description: 'Get latitude and longitude for a city and country.',
    schema: GeocodeInputSchema,
    run: geocode as any,
  },
  cloudCover: {
    name: 'cloudCover',
    description: 'Get cloud cover percentage for coordinates.',
    schema: CloudCoverInputSchema,
    run: cloudCover as any,
  },
  mdToHtml: {
    name: 'mdToHtml',
    description: 'Convert Markdown text to HTML.',
    schema: MarkdownToHtmlInputSchema,
    run: mdToHtml as any,
  },
};

export type DetectedToolCall = { tool: ToolName; input: Record<string, unknown> };

export function listToolPrompts(): string {
  return Object.values(toolRegistry)
    .map(t => `- ${t.name}: ${t.description} Input JSON schema keys: ${Object.keys((t.schema as any).shape || {}).join(', ')}`)
    .join('\n');
}
