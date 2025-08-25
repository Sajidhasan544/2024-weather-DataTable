import { useState, useEffect } from 'preact/hooks';
import './app.css';

export function App() {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    fetch(
      'https://archive-api.open-meteo.com/v1/archive?latitude=23.8093&longitude=90.3609&start_date=2024-01-01&end_date=2024-12-31&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,sunshine_duration&timezone=Asia%2FDhaka'
    )
      .then(res => res.json())
      .then(data => setWeather(data))
      .catch(err => console.error('Error fetching weather:', err));
  }, []);

  const columnColors = {
    maxTemp: 'bg-red-200',
    minTemp: 'bg-blue-200',
    avgTemp: 'bg-green-200',
    precipitation: 'bg-yellow-200',
    wind: 'bg-purple-200',
    sunshine: 'bg-orange-200'
  };

  return (
    <div className="min-h-screen p-6 bg-white text-black border-4 border-black">
      <h1 className="text-3xl font-bold text-center mb-2">Dhaka Weather 2024</h1>
      <h2 className="text-xl font-semibold mb-8 text-center">Developed By: MD. Sajid Hasan</h2>

      {!weather ? (
        <p>Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border-2 border-black text-center text-black">
            <thead>
              <tr>
                <th className="border border-black px-3 py-2">Date</th>
                <th className={`border border-black px-3 py-2 ${columnColors.maxTemp}`}>Max Temp (°C)</th>
                <th className={`border border-black px-3 py-2 ${columnColors.minTemp}`}>Min Temp (°C)</th>
                <th className={`border border-black px-3 py-2 ${columnColors.avgTemp}`}>Avg Temp (°C)</th>
                <th className={`border border-black px-3 py-2 ${columnColors.precipitation}`}>Rain (mm)</th>
                <th className={`border border-black px-3 py-2 ${columnColors.wind}`}>Max Wind Speed (m/s)</th>
                <th className={`border border-black px-3 py-2 ${columnColors.sunshine}`}>Sunshine Duration (hours)</th>
              </tr>
            </thead>
            <tbody>
              {weather.daily.time.map((date, index) => {
                const maxTemp = weather.daily.temperature_2m_max[index];
                const minTemp = weather.daily.temperature_2m_min[index];
                const avgTemp = ((maxTemp + minTemp) / 2).toFixed(1);
                const sunshineHours = (weather.daily.sunshine_duration[index] / 3600).toFixed(1);

                return (
                  <tr key={date}>
                    <td className="border border-black px-2 py-1">{date}</td>
                    <td className={`border border-black px-2 py-1 ${columnColors.maxTemp}`}>{maxTemp}</td>
                    <td className={`border border-black px-2 py-1 ${columnColors.minTemp}`}>{minTemp}</td>
                    <td className={`border border-black px-2 py-1 ${columnColors.avgTemp}`}>{avgTemp}</td>
                    <td className={`border border-black px-2 py-1 ${columnColors.precipitation}`}>{weather.daily.precipitation_sum[index]}</td>
                    <td className={`border border-black px-2 py-1 ${columnColors.wind}`}>{weather.daily.wind_speed_10m_max[index]}</td>
                    <td className={`border border-black px-2 py-1 ${columnColors.sunshine}`}>{sunshineHours}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
