import type { BmkgWeather } from '@/lib/bmkg';

export default function WeatherBoard({ weather }: { weather: BmkgWeather }) {
  return (
    <section id="cuaca" className="weather" aria-labelledby="cuaca-title">
      <div className="weather-main">
        <h2 id="cuaca-title" className="display">
          Langit Jakarta
        </h2>
        <p className="weather-status" role="status">
          {weather.status || 'Prakiraan belum terbaca'}
        </p>
        <p className="weather-hint">{weather.rainHint}</p>
      </div>
      {weather.forecasts.length > 0 ? (
        <ul className="forecast" aria-label="Prakiraan tiga hari">
          {weather.forecasts.slice(0, 3).map((forecast) => (
            <li key={forecast.label}>
              <span className="fc-day">{forecast.label}</span>
              <span className="fc-temp">{forecast.temperature}</span>
              <span className="fc-cond">{forecast.icon}</span>
              <span className="fc-hum">Kelembapan {forecast.humidity}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="weather-source">
        Sumber {weather.source}.
        <a className="weather-link" href="https://weather.bmkg.go.id/" target="_blank" rel="noreferrer">
          Buka BMKG
        </a>
      </p>
    </section>
  );
}
