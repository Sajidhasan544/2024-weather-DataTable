import { DEFAULT_PARAMS } from './constants.js';

export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function fetchWithRetry(url, opts = {}, retries = 3) {
    let attempt = 0;
    let delay = 1000;
    while (attempt <= retries) {
        try {
            const res = await fetch(url, opts);
            if (res.status === 429) {
                const ra = res.headers.get('Retry-After');
                const wait = ra ? Number(ra) * 1000 : delay;
                await sleep(wait);
                attempt += 1;
                delay *= 2;
                continue;
            }
            if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
            return await res.json();
        } catch (e) {
            if (attempt >= retries) throw e;
            attempt += 1;
            await sleep(delay);
            delay *= 2;
        }
    }
    throw new Error('Exceeded retries');
}

export const buildUrl = ({ fields, start_date, end_date }) => {
    if (!fields || fields.length === 0) return null;
    const params = new URLSearchParams({
        latitude: DEFAULT_PARAMS.latitude,
        longitude: DEFAULT_PARAMS.longitude,
        start_date,
        end_date,
        daily: fields.join(','),
        timezone: DEFAULT_PARAMS.timezone,
    });
    return `https://archive-api.open-meteo.com/v1/archive?${params.toString()}`;
};

export function mergeResponses(responses) {
    if (!responses || responses.length === 0) return null;
    const base = responses[0];
    const merged = { ...base, daily: { time: base.daily.time.slice() } };
    for (const resp of responses) {
        if (!resp || !resp.daily) continue;
        const t1 = JSON.stringify(merged.daily.time);
        const t2 = JSON.stringify(resp.daily.time);
        if (t1 !== t2) throw new Error('Mismatched time arrays between chunked responses');
        Object.keys(resp.daily).forEach(k => {
            if (k === 'time') return;
            merged.daily[k] = resp.daily[k];
        });
    }
    return merged;
}

export function downloadCSV(weatherData, fields, sDate, eDate) {
    if (!weatherData || !weatherData.daily) return;
    const rows = [];
    const header = ['date', ...fields];
    rows.push(header.join(','));
    weatherData.daily.time.forEach((date, idx) => {
        const row = [date, ...fields.map(f => {
            const v = weatherData.daily[f] ? weatherData.daily[f][idx] : '';
            const out = (f.endsWith('_duration') || f === 'daylight_duration' || f === 'sunshine_duration') && v ? (v / 3600).toFixed(2) : v;
            return typeof out === 'string' ? `"${out}"` : out;
        })];
        rows.push(row.join(','));
    });
    const csv = rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weather_${sDate}_to_${eDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

export function formatValue(field, raw) {
    if (raw === null || raw === undefined || raw === '') return '';
    let v = raw;
    if ((field.endsWith('_duration') || field === 'daylight_duration' || field === 'sunshine_duration') && v) v = (v / 3600).toFixed(2) + ' h';
    if (typeof v === 'number') v = Number.isInteger(v) ? v : v.toFixed(2);
    return v;
}
