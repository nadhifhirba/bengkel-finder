import type { BmkgWeather } from '@/lib/bmkg';

export default function WeatherBoard({ weather }: { weather: BmkgWeather }) {
  const days = weather.forecasts.slice(0, 3);

  return (
    <section id="cuaca" className="weather" aria-label="Cuaca Jakarta">
      <h2 className="weather-title">Langit Jakarta</h2>
      <p className="weather-line">
        <span role="status">{weather.status || 'Prakiraan belum terbaca'}</span>
        {days.map((day) => (
          <span key={day.label} className="weather-day">
            {day.label}&nbsp;{day.temperature}&nbsp;{day.icon.toLowerCase()}
          </span>
        ))}
      </p>
      <a className="act act-ink" href="https://weather.bmkg.go.id/" target="_blank" rel="noreferrer">
        <span>Buka BMKG</span>
        <i aria-hidden="true">↗</i>
      </a>
    </section>
  );
}
