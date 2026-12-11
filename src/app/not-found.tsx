import Link from 'next/link';

import { Action } from '@/components/BengkelCard';

export default function NotFound() {
  return (
    <section className="notfound" aria-labelledby="nf-title">
      <div className="fallen">
        <p className="fallen-code" aria-hidden="true">
          404
        </p>
        <h1 id="nf-title" className="fallen-title">
          Halaman ini tidak ketemu
        </h1>
      </div>
      <div className="nf-side">
        <p className="nf-text">Tautan ini sudah dipindah atau dihapus. Daftar bengkel masih ada.</p>
        <div className="nf-actions">
          <Link href="/" className="act act-ink">
            <i aria-hidden="true">←</i>
            <span>Kembali ke daftar bengkel</span>
          </Link>
          <Action
            href="https://www.google.com/maps/search/bengkel+terdekat+jakarta"
            kind="out"
            label="Cari bengkel lewat peta Jakarta"
          />
        </div>
      </div>
    </section>
  );
}
