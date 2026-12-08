import React from 'react';

export default function BengkelCard({
  name,
  address,
  distance,
  status,
  contactWa,
  specialization,
}: {
  name: string;
  address: string;
  distance: string;
  status: string;
  contactWa: string | null;
  specialization: string[];
}) {
  const waHref = contactWa ? `https://wa.me/${contactWa.replace(/\D/g, '')}` : `https://www.google.com/maps/search/${encodeURIComponent(name + ' ' + address)}`;
  const mapsHref = `https://www.google.com/maps/search/${encodeURIComponent(name + ' ' + address)}`;

  return (
    <article className="lift bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-4">
      <div className="flex justify-between items-start">
        <h3 className="font-bold text-lg uppercase">{name}</h3>
        <span
          className={`px-2 py-1 text-xs font-bold border-2 border-black ${status === 'Available' ? 'bg-green-400' : 'bg-yellow-400'}`}
          aria-label={`Status ${status === 'Available' ? 'siap melayani' : 'sedang sibuk'}`}
        >
          {status}
        </span>
      </div>
      <p className="text-sm text-gray-600 mt-1">{address}</p>
      <div className="flex flex-wrap gap-2 mt-3">
        {specialization.slice(0, 3).map((item) => (
          <span key={item} className="bg-yellow-300 px-2 py-1 border-2 border-black text-[11px] font-black uppercase">
            {item}
          </span>
        ))}
      </div>
      <div className="flex items-center mt-3 text-sm font-bold flex-wrap gap-2">
        <span className="bg-yellow-300 px-2 border-2 border-black">{distance}</span>
        <span className="inline-flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l7 3v6c0 4.4-3 8.1-7 9-4-0.9-7-4.6-7-9V6z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          Aman dari Banjir
        </span>
      </div>
      <div className="mt-4 flex gap-2">
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          aria-label={`${contactWa ? 'Chat WhatsApp' : 'Buka Maps untuk'} ${name}`}
          className="press flex-1 text-center bg-black text-white px-3 py-2 text-xs font-bold uppercase border-2 border-black"
        >
          {contactWa ? 'WhatsApp' : 'Maps'}
        </a>
        <a
          href={mapsHref}
          target="_blank"
          rel="noreferrer"
          aria-label={`Buka rute ke ${name}`}
          className="press flex-1 text-center bg-white text-black px-3 py-2 text-xs font-bold uppercase border-2 border-black"
        >
          Route
        </a>
      </div>
    </article>
  );
}
