export type BmkgForecast = {
  date?: string;
  label: string;
  icon: string;
  temperature: string;
  humidity: string;
};

export type BmkgWeather = {
  source: string;
  status: string;
  forecasts: BmkgForecast[];
  updatedAt: string;
  rainHint: string;
};

const JAKARTA = { latitude: -6.2088, longitude: 106.8456 };

const CONDITION: Record<number, string> = {
  0: 'Cerah',
  1: 'Cerah berawan',
  2: 'Berawan',
  3: 'Mendung',
  45: 'Kabut',
  48: 'Kabut',
  51: 'Gerimis',
  53: 'Gerimis',
  55: 'Gerimis',
  61: 'Hujan',
  63: 'Hujan',
  65: 'Hujan lebat',
  80: 'Hujan lokal',
  81: 'Hujan lokal',
  82: 'Hujan lebat',
  95: 'Hujan badai',
  96: 'Hujan badai',
  99: 'Hujan badai',
};

const WET = new Set([51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99]);

const DAY = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function stripHtml(input: string) {
  return input.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

const MONTH_KEYS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH_KEYS_ID = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];

function todayJakarta(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function isoFromDayMonth(day: number, monthText: string, today: string) {
  const key = monthText.slice(0, 3).toLowerCase();
  let month = MONTH_KEYS.indexOf(key);
  if (month < 0) month = MONTH_KEYS_ID.indexOf(key);
  if (month < 0 || !day) return null;
  const year = Number(today.slice(0, 4));
  const thisMonth = Number(today.slice(5, 7)) - 1;
  const shift = month - thisMonth > 6 ? -1 : thisMonth - month > 6 ? 1 : 0;
  return `${year + shift}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function fromToday(forecasts: BmkgForecast[], today: string) {
  return forecasts.filter((entry) => !entry.date || entry.date >= today);
}

function buildForecasts(text: string, today: string): BmkgForecast[] {
  const regex = /(\d{1,2})\s+([A-Z][a-z]{2})\s+([A-Za-z- ]+?)\s+(\d{2})°\s+(\d{2})\s*%/g;
  const forecasts: BmkgForecast[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) && forecasts.length < 8) {
    const date = isoFromDayMonth(Number(match[1]), match[2], today);
    if (forecasts.some((entry) => entry.date && entry.date === date)) continue;
    forecasts.push({
      date: date ?? undefined,
      label: date ? dayLabel(date) : `${match[1]} ${match[2]}`,
      icon: match[3].trim(),
      temperature: `${match[4]}°`,
      humidity: `${match[5]}%`,
    });
  }

  return fromToday(forecasts, today).slice(0, 4);
}

function dayLabel(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  return `${DAY[date.getUTCDay()]} ${date.getUTCDate()} ${MONTH[date.getUTCMonth()]}`;
}

type OpenMeteo = {
  current: { time?: string; temperature_2m: number; relative_humidity_2m: number; weather_code: number };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    relative_humidity_2m_max: number[];
  };
};

async function readBmkg(): Promise<BmkgWeather> {
  const requestInit = {
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(6000),
    headers: {
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
      'accept-language': 'id-ID,id;q=0.9',
    },
  } as RequestInit & { next: { revalidate: number } };

  const response = await fetch('https://weather.bmkg.go.id/', requestInit);

  if (!response.ok) {
    throw new Error(`BMKG responded ${response.status}`);
  }

  const html = await response.text();
  const forecasts = buildForecasts(stripHtml(html), todayJakarta());

  if (forecasts.length === 0) {
    return {
      source: 'BMKG',
      status: '',
      forecasts: [],
      updatedAt: new Date().toISOString(),
      rainHint: '',
    };
  }

  const rainy = forecasts.some((entry) => /hujan|rain|shower|storm/i.test(entry.icon));

  return {
    source: 'BMKG weather.bmkg.go.id',
    status: forecasts[0].icon,
    forecasts,
    updatedAt: new Date().toISOString(),
    rainHint: rainy
      ? 'Siaga hujan: bengkel jaga darurat lebih dulu di daftar.'
      : 'Langit relatif stabil, tetap lihat langit sebelum berangkat.',
  };
}

function nowTemp(current: OpenMeteo['current']) {
  const degrees = `${Math.round(current.temperature_2m)}°`;
  const clock = current.time?.match(/T(\d{2}):(\d{2})/);
  return clock ? `${degrees} pukul\u00a0${clock[1]}.${clock[2]}` : degrees;
}

async function readOpenMeteo(): Promise<BmkgWeather> {
  const query = new URLSearchParams({
    latitude: String(JAKARTA.latitude),
    longitude: String(JAKARTA.longitude),
    current: 'temperature_2m,relative_humidity_2m,weather_code',
    daily: 'weather_code,temperature_2m_max,relative_humidity_2m_max',
    timezone: 'Asia/Jakarta',
    forecast_days: '3',
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(6000),
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo responded ${response.status}`);
  }

  const data = (await response.json()) as OpenMeteo;
  const code = data.current.weather_code;
  const today = todayJakarta();
  const forecasts: BmkgForecast[] = data.daily.time.map((day, index) => ({
    date: day,
    label: dayLabel(day),
    icon: CONDITION[data.daily.weather_code[index]] ?? 'Berawan',
    temperature: `${Math.round(data.daily.temperature_2m_max[index])}°`,
    humidity: `${Math.round(data.daily.relative_humidity_2m_max[index])}%`,
  }));
  const wet =
    WET.has(code) || data.daily.weather_code.slice(0, 2).some((value) => WET.has(value));

  return {
    source: 'Open-Meteo, titik Jakarta',
    status: CONDITION[code] ?? 'Berawan',
    forecasts: fromToday(forecasts, today),
    updatedAt: new Date().toISOString(),
    rainHint: wet
      ? `Sekarang ${nowTemp(data.current)}, hujan di sekitar Jakarta. Bengkel jaga darurat duluan.`
      : `Sekarang ${nowTemp(data.current)}, langit ${(CONDITION[code] ?? 'berawan').toLowerCase()}. Tetap cek langit sebelum berangkat.`,
  };
}

export async function getBmkgWeather(): Promise<BmkgWeather> {
  let bmkg: BmkgWeather | null = null;

  try {
    bmkg = await readBmkg();
  } catch {
    bmkg = null;
  }

  if (bmkg && bmkg.forecasts.length > 0) return bmkg;

  try {
    return await readOpenMeteo();
  } catch {
    return {
      source: 'BMKG dan Open-Meteo',
      status: 'Prakiraan belum terbaca',
      forecasts: [],
      updatedAt: new Date().toISOString(),
      rainHint: 'Dua sumber cuaca tidak menjawab. Cek weather.bmkg.go.id sebelum berangkat.',
    };
  }
}
