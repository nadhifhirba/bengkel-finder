import ShopFinder from '@/components/ShopFinder';
import WeatherBoard from '@/components/WeatherBoard';
import { getBengkel } from '@/lib/db';
import { getBmkgWeather } from '@/lib/bmkg';

const JAKARTA_MAPS = 'https://www.google.com/maps/search/bengkel+terdekat+jakarta';

export default async function Home() {
  const [bengkels, weather] = await Promise.all([getBengkel(), getBmkgWeather()]);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="display hero-title">
          <span className="rise">
            <span>Bengkel yang siap</span>
          </span>
          <span className="rise">
            <span>waktu motormu mogok.</span>
          </span>
        </h1>
      </section>

      <section id="daftar" className="listing" aria-label="Daftar bengkel">
        {bengkels.length > 0 ? (
          <>
            <ShopFinder shops={bengkels} />
            <WeatherBoard weather={weather} />
          </>
        ) : (
          <div className="empty">
            <p>Daftar bengkel masih kosong</p>
            <span>Belum ada bengkel yang terdaftar. Coba buka lagi nanti.</span>
            <a className="link-line" href={JAKARTA_MAPS} target="_blank" rel="noreferrer">
              Cari lewat peta Jakarta
            </a>
          </div>
        )}
      </section>
    </>
  );
}
