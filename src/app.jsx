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
    maxTemp: '#FFCCCC',       // light red
    minTemp: '#CCE5FF',       // light blue
    avgTemp: '#CCFFCC',       // light green
    precipitation: '#FFF0B3', // light yellow
    wind: '#E6CCFF',          // light purple
    sunshine: '#FFD9B3'       // light orange
  };

  return (
    <div
      style={{
        padding: '20px',
        backgroundColor: 'white',
        color: 'black',
        border: '5px solid black',
        minHeight: '100vh'
      }}
    >
      <h1 style={{ textAlign: 'center' }}>Dhaka Weather 2024</h1>

      {!weather ? (
        <p>Loading...</p>
      ) : (
        <table
          style={{
            border: '2px solid black',
            borderCollapse: 'collapse',
            width: '100%',
            textAlign: 'center',
            color: 'black'
          }}
        >
          <thead>
            <tr>
              <th style={{ border: '1px solid black', padding: '8px' }}>Date</th>
              <th style={{ border: '1px solid black', padding: '8px', backgroundColor: columnColors.maxTemp }}>Max Temp (°C)</th>
              <th style={{ border: '1px solid black', padding: '8px', backgroundColor: columnColors.minTemp }}>Min Temp (°C)</th>
              <th style={{ border: '1px solid black', padding: '8px', backgroundColor: columnColors.avgTemp }}>Avg Temp (°C)</th>
              <th style={{ border: '1px solid black', padding: '8px', backgroundColor: columnColors.precipitation }}>Rain (mm)</th>
              <th style={{ border: '1px solid black', padding: '8px', backgroundColor: columnColors.wind }}>Max Wind Speed (m/s)</th>
              <th style={{ border: '1px solid black', padding: '8px', backgroundColor: columnColors.sunshine }}>Sunshine Duration (hours)</th>
            </tr>
          </thead>
          <tbody>
            {weather.daily.time.map((date, index) => {
              const maxTemp = weather.daily.temperature_2m_max[index];
              const minTemp = weather.daily.temperature_2m_min[index];
              const avgTemp = ((maxTemp + minTemp) / 2).toFixed(1);

              return (
                <tr key={date}>
                  <td style={{ border: '1px solid black', padding: '6px' }}>{date}</td>
                  <td style={{ border: '1px solid black', padding: '6px', backgroundColor: columnColors.maxTemp }}>{maxTemp}</td>
                  <td style={{ border: '1px solid black', padding: '6px', backgroundColor: columnColors.minTemp }}>{minTemp}</td>
                  <td style={{ border: '1px solid black', padding: '6px', backgroundColor: columnColors.avgTemp }}>{avgTemp}</td>
                  <td style={{ border: '1px solid black', padding: '6px', backgroundColor: columnColors.precipitation }}>
                    {weather.daily.precipitation_sum[index]}
                  </td>
                  <td style={{ border: '1px solid black', padding: '6px', backgroundColor: columnColors.wind }}>
                    {weather.daily.wind_speed_10m_max[index]}
                  </td>
                  <td style={{ border: '1px solid black', padding: '6px', backgroundColor: columnColors.sunshine }}>
                    {(weather.daily.sunshine_duration[index] / 3600).toFixed(1)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
