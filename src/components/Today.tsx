'use client';

import { useEffect, useState } from 'react';

import { wibDate } from '@/lib/hours';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const NBSP = String.fromCharCode(160);

export default function Today() {
  const [text, setText] = useState({ long: '', short: '' });

  useEffect(() => {
    const tick = () => {
      const d = wibDate(Date.now());
      setText({
        long: `${DAYS[d.day]},${NBSP}${d.date} ${MONTHS[d.month]} ${d.year}`,
        short: `${DAYS[d.day].slice(0, 3)},${NBSP}${d.date}${NBSP}${MONTHS[d.month]}`,
      });
    };
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className="bar-date" suppressHydrationWarning>
      <span className="long">{text.long || NBSP}</span>
      <span className="short">{text.short || NBSP}</span>
    </p>
  );
}
