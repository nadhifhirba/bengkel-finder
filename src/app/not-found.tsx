import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="notfound">
      <p className="display">Alamat ini tidak ada</p>
      <p>Mungkin bengkelnya sudah pindah, atau tautannya salah ketik.</p>
      <Link href="/" className="link-line">
        Balik ke daftar bengkel
      </Link>
    </section>
  );
}
