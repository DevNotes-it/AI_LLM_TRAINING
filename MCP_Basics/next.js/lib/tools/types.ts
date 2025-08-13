import { z } from 'zod';

// Utility to collapse internal whitespace
const collapse = (s: string) => s.replace(/\s+/g, ' ').trim();
const CITY_COUNTRY_REGEX = /^[\p{L}\p{M} .,'-]{1,80}$/u; // letters + marks + basic punctuation

// Configure limits via env with safe defaults
const MAX_MD_CHARS = (() => {
  const raw = process.env.MAX_MD_CHARS;
  const n = raw ? parseInt(raw, 10) : 20000;
  return Number.isFinite(n) && n > 0 ? Math.min(n, 200_000) : 20000;
})();

// Shared input schemas
export const GeocodeInputSchema = z.object({
  city: z
    .string()
    .min(1, 'city is required')
    .transform(collapse)
    .refine((v) => CITY_COUNTRY_REGEX.test(v), 'city has invalid characters'),
  country: z
    .string()
    .min(1, 'country is required')
    .transform(collapse)
    .refine((v) => CITY_COUNTRY_REGEX.test(v), 'country has invalid characters')
});

export const GeocodeOutputSchema = z.object({
  latitude: z.number().finite(),
  longitude: z.number().finite(),
  resolvedName: z.string(),
  source: z.literal('nominatim')
});

const DatetimeSchema = z
  .union([z.string().datetime({ offset: true }), z.literal('now')])
  .optional()
  .transform((v) => (v === 'now' ? undefined : v));

export const CloudCoverInputSchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  datetime: DatetimeSchema
});

export const CloudCoverOutputSchema = z.object({
  cloudCoverPct: z.number().min(0).max(100),
  at: z.string().datetime({ offset: true }),
  source: z.literal('open-meteo')
});

export const MarkdownToHtmlInputSchema = z.object({
  markdown: z
    .string()
    .min(1, 'markdown is required')
    .max(MAX_MD_CHARS, `markdown too large (>${MAX_MD_CHARS} chars)`)
});

export const MarkdownToHtmlOutputSchema = z.object({
  html: z.string().min(0)
});

// TypeScript types
export type GeocodeInput = z.infer<typeof GeocodeInputSchema>;
export type GeocodeOutput = z.infer<typeof GeocodeOutputSchema>;
export type CloudCoverInput = z.infer<typeof CloudCoverInputSchema>;
export type CloudCoverOutput = z.infer<typeof CloudCoverOutputSchema>;
export type MarkdownToHtmlInput = z.infer<typeof MarkdownToHtmlInputSchema>;
export type MarkdownToHtmlOutput = z.infer<typeof MarkdownToHtmlOutputSchema>;

export type ToolName = 'geocode' | 'cloudCover' | 'mdToHtml';
