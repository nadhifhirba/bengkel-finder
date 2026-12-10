'use client';

import { useEffect, useState } from 'react';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const NBSP = String.fromCharCode(160);

function isoWeek(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
}

export default function Today() {
  const [text, setText] = useState({ long: '', short: '' });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const date = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
      setText({
        long: `${DAYS[now.getDay()]}, ${date}${NBSP}· Pekan${NBSP}${isoWeek(now)}`,
        short: `${DAYS[now.getDay()].slice(0, 3)}, ${date}`,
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
