export type BmkgForecast = {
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

function stripHtml(input: string) {
  return input.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildForecasts(text: string): BmkgForecast[] {
  const chunk = text.split('Tomorrow').at(1) ?? text;
  const regex = /(\d{1,2}\s+[A-Z][a-z]{2})\s+([A-Za-z- ]+?)\s+(\d{2})°\s+(\d{2})\s*%/g;
  const forecasts: BmkgForecast[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(chunk)) && forecasts.length < 4) {
    forecasts.push({
      label: match[1],
      icon: match[2].trim(),
      temperature: `${match[3]}°`,
      humidity: `${match[4]}%`,
    });
  }

  return forecasts;
}

export async function getBmkgWeather(): Promise<BmkgWeather> {
  try {
    const requestInit = {
      next: { revalidate: 900 },
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; BengkelFinder/1.0)',
      },
    } as RequestInit & { next: { revalidate: number } };

    const response = await fetch('https://weather.bmkg.go.id/', {
      ...requestInit,
    });

    if (!response.ok) {
      throw new Error(`BMKG responded ${response.status}`);
    }

    const html = await response.text();
    const text = stripHtml(html);
    const forecasts = buildForecasts(text);
    const safeForecasts = forecasts.length > 0
      ? forecasts
      : [{ label: 'BMKG', icon: 'forecast feed reachable', temperature: '27°', humidity: '88%' }];
    const rainy = safeForecasts.some((entry) => /rain|shower|storm/i.test(entry.icon));

    return {
      source: 'BMKG weather.bmkg.go.id',
      status: safeForecasts[0]?.icon ?? 'Forecast feed reachable',
      forecasts: safeForecasts,
      updatedAt: new Date().toISOString(),
      rainHint: rainy ? 'Siaga hujan — prioritas bengkel emergency ready.' : 'Cuaca relatif stabil — tetap cek status before ride.',
    };
  } catch {
    return {
      source: 'BMKG fallback',
      status: 'Weather feed unavailable',
      forecasts: [
        { label: 'Fallback', icon: 'overcast', temperature: '27°', humidity: '88%' },
      ],
      updatedAt: new Date().toISOString(),
      rainHint: 'Status cuaca sementara pakai fallback. Coba lagi sebentar.',
    };
  }
}