import type { BmkgWeather } from '@/lib/bmkg';

export default function WeatherBoard({ weather }: { weather: BmkgWeather }) {
  const days = weather.forecasts.slice(0, 3);

  return (
    <section id="cuaca" className="weather" aria-label="Cuaca Jakarta">
      <h2 className="weather-title">Cuaca Jakarta</h2>
      <p className="weather-line">
        <span role="status">{weather.status || 'Prakiraan belum terbaca'}</span>
        {days.map((day, i) => (
          <span key={`${day.label}-${i}`} className="weather-day">
            {day.label}&nbsp;{day.temperature}&nbsp;{day.icon.toLowerCase()}
          </span>
        ))}
      </p>
      <a className="weather-link" href="https://weather.bmkg.go.id/" target="_blank" rel="noreferrer">
        Prakiraan lengkap di BMKG
      </a>
    </section>
  );
}
