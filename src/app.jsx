import { useState, useEffect } from 'preact/hooks';
import './app.css';

const DAILY_FIELDS = [
  'temperature_2m_max',
  'temperature_2m_min',
  'temperature_2m_mean',
  'apparent_temperature_max',
  'apparent_temperature_min',
  'apparent_temperature_mean',
  'relative_humidity_2m_max',
  'relative_humidity_2m_min',
  'relative_humidity_2m_mean',
  'dew_point_2m_max',
  'dew_point_2m_min',
  'dew_point_2m_mean',
  'precipitation_sum',
  'rain_sum',
  'showers_sum',
  'snowfall_sum',
  'precipitation_hours',
  'cloud_cover_max',
  'cloud_cover_min',
  'cloud_cover_mean',
  'wind_speed_10m_max',
  'wind_speed_10m_min',
  'wind_speed_10m_mean',
  'wind_gusts_10m_max',
  'wind_direction_10m_dominant',
  'pressure_msl_max',
  'pressure_msl_min',
  'pressure_msl_mean',
  'surface_pressure_max',
  'surface_pressure_min',
  'surface_pressure_mean',
  'visibility_max',
  'visibility_min',
  'visibility_mean',
  'sunshine_duration',
  'shortwave_radiation_sum',
  'uv_index_max',
  'uv_index_clear_sky_max',
  'soil_temperature_0_to_7cm_mean',
  'soil_temperature_7_to_28cm_mean',
  'soil_temperature_28_to_100cm_mean',
  'soil_moisture_0_to_7cm_mean',
  'soil_moisture_7_to_28cm_mean',
  'soil_moisture_28_to_100cm_mean',
  'et0_fao_evapotranspiration',
  'daylight_duration',
  'weather_code',
];

const DEFAULT_PARAMS = {
  latitude: '23.8093',
  longitude: '90.3609',
  timezone: 'Asia/Dhaka',
};

