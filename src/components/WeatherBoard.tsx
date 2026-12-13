import type { BmkgWeather } from '@/lib/bmkg';

const COUNT = ['nol', 'satu', 'dua', 'tiga', 'empat'];

function degrees(value: string) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : null;
}

function tempRange(values: string[]) {
  const temps = values.map(degrees).filter((n): n is number => n !== null);
  if (temps.length === 0) return null;
  const low = Math.min(...temps);
  const high = Math.max(...temps);
  return low === high ? `sekitar ${high}°` : `${low}° sampai ${high}°`;
}

export default function WeatherBoard({ weather, id, className = '' }: { weather: BmkgWeather; id: string; className?: string }) {
  const days = weather.forecasts.slice(0, 3);
  const same = days.length > 1 && days.every((day) => day.icon.toLowerCase() === days[0].icon.toLowerCase());
  const titleId = `${id}-judul`;

  return (
    <section id={id} className={`weather ${className}`.trim()} aria-labelledby={titleId}>
      <h2 id={titleId} className="weather-title">
        Cuaca Jakarta
      </h2>
      {days.length === 0 ? (
        <p className="weather-sum">Prakiraan belum terbaca. Lihat langit sebelum berangkat.</p>
      ) : same ? (
        <p className="weather-sum">
          <strong>{days[0].icon}</strong> {COUNT[days.length] ?? days.length} hari ke depan,{' '}
          {tempRange(days.map((day) => day.temperature)) ?? 'suhu belum terbaca'}.
          <span className="weather-span">
            {days[0].label} sampai {days[days.length - 1].label}
          </span>
        </p>
      ) : (
        <ul className="weather-days">
          {days.map((day, i) => (
            <li key={`${day.label}-${i}`}>
              <span className="weather-day">{day.label}</span>
              <strong className="weather-temp">{day.temperature}</strong>
              <span className="weather-cond">{day.icon}</span>
            </li>
          ))}
        </ul>
      )}
      {days.length > 0 && weather.rainHint ? <p className="weather-hint">{weather.rainHint}</p> : null}
      <a className="weather-link" href="https://weather.bmkg.go.id/" target="_blank" rel="noreferrer">
        Prakiraan lengkap di BMKG
      </a>
    </section>
  );
}
