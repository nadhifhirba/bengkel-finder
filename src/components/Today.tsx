'use client';

import { useEffect, useState } from 'react';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const NBSP = String.fromCharCode(160);

export default function Today() {
  const [text, setText] = useState({ long: '', short: '' });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const date = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
      setText({
        long: `${DAYS[now.getDay()]},${NBSP}${date}`,
        short: `${DAYS[now.getDay()].slice(0, 3)},${NBSP}${now.getDate()}${NBSP}${MONTHS[now.getMonth()]}`,
      });
    };
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p className="bar-date" suppressHydrationWarning>
      <span className="long">{text.long || NBSP}</span>
      <span className="short">{text.short || NBSP}</span>
    </p>
  );
}
