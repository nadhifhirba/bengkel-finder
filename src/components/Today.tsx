'use client';

import { useEffect, useState } from 'react';

import { useClosingNews } from '@/lib/closing';
import { wibDate } from '@/lib/hours';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const NBSP = String.fromCharCode(160);

export default function Today() {
  const [text, setText] = useState('');
  const news = useClosingNews();

  useEffect(() => {
    const tick = () => {
      const d = wibDate(Date.now());
      setText(`${DAYS[d.day]},${NBSP}${d.date}${NBSP}${MONTHS[d.month]}`);
    };
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className="bar-date" suppressHydrationWarning>
      <span>{text || NBSP}</span>
      {news ? <span className="bar-news">{news}</span> : null}
    </p>
  );
}
