import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sedang offline · Bengkel Tangan' };

export default function OfflinePage() {
  return (
    <section className="offline-page" aria-labelledby="offline-title">
      <h1 id="offline-title">
        <span>Kamu sedang</span>
        <span>offline</span>
      </h1>
      <p>
        Bengkel Tangan butuh sinyal untuk memuat data baru. Halaman yang sudah pernah kamu buka di ponsel ini masih bisa
        dilihat.
      </p>
      {/* Full navigation so the service worker tries the network again before any client script is cached. */}
      <a className="act act-ink offline-retry" href="/">
        <span>Coba lagi</span>
      </a>
    </section>
  );
}
