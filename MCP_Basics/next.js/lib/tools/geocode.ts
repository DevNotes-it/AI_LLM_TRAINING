import { ToolError } from './errors';
import { fetchJson } from './fetch';
import { logToolCall } from './logger';
import { GeocodeInput, GeocodeOutput, GeocodeOutputSchema } from './types';

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  importance?: number;
}

export async function geocode(input: GeocodeInput): Promise<GeocodeOutput> {
  logToolCall('geocode', 'start', { input });
  const q = encodeURIComponent(`${input.city}, ${input.country}`);
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${q}&limit=5&addressdetails=0`;
  const { data } = await fetchJson<NominatimResult[]>(url, {
    headers: { 'Accept-Language': 'en' },
    retries: 2,
  });

  if (!Array.isArray(data) || data.length === 0) {
    throw new ToolError('NOT_FOUND', 'Location not found', 404);
  }

  // Pick result with highest importance
  const best = data.slice().sort((a, b) => (b.importance || 0) - (a.importance || 0))[0];
  const latitude = parseFloat(best.lat);
  const longitude = parseFloat(best.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new ToolError('UPSTREAM', 'Invalid coordinates returned', 502, best);
  }
  const result: GeocodeOutput = {
    latitude,
    longitude,
    resolvedName: best.display_name,
    source: 'nominatim',
  };
  // Defensive validation
  GeocodeOutputSchema.parse(result);
  logToolCall('geocode', 'success', { result });
  return result;
}