export function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [selectedFields, setSelectedFields] = useState(() => DAILY_FIELDS.slice());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(31);

  const PRESETS = {
    Basic: ['temperature_2m_max', 'temperature_2m_min', 'precipitation_sum', 'wind_speed_10m_max', 'sunshine_duration'],
    Temperature: ['temperature_2m_max', 'temperature_2m_min', 'temperature_2m_mean', 'apparent_temperature_max', 'apparent_temperature_min'],
    All: DAILY_FIELDS.slice(),
  };

  // persist controls
  useEffect(() => {
    try {
      const saved = localStorage.getItem('weather_controls');
      if (saved) {
        const obj = JSON.parse(saved);
        if (obj.startDate) setStartDate(obj.startDate);
        if (obj.endDate) setEndDate(obj.endDate);
        if (obj.selectedFields) setSelectedFields(obj.selectedFields);
        if (obj.pageSize) setPageSize(obj.pageSize);
      }
    } catch (e) { }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('weather_controls', JSON.stringify({ startDate, endDate, selectedFields, pageSize }));
    } catch (e) { }
  }, [startDate, endDate, selectedFields, pageSize]);

  useEffect(() => {
    fetchWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildUrl = () => {
    if (!selectedFields || selectedFields.length === 0) return null;
    const daily = selectedFields.join(',');
    const params = new URLSearchParams({
      latitude: DEFAULT_PARAMS.latitude,
      longitude: DEFAULT_PARAMS.longitude,
      start_date: startDate,
      end_date: endDate,
      daily,
      timezone: DEFAULT_PARAMS.timezone,
    });
    return `https://archive-api.open-meteo.com/v1/archive?${params.toString()}`;
  };

  async function fetchWeather() {
    const url = buildUrl();
    if (!url) {
      setError('Please select at least one field');
      return;
    }
    setPage(1);
    setLoading(true);
    setError(null);
    setWeather(null);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
      const data = await res.json();
      setWeather(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function downloadCSV() {
    if (!weather || !weather.daily) return;
    const rows = [];
    const header = ['date', ...selectedFields];
    rows.push(header.join(','));
    weather.daily.time.forEach((date, idx) => {
      const row = [date, ...selectedFields.map(f => {
        let v = weather.daily[f] ? weather.daily[f][idx] : '';
        if ((f.endsWith('_duration') || f === 'daylight_duration' || f === 'sunshine_duration') && v) v = (v / 3600).toFixed(2);
        return typeof v === 'string' ? `"${v}"` : v;
      })];
      rows.push(row.join(','));
    });
    const csv = rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weather_${startDate}_to_${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalRows = weather && weather.daily ? weather.daily.time.length : 0;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const pageStart = (page - 1) * pageSize;
  const pageEnd = pageStart + pageSize;

  const columnColors = {
    sunshine_duration: 'bg-orange-200',
    precipitation_sum: 'bg-yellow-200',
    wind_speed_10m_max: 'bg-purple-200',
    temperature_2m_max: 'bg-red-200',
    temperature_2m_min: 'bg-blue-200',
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50 text-gray-900">
      <div className="app-container">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <img src="/sajid.png" alt="profile" className="w-11 h-11 rounded" />
            <div>
              <h1 className="text-2xl font-semibold">Dhaka Weather — 2024</h1>
              <div className="text-sm muted">Daily archive viewer · Developed by MD. Sajid Hasan</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm muted">Data source: Open‑Meteo archive API</div>
            <ThemeToggle />
          </div>
        </header>

        <section className="controls-card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="flex gap-3 items-end">
              <div>
                <label className="block text-sm text-gray-700">Start date</label>
                <input type="date" value={startDate} onInput={e => setStartDate(e.target.value)} max={today} className="border rounded px-2 py-1" />
              </div>
              <div>
                <label className="block text-sm text-gray-700">End date</label>
                <input type="date" value={endDate} onInput={e => setEndDate(e.target.value)} max={today} className="border rounded px-2 py-1" />
              </div>
              <div>
                <button onClick={fetchWeather} className="btn btn-primary">Fetch</button>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-700">Select fields to include</div>
                <div className="text-sm muted">{selectedFields.length} selected</div>
              </div>
              <div className="field-list grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-auto p-2 bg-gray-50 rounded">
                <div className="col-span-2 md:col-auto flex gap-2 items-center">
                  <button onClick={() => setSelectedFields(DAILY_FIELDS.slice())} className="btn btn-sm btn-ghost">Select all</button>
                  <button onClick={() => setSelectedFields([])} className="btn btn-sm btn-ghost">Clear</button>
                  <div className="ml-2 flex gap-2">
                    {Object.keys(PRESETS).map(k => (
                      <button key={k} onClick={() => setSelectedFields(PRESETS[k])} className="btn btn-sm btn-ghost">{k}</button>
                    ))}
                  </div>
                </div>
                {DAILY_FIELDS.map(field => (
                  <label key={field} className="flex items-center gap-2">
                    <input type="checkbox" checked={selectedFields.includes(field)} onChange={() => setSelectedFields(prev => prev.includes(field) ? prev.filter(f => f !== field) : [...prev, field])} />
                    <span className="text-xs">{field.replace(/_/g, ' ')}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>

        {error && <div className="mb-4 text-red-600">Error: {error}</div>}

        <section className="table-wrapper">
          {loading && <div className="py-6 text-center">Loading...</div>}

          {!weather || !weather.daily ? (
            <div className="py-6 text-center muted">No data yet. Choose a date range and fields, then click Fetch.</div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <button onClick={downloadCSV} className="btn btn-sm btn-ghost">Download CSV</button>
                  <div className="pill">{totalRows} rows</div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm muted">Rows</label>
                  <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} className="border rounded px-2 py-1">
                    <option value={10}>10</option>
                    <option value={31}>31</option>
                    <option value={90}>90</option>
                    <option value={totalRows}>All</option>
                  </select>
                  <div className="text-sm muted">Page</div>
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} className="btn btn-sm btn-ghost">Prev</button>
                  <div className="pill">{page} / {totalPages}</div>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="btn btn-sm btn-ghost">Next</button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full table-auto border-collapse">
                  <thead className="bg-white shadow-sm">
                    <tr>
                      <th className="sticky top-0 text-left px-3 py-2 border-b">Date</th>
                      {selectedFields.map(field => (
                        <th key={field} className={`sticky top-0 text-left px-3 py-2 border-b ${columnColors[field] || ''}`}>{field.replace(/_/g, ' ')}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {weather.daily.time.slice(pageStart, pageEnd).map((date, idx) => {
                      const index = pageStart + idx;
                      return (
                        <tr key={date} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-3 py-2 align-top border-b">{date}</td>
                          {selectedFields.map(field => {
                            let value = weather.daily[field] ? weather.daily[field][index] : '';
                            if ((field.endsWith('_duration') || field === 'daylight_duration' || field === 'sunshine_duration') && value)
                              value = (value / 3600).toFixed(2) + ' h';
                            if (typeof value === 'number') value = Number.isInteger(value) ? value : value.toFixed(2);
                            return (
                              <td key={field} className="px-3 py-2 align-top border-b">{value}</td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        <footer className="mt-6 text-sm muted text-center">Built with Open‑Meteo · Data shown is archival daily aggregates</footer>
      </div>
    </div>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (e) { return 'light'; }
  });

  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
      localStorage.setItem('theme', theme);
    } catch (e) { }
  }, [theme]);

  return (
    <button onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} className="btn btn-sm btn-ghost">
      {theme === 'dark' ? 'Light' : 'Dark'} mode
    </button>
  );
}