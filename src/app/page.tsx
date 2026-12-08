import BengkelCard from '@/components/BengkelCard';
import EmergencyButton from '@/components/EmergencyButton';
import WeatherBoard from '@/components/WeatherBoard';
import { getBengkel } from '@/lib/db';
import { getBmkgWeather } from '@/lib/bmkg';
import { contactHref, waHref } from '@/lib/links';

const JAKARTA_MAPS = 'https://www.google.com/maps/search/bengkel+terdekat+jakarta';

export default async function Home() {
  const [bengkels, weather] = await Promise.all([getBengkel(), getBmkgWeather()]);
  const emergency = bengkels.find((shop) => shop.is_emergency_ready) ?? bengkels[0];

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
        <div className="hero-body">
          <div>
            <p className="hero-lede">
              Bengkel Jakarta dengan WhatsApp dan rute peta. Yang jaga darurat di atas.
            </p>
            <div className="hero-actions">
              {emergency ? (
                <EmergencyButton
                  href={contactHref(emergency)}
                  label={waHref(emergency) ? 'Chat bengkel yang jaga' : 'Buka peta bengkel yang jaga'}
                />
              ) : null}
              <a className="link-line" href="#daftar">
                Lihat daftar bengkel
              </a>
            </div>
          </div>
          {emergency ? <BengkelCard shop={emergency} featured /> : null}
        </div>
      </section>

      <WeatherBoard weather={weather} />

      <section id="daftar" className="listing" aria-labelledby="daftar-title">
        <div className="section-head">
          <h2 id="daftar-title">Yang jaga darurat, duluan</h2>
          <p>Sisanya urut nama. Tombol rute membuka peta.</p>
          <span className="section-count">{bengkels.length} bengkel</span>
        </div>
        {bengkels.length > 0 ? (
          <div className="plates">
            {bengkels.map((shop, index) => (
              <BengkelCard key={shop.id} shop={shop} index={index} />
            ))}
          </div>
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
