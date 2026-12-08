import { sql, type Bengkel } from '@/lib/db';
import { getBmkgWeather } from '@/lib/bmkg';
import BengkelCard from '@/components/BengkelCard';
import EmergencyButton from '@/components/EmergencyButton';

async function getBengkel(): Promise<Bengkel[]> {
  const rows = await sql`
    SELECT id, name, specialization, address, is_emergency_ready, contact_wa
    FROM bengkel
    ORDER BY is_emergency_ready DESC, name ASC
    LIMIT 10
  `;
  return rows as Bengkel[];
}

export default async function Home() {
  const [bengkels, weather] = await Promise.all([getBengkel(), getBmkgWeather()]);
  const emergencyBengkel = bengkels.find((b) => b.is_emergency_ready) ?? bengkels[0];
  const emergencyHref = emergencyBengkel
    ? emergencyBengkel.contact_wa
      ? `https://wa.me/${emergencyBengkel.contact_wa.replace(/\D/g, '')}`
      : `https://www.google.com/maps/search/${encodeURIComponent(emergencyBengkel.name + ' ' + emergencyBengkel.address)}`
    : 'https://www.google.com/maps/search/bengkel+terdekat+jakarta';

  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-yellow-50 p-4 font-sans text-black">
      <header className="flex justify-between items-center mb-8 border-b-4 border-black pb-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center border-4 border-black bg-white" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15.5 6.5a4 4 0 0 1-5.2 5.2L5 17l2 2 5.3-5.3a4 4 0 0 0 5.2-5.2z" />
              <path d="M17.5 4.5 19 3l2 2-1.5 1.5" />
            </svg>
          </span>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter">Bengkel Finder</h1>
        </div>
        <div className="bg-black text-white px-3 py-1 text-xs font-bold uppercase">Rain-Aware v1.0</div>
      </header>

      <section className="mb-8 bg-yellow-100 border-l-8 border-yellow-500 p-4" aria-label="Status cuaca BMKG">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-bold text-yellow-800 uppercase text-sm tracking-wide" role="status">Status Cuaca: {weather.status}</p>
            <p className="text-yellow-700 text-xs mt-1">{weather.rainHint}</p>
          </div>
          <div className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-700">{weather.source}</div>
        </div>
      </section>

      <section className="grid gap-3 mb-8 md:grid-cols-3">
        {weather.forecasts.map((forecast) => (
          <article key={`${forecast.label}-${forecast.icon}`} className="chip bg-black text-white p-4 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" aria-label={`Prakiraan ${forecast.label}: ${forecast.icon}, ${forecast.temperature}, kelembapan ${forecast.humidity}`}>
            <div className="text-[10px] uppercase tracking-[0.35em] text-yellow-300">{forecast.label}</div>
            <div className="mt-3 text-2xl font-black uppercase leading-none">{forecast.icon}</div>
            <div className="mt-3 flex items-end gap-3">
              <span className="text-4xl font-black">{forecast.temperature}</span>
              <span className="text-sm font-bold text-yellow-300">RH {forecast.humidity}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="mb-8 grid gap-4 md:grid-cols-[1.4fr_0.6fr]">
        <div className="lift bg-yellow-400 border-4 border-black p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-xl font-bold mb-3 uppercase">Darurat Banjir / Mogok?</h2>
          <EmergencyButton href={emergencyHref} label="Bantu Gue!" subtitle={emergencyBengkel ? emergencyBengkel.name : 'Cari bengkel emergency ready'} />
        </div>

        <div className="lift bg-white border-4 border-black p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="text-[10px] uppercase tracking-[0.35em] text-gray-500">Target tercepat</div>
          <h3 className="mt-2 text-lg font-black uppercase">{emergencyBengkel?.name ?? 'Tidak ada bengkel emergency ready'}</h3>
          <p className="mt-2 text-sm text-gray-700">{emergencyBengkel?.address ?? 'Data bengkel emergency ready belum tersedia.'}</p>
          <div className="mt-4 text-xs font-bold uppercase text-gray-500">Response path</div>
          <p className="text-sm font-bold mt-1">WhatsApp / Maps / Call</p>
        </div>
      </section>

      <section aria-labelledby="bengkel-list-heading">
        <h2 id="bengkel-list-heading" className="text-2xl font-black uppercase mb-6 flex items-center">
          <span className="bg-black text-white px-2 mr-2 inline-flex" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
          </span>{" "}
          Bengkel Terdekat
          <span className="ml-auto text-sm font-normal text-gray-500">{bengkels.length} bengkel</span>
        </h2>

        {bengkels.map((b) => (
          <BengkelCard
            key={b.id}
            name={b.name}
            address={b.address}
            distance="–"
            status={b.is_emergency_ready ? 'Available' : 'Busy'}
            contactWa={b.contact_wa}
            specialization={b.specialization}
          />
        ))}
      </section>

      <footer className="mt-12 pt-8 border-t-2 border-black/10 text-center text-xs font-bold uppercase text-gray-500">
        Built in Jakarta by NHADesign with
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="mx-1 inline align-[-1px] text-red-600" aria-hidden="true">
          <path d="M12 20s-8-4.6-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.4-8 10-8 10z" />
        </svg>
        care
      </footer>
    </main>
  );
}
