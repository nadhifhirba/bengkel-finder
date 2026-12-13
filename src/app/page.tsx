import ShopFinder from '@/components/ShopFinder';
import WeatherBoard from '@/components/WeatherBoard';
import { getBengkel } from '@/lib/db';
import { getBmkgWeather } from '@/lib/bmkg';

export const dynamic = 'force-dynamic';

const JAKARTA_MAPS = 'https://www.google.com/maps/search/bengkel+terdekat+jakarta';

export default async function Home() {
  const [bengkels, weather] = await Promise.all([getBengkel(), getBmkgWeather()]);
  // Rendered once per request (force-dynamic), so the first paint shows real open/closed state.
  // eslint-disable-next-line react-hooks/purity
  const serverNow = Date.now();

  if (bengkels.length === 0) {
    return (
      <section className="hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="mega">
          Belum ada bengkel di daftar.
        </h1>
        <div className="empty">
          <p>Belum ada bengkel yang terdaftar</p>
          <span>Coba buka lagi nanti.</span>
          <a className="act act-ink" href={JAKARTA_MAPS} target="_blank" rel="noreferrer">
            <i aria-hidden="true">↗</i>
            <span>Cari lewat peta Jakarta</span>
          </a>
        </div>
      </section>
    );
  }

  return (
    <>
      <ShopFinder
        shops={bengkels}
        serverNow={serverNow}
        aside={<WeatherBoard weather={weather} id="cuaca" className="weather-wide" />}
        after={<WeatherBoard weather={weather} id="cuaca-bawah" className="weather-narrow" />}
      />
    </>
  );
}
