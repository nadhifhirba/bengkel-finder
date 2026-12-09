import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="notfound" aria-labelledby="nf-title">
      <div className="fallen" data-tone="darurat">
        <p className="fallen-code" aria-hidden="true">
          404
        </p>
        <h1 id="nf-title" className="fallen-title">
          Papan ini jatuh dari dinding
        </h1>
        <p className="fallen-text">Alamat ini tidak ada. Mungkin bengkelnya sudah pindah, atau tautannya salah ketik.</p>
      </div>
      <Link href="/" className="btn">
        Balik ke dinding bengkel
      </Link>
    </section>
  );
}
