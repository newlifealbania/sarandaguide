import { SITE_URL } from './site';

const LAT = 39.8756;
const LON = 20.0053;
const ZONE = 'Europe/Tirane';

// Usual sea temperature by month, a 10-year average (seatemperature.info)
const SEA = [16, 15, 15, 16, 19, 23, 24, 26, 25, 22, 20, 18];

const local = (date) =>
  Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: ZONE, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23'
    })
      .formatToParts(date)
      .map((p) => [p.type, Number(p.value)])
  );

// Standard sunset formula, good to a minute or two
export function sunset(date) {
  const { year, month, day } = local(date);
  const rad = Math.PI / 180;
  const start = Date.UTC(year, 0, 0);
  const n = (Date.UTC(year, month - 1, day) - start) / 864e5;
  const g = ((2 * Math.PI) / 365) * (n - 1 + 0.25);
  const eq =
    229.18 *
    (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha =
    Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(dec)) - Math.tan(LAT * rad) * Math.tan(dec)) / rad;
  const minutes = 720 - 4 * (LON - ha) - eq;
  return new Date(Date.UTC(year, month - 1, day) + minutes * 6e4);
}

function skyWord(code = '') {
  if (code.includes('thunder')) return 'Thunderstorms';
  if (code.includes('snow') || code.includes('sleet')) return 'Sleet or snow';
  if (code.includes('heavyrain')) return 'Heavy rain';
  if (code.includes('lightrain')) return 'Light rain';
  if (code.includes('rain')) return 'Rain';
  if (code.startsWith('fog')) return 'Fog';
  if (code.startsWith('cloudy')) return 'Cloudy';
  if (code.startsWith('partlycloudy')) return 'Partly cloudy';
  if (code.startsWith('fair')) return 'Mostly clear';
  if (code.startsWith('clearsky')) return 'Clear';
  return null;
}

// One simple suggestion from the daytime forecast
function tipFor({ rain, wind, high, storm, month }) {
  const beachSeason = month >= 6 && month <= 9;
  if (storm) return { text: 'Storms are possible. Save boat trips and castles for another day.', href: '/blog/what-to-eat-and-prices-in-saranda', link: 'What to eat instead' };
  if (wind >= 10) return { text: 'It looks windy. Check that ferries and boat trips are running.', href: '/blog/corfu-to-saranda-ferry', link: 'Ferry guide' };
  if (rain >= 3) return { text: 'Rain is likely. A good day for a long lunch.', href: '/blog/what-to-eat-and-prices-in-saranda', link: 'What to eat' };
  if (high >= 32) return { text: 'It will be hot. See Butrint early, then swim.', href: '/blog/butrint-national-park-guide', link: 'Butrint guide' };
  if (beachSeason) return { text: 'Good beach weather. Go early to get a spot.', href: '/which-beach', link: 'Find your beach' };
  if (high >= 14) return { text: 'Good weather for Butrint or a castle walk.', href: '/blog/butrint-national-park-guide', link: 'Butrint guide' };
  return { text: 'Cool and quiet. Wrap up for a walk along the promenade.', href: '/blog/things-to-do-in-saranda', link: 'Things to do' };
}

export function readForecast(json, now = new Date()) {
  const series = json?.properties?.timeseries || [];
  // The entry covering this moment
  const current = [...series].reverse().find((t) => new Date(t.time) <= now) || series[0];
  if (!current || Math.abs(new Date(current.time) - now) > 3 * 36e5) return null;
  const next = current.data.next_1_hours || current.data.next_6_hours;

  const here = local(now);
  const tomorrow = here.hour >= 17;
  const target = local(new Date(now.getTime() + (tomorrow ? 864e5 : 0)));
  const day = series.filter((t) => {
    const l = local(new Date(t.time));
    return l.day === target.day && l.month === target.month && l.hour >= Math.max(9, tomorrow ? 9 : here.hour) && l.hour <= 18;
  });
  const rows = day.length ? day : [current];
  const get = (t) => t.data.instant.details;
  const rain = rows.reduce((s, t) => s + (t.data.next_1_hours?.details?.precipitation_amount || 0), 0);
  return {
    temp: Math.round(get(current).air_temperature),
    sky: skyWord(next?.summary?.symbol_code),
    sea: SEA[here.month - 1],
    sunset: new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', minute: '2-digit' }).format(sunset(now)),
    when: tomorrow ? 'Tomorrow' : 'Today',
    tip: tipFor({
      rain,
      wind: Math.max(...rows.map((t) => get(t).wind_speed || 0)),
      high: Math.max(...rows.map((t) => get(t).air_temperature)),
      storm: rows.some((t) => t.data.next_1_hours?.summary?.symbol_code?.includes('thunder')),
      month: target.month
    })
  };
}

// Forecast from MET Norway: free for commercial sites, with credit. Kept for 30 minutes.
export async function getToday() {
  try {
    const res = await fetch(
      `${process.env.MET_API_BASE || 'https://api.met.no'}/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`,
      {
        headers: { 'User-Agent': `SarandaGuide/1.0 ${SITE_URL}/contact` },
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(4000)
      }
    );
    return res.ok ? readForecast(await res.json()) : null;
  } catch {
    return null;
  }
}
