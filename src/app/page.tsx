import ShopFinder from '@/components/ShopFinder';
import WeatherBoard from '@/components/WeatherBoard';
import { getBengkel } from '@/lib/db';
import { getBmkgWeather } from '@/lib/bmkg';

const JAKARTA_MAPS = 'https://www.google.com/maps/search/bengkel+terdekat+jakarta';

export default async function Home() {
  const [bengkels, weather] = await Promise.all([getBengkel(), getBmkgWeather()]);

  if (bengkels.length === 0) {
    return (
      <section className="hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="mega">
          Dinding papan masih kosong.
        </h1>
        <div className="empty">
          <p>Belum ada bengkel yang terdaftar</p>
          <span>Coba buka lagi nanti.</span>
          <a className="act act-ink" href={JAKARTA_MAPS} target="_blank" rel="noreferrer">
            <span>Cari lewat peta Jakarta</span>
            <i aria-hidden="true">↗</i>
          </a>
        </div>
      </section>
    );
  }

  return (
    <>
      <ShopFinder shops={bengkels} />
      <WeatherBoard weather={weather} />
    </>
  );
}
