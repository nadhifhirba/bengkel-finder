import type { BmkgWeather } from '@/lib/bmkg';

export default function WeatherBoard({ weather }: { weather: BmkgWeather }) {
  const days = weather.forecasts.slice(0, 3);

  return (
    <section id="cuaca" className="weather" aria-label="Cuaca Jakarta">
      <p className="weather-line">
        <strong>Langit Jakarta</strong>
        <span role="status">{weather.status || 'Prakiraan belum terbaca'}</span>
        {days.map((day) => (
          <span key={day.label} className="weather-day">
            {day.label} {day.temperature} {day.icon.toLowerCase()}
          </span>
        ))}
      </p>
      <a className="weather-link" href="https://weather.bmkg.go.id/" target="_blank" rel="noreferrer">
        Buka BMKG
      </a>
    </section>
  );
}
