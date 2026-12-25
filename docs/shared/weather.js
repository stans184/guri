import { ORIGIN_SUWON } from './config.js';

const CACHE_KEY = 'guri.weather.suwon.v1';
const CACHE_TTL = 30 * 60 * 1000;

const WMO = {
  0: { text: '맑음', icon: '☀️', wet: false },
  1: { text: '대체로 맑음', icon: '🌤️', wet: false },
  2: { text: '구름 조금', icon: '⛅', wet: false },
  3: { text: '흐림', icon: '☁️', wet: false },
  45: { text: '안개', icon: '🌫️', wet: false },
  48: { text: '짙은 안개', icon: '🌫️', wet: false },
  51: { text: '약한 이슬비', icon: '🌦️', wet: true },
  53: { text: '이슬비', icon: '🌦️', wet: true },
  55: { text: '이슬비', icon: '🌧️', wet: true },
  61: { text: '약한 비', icon: '🌦️', wet: true },
  63: { text: '비', icon: '🌧️', wet: true },
  65: { text: '강한 비', icon: '🌧️', wet: true },
  66: { text: '진눈깨비', icon: '🌨️', wet: true },
  67: { text: '강한 진눈깨비', icon: '🌨️', wet: true },
  71: { text: '약한 눈', icon: '🌨️', wet: true },
  73: { text: '눈', icon: '❄️', wet: true },
  75: { text: '많은 눈', icon: '❄️', wet: true },
  77: { text: '싸락눈', icon: '🌨️', wet: true },
  80: { text: '소나기', icon: '🌦️', wet: true },
  81: { text: '소나기', icon: '🌧️', wet: true },
  82: { text: '강한 소나기', icon: '⛈️', wet: true },
  85: { text: '눈 소나기', icon: '🌨️', wet: true },
  86: { text: '강한 눈', icon: '❄️', wet: true },
  95: { text: '천둥번개', icon: '⛈️', wet: true },
  96: { text: '우박·번개', icon: '⛈️', wet: true },
  99: { text: '우박·번개', icon: '⛈️', wet: true }
};

function describeWmo(code) {
  return WMO[code] || { text: '구름', icon: '⛅', wet: false };
}

function dayLabel(dateStr) {
  const d = new Date(dateStr + 'T12:00:00+09:00');
  const names = ['일', '월', '화', '수', '목', '금', '토'];
  return { dow: d.getDay(), short: `${d.getMonth() + 1}/${d.getDate()}(${names[d.getDay()]})` };
}

export async function fetchSuwonWeekendWeather() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.savedAt < CACHE_TTL) return cached.data;
  } catch {}

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${ORIGIN_SUWON.lat}&longitude=${ORIGIN_SUWON.lng}` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=7`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('weather fetch failed');
  const json = await res.json();
  const d = json.daily;
  if (!d?.time?.length) throw new Error('weather empty');

  const days = d.time.map((dateStr, i) => {
    const meta = dayLabel(dateStr);
    const wmo = describeWmo(d.weather_code[i]);
    const max = Math.round(d.temperature_2m_max[i]);
    const min = Math.round(d.temperature_2m_min[i]);
    const pop = Math.round(d.precipitation_probability_max?.[i] ?? 0);
    return { dateStr, dow: meta.dow, label: meta.short, icon: wmo.icon, text: wmo.text, wet: wmo.wet || pop >= 50, max, min, pop };
  });

  // Pick upcoming Saturday & Sunday (or today + tomorrow if already weekend)
  const sat = days.find(x => x.dow === 6);
  const sun = days.find(x => x.dow === 0);
  const picks = [];
  if (days[0].dow === 0) {
    // Today is Sunday: show today + next Saturday
    picks.push({ tag: '오늘(일)', ...days[0] });
    if (sat) picks.push({ tag: '다음 토', ...sat });
  } else if (days[0].dow === 6) {
    picks.push({ tag: '오늘(토)', ...days[0] });
    if (days[1]) picks.push({ tag: '내일(일)', ...days[1] });
  } else {
    if (sat) picks.push({ tag: '이번 토', ...sat });
    if (sun) picks.push({ tag: '이번 일', ...sun });
  }

  const primary = picks[0] || days[0];
  let recommendZone = 'in';
  let recommendText = '';
  if (primary.wet) {
    recommendZone = 'in';
    recommendText = `${primary.tag} 비·눈 소식(${primary.pop}%)! 구리랑 따뜻한 실내 동반이 좋아요.`;
  } else if (primary.max <= 6) {
    recommendZone = 'in';
    recommendText = `${primary.tag} 쌀쌀해요(최고 ${primary.max}°C). 실내 동반이나 온실 추천!`;
  } else if (primary.max >= 29) {
    recommendZone = 'in';
    recommendText = `${primary.tag} 더워요(최고 ${primary.max}°C). 시원한 실내 동반으로 가요.`;
  } else {
    recommendZone = 'out';
    recommendText = `${primary.tag} ${primary.text} ${primary.max}°C! 구리랑 야외 테라스·산책 딱 좋아요.`;
  }

  const data = { picks, recommendZone, recommendText };
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data })); } catch {}
  return data;
}
