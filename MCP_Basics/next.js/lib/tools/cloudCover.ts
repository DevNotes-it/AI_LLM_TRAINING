import { ToolError } from './errors';
import { fetchJson } from './fetch';
import { logToolCall } from './logger';
import { CloudCoverInput, CloudCoverOutput, CloudCoverOutputSchema } from './types';

interface OpenMeteoResponse {
  hourly?: {
    time?: string[];
    cloudcover?: number[];
  };
}

export async function cloudCover(input: CloudCoverInput): Promise<CloudCoverOutput> {
  logToolCall('cloudCover', 'start', { input });
  const base = 'https://api.open-meteo.com/v1/forecast';
  const params = new URLSearchParams({
    latitude: String(input.latitude),
    longitude: String(input.longitude),
    hourly: 'cloudcover',
    timezone: 'UTC',
  });
  const url = `${base}?${params.toString()}`;
  const { data } = await fetchJson<OpenMeteoResponse>(url, { retries: 2 });

  const times = data.hourly?.time;
  const values = data.hourly?.cloudcover;
  if (!times || !values || times.length !== values.length || times.length === 0) {
    throw new ToolError('UPSTREAM', 'Malformed cloud cover data', 502, data);
  }

  // Determine target time
  const targetIso = chooseTargetHour(times, input.datetime);
  if (!targetIso) {
    throw new ToolError('NOT_FOUND', 'Requested time not available', 404);
  }
  const idx = times.indexOf(targetIso);
  if (idx === -1) {
    throw new ToolError('NOT_FOUND', 'Hour not found', 404);
  }
  const cloudCoverPct = values[idx];
  if (!Number.isFinite(cloudCoverPct)) {
    throw new ToolError('UPSTREAM', 'Invalid cloud cover value', 502, { idx, value: cloudCoverPct });
  }
  const result: CloudCoverOutput = { cloudCoverPct, at: new Date(targetIso + 'Z').toISOString(), source: 'open-meteo' };
  CloudCoverOutputSchema.parse(result);
  logToolCall('cloudCover', 'success', { result });
  return result;
}

function chooseTargetHour(times: string[], datetime?: string): string | null {
  // times are like 'YYYY-MM-DDTHH:MM'
  if (datetime) {
    const d = new Date(datetime);
    if (isNaN(d.getTime())) return null;
    const hour = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours()));
    const hourStr = hour.toISOString().slice(0, 16); // 'YYYY-MM-DDTHH:MM'
    if (times.includes(hourStr)) return hourStr;
    // find closest within ±3h
    let closest: { t: string; diff: number } | null = null;
    for (const t of times) {
      const td = new Date(t + 'Z');
      const diffH = Math.abs(td.getTime() - hour.getTime()) / 3600000;
      if (diffH <= 3 && (!closest || diffH < closest.diff)) closest = { t, diff: diffH };
    }
    return closest?.t || null;
  }
  // default: nearest to now
  const now = new Date();
  let closest: { t: string; diff: number } | null = null;
  for (const t of times) {
    const td = new Date(t + 'Z');
    const diff = Math.abs(td.getTime() - now.getTime());
    if (!closest || diff < closest.diff) closest = { t, diff };
  }
  return closest?.t || null;
}
