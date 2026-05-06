import React from 'react';

type EmergencyButtonProps = {
  href: string;
  label: string;
  subtitle: string;
};

export default function EmergencyButton({ href, label, subtitle }: EmergencyButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex flex-col items-center justify-center gap-1 bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-full shadow-lg transform active:scale-95 transition-all uppercase tracking-widest border-4 border-white text-center"
    >
      <span>{label}</span>
      <span className="text-[10px] font-black tracking-[0.3em] opacity-90 normal-case">{subtitle}</span>
    </a>
  );
}
