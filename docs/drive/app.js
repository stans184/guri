import { places as basePlaces } from './places.js?v=10';
import { sunrisePlaces, sunriseDetails, sunrisePlan } from './sunrise.js?v=3';
const places = [...basePlaces.map(p => sunriseDetails[p.id] ? {...p, sunrise:sunriseDetails[p.id]} : p), ...sunrisePlaces];
import { photos } from './photos.js?v=9';
import { landscape, panorama } from './scenes.js?v=3';
import { bindMapLinks, cancelMapFallback } from './naver.js?v=5';
import { ORIGIN_SUWON } from '../shared/config.js';
import {
  PROFILES, getProfile, partnerOf, subscribe, initSupabaseSync, registerPWA,
  getFavSet, getAllFavIds, getMutualFavIds, isFav, isMutualFav, toggleFav,
  isVisited, getVisitRecord, getVisitedMap, setVisitedState, restoreVisitRecord, saveVisitReview,
  escapeHTML, safeHttpUrl
} from '../shared/sync.js';
import { bindSyncButton, bindInboxButton, checkIncomingCoupleSync } from '../shared/couple-ui.js';
import { coordsOf, haversineKm, loadLeaflet, addBaseTiles } from '../shared/map-loader.js';
import { fetchSuwonWeekendWeather } from '../shared/weather.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const glyph = {
  external:'M7 17 17 7M7 7h10v10', share:'M12 15V3m-4 4 4-4 4 4M7 10H5q-2 0-2 2v7q0 2 2 2h14q2 0 2-2v-7q0-2-2-2h-2',
  heart:'M12 21C9 18 2 14 2 8.5 2 3 9 1 12 6 15 1 22 3 22 8.5 22 14 15 18 12 21Z',
  pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12Zm3-12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.2',
  star:'m12 2 3 6.5 7 .8-5.3 5 1.6 7.1L12 18l-6.3 3.4 1.6-7.1-5.3-5 7-.8Z',
  paw:'M7 11C4 10 4 4 7 4s4 8 0 7Zm9.5 0c-4 1-3-7 .3-7s2.7 6-.3 7ZM2.7 15C.2 14-.4 9 2 9s4.2 7 .7 6Zm18.5 0c-3.4 1-1.8-6 .7-6s1.9 5-.7 6ZM5 18c0-2.8 4-6.5 7-6.5s7 3.7 7 6.5-2.2 3.6-5 2.7a6.6 6.6 0 0 0-4 0C7.2 21.6 5 20.8 5 18Z',
  car:'M3 11 5.4 5.6Q6 4 8 4h8q2 0 2.6 1.6L21 11v7H3ZM3 11h18M7.5 14.5h1m8 0h1M5 18v2m14-2v2M2 9h1m18 0h1',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',filter:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm6 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  sort:'M7 20V4L3 8m14-4v16l4-4',down:'m6 9 6 6 6-6', up:'M12 20V4m-6 6 6-6 6 6',
  close:'M5 5l14 14M5 19 19 5', right:'m9 5 7 7-7 7', time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-9-5v5l4 2',
  circle:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', done:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12.4l2.8 2.7L16 9.6',
  home:'M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-5h4v5', tree:'M12 21v-9m0 4 3-2.5M12 3c-4 0-5.5 2.6-5 5-3 1-3 6 1 6.5h8c4-.5 4-5.5 1-6.5.5-2.4-1-5-5-5Z', camera:'M4 7h3l2-2.5h6L17 7h3v12H4ZM15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
  route:'m4 10 17-7-7 17-2-8-8-2Z',copy:'M9 9h11v12H9zM4 15V3h11',check:'m4 12 5 5L20 6',
  map:'M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Zm6-2.5v13.5m6-11v13.5',
  list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  cup:'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm13 1.5h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2.5M13 3v2.5',
  fork:'M7 3v18M4 3v4a3 3 0 0 0 6 0V3M17 21v-7M17 14c-3 0-3-11 0-11s3 11 0 11Z',
  dice:'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Zm4 3h.01M16 9h.01M12 12h.01M8 15h.01M16 15h.01'
};

function icon(type) {
  const solid = type === 'paw';
  return '<svg aria-hidden="true" class="icon ' + type + '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="' + (solid ? .5 : 1.9) + '" fill="' + (solid ? 'currentColor' : 'none') + '" stroke-linecap="round" stroke-linejoin="round"><path d="' + glyph[type] + '"/></svg>';
}
$$('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });
$('.panorama').innerHTML = panorama();

const areaOf = place => place.area.split(' ')[0];
const label = { in: '실내 동반', room: '실내 지정석', check: '실내 · 전화 확인', glass: '야외 · 온실', out: '야외만' };
const zoneOf = p => ['glass', 'out'].includes(p.access) ? 'out' : 'in';
const zones = {
  in: {
    name: '실내 동반',
    note: '추운 날이나 비 오는 날에도 안에서 같이 쉴 수 있는 곳이에요. ‘전화 확인’이 붙은 곳은 실내 자리를 먼저 물어보세요.',
    modes: [['all', '전체'], ['five', '추천 5곳', 'star'], ['near', '30분 이내', 'car'], ['빵', '베이커리'], ['브런치', '브런치']]
  },
  out: {
    name: '야외 한정',
    note: '테라스·정원·산책로만 함께할 수 있어요. 겨울엔 테라스를 닫는 곳도 있으니 출발 전에 전화로 확인해 주세요.',
    modes: [['all', '전체'], ['five', '추천 5곳', 'star'], ['near', '30분 이내', 'car'], ['glass', '온실'], ['산책', '산책']]
  },
  sunrise: {
    name: '일출 명소',
    note: '수원 정자3동에서 출발하는 해돋이 후보예요. 일출 명소 탭은 1시간 이상도 포함하며 이동시간은 계획용 대략값(실시간 길찾기 아님)이에요. 2027.1.1 수원 일출 07:45경, 한파·결빙 및 해안 강풍에 유의하세요. 실제 해가 보이는 시각은 지형에 따라 달라요. 실제 해맞이 사진이라고 표시하지 않은 것은 일반 장소 사진 또는 그림이에요.',
    modes: [['all', '전체'], ['five', '추천 5곳', 'star'], ['near', '30분 내외', 'car'], ['far', '1시간 이상']]
  },
  visited: {
    name: '다녀온 곳',
    note: '‘방문 체크’를 누른 곳이 여기로 모여요. 다녀온 한줄 후기와 또 갈지 스탬프를 남겨 둘 수 있어요.',
    modes: [['all', '전체'], ['again', '또 갈래 👍'], ['cafe', '카페'], ['meal', '식당'], ['in', '실내'], ['out', '야외']]
  }
};

// 카페·나들이 and 식당 are separate lists; '다녀온 곳' keeps both together.
const kinds = {
  cafe: { name: '카페·나들이', pick: '오늘 어디 갈까?' },
  meal: { name: '식당', pick: '오늘 뭐 먹을까?' }
};
const inKind = (p, k = kind) => !p.sunriseOnly && (k === 'meal' ? Boolean(p.meal) : p.meal !== 'only');
const kindOf = p => p.meal === 'only' ? 'meal' : 'cafe';
const mealZones = {
  in: {
    note: '식당은 예방접종을 확인하는 곳이 많아요. 접종 증명과 리드줄을 챙기고, 동반 자리가 있는지 전화로 먼저 물어보세요.',
    modes: [['all', '전체'], ['five', '추천 5곳', 'star'], ['near', '30분 이내', 'car'], ['고기', '고기'], ['한식', '한식'], ['양식', '양식']]
  },
  out: {
    note: '텐트나 테라스 자리에서만 함께 먹을 수 있어요. 겨울엔 난방이 되는지, 문을 여는지 전화로 먼저 확인해 주세요.',
    modes: [['all', '전체'], ['near', '30분 이내', 'car'], ['고기', '바비큐'], ['한식', '한식']]
  }
};
const view = () => kind === 'meal' && mealZones[zone] || zones[zone];

// Practical Guri filters (derived accurately from each place's pet policy & hours)
function requiresCarrier(p) {
  const t = `${p.tip} ${p.policy}`;
  return /(이동가방이나 캐리어 필수|유모차 지참|유모차나 캐리어|케이지나 유모차 필수|이동장 필수|유모차가 있으면)/.test(t);
}
function needsBelt(p) {
  const t = `${p.tip} ${p.policy}`;
  return /(매너벨트|기저귀)/.test(t);
}

function parseHoursRange(segment) {
  const m = segment.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const from = Number(m[1]) * 60 + Number(m[2]), to = Number(m[3]) * 60 + Number(m[4]);
  return [from, to <= from ? to + 1440 : to];
}
function weekendSchedule(p) {
  const h = p.hours || '';
  if (/24시간|상시 개방/.test(h)) return { always: true, sat: [0, 1440], sun: [0, 1440] };
  if (/일 휴무/.test(h)) {
    const sat = parseHoursRange(h);
    return { always: false, sat, sun: null };
  }
  if (/토\s*\d/.test(h) && /일\s*\d/.test(h)) {
    const [satPart, sunPart] = h.split('·');
    return { always: false, sat: parseHoursRange(satPart), sun: parseHoursRange(sunPart) };
  }
  const common = parseHoursRange(h);
  if (common) return { always: false, sat: common, sun: common };
  return { always: false, unknown: true, sat: null, sun: null };
}
function isOpenOnDay(p, dayKey) {
  const s = weekendSchedule(p);
  if (s.always || s.unknown) return true;
  if (dayKey === 'sat') return Boolean(s.sat);
  if (dayKey === 'sun') return Boolean(s.sun);
  if (dayKey === 'now') {
    const now = new Date();
    const dow = now.getDay();
    const mins = now.getHours() * 60 + now.getMinutes();
    const range = dow === 0 ? s.sun : s.sat;
    if (!range) return false;
    return mins >= range[0] && mins <= range[1];
  }
  return true;
}
function openBadgeHTML(p) {
  const s = weekendSchedule(p);
  if (s.always || s.unknown) return '';
  if (!s.sun) return '<span class="openTag closed">일 휴무</span>';
  const now = new Date();
  const dow = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const range = dow === 0 ? s.sun : s.sat;
  if (!range) return '';
  if (mins >= range[0] && mins < range[1]) return '<span class="openTag">영업 중</span>';
  return '';
}

const byId = new Map(places.map(p => [p.id, p]));
const originalFive = ['1209165075', '1990580267', '1450712156', '1774195386', '1682976505'];
const defaults = { city: '', theme: '', space: '', max: 0, gear: '', open: '', reg: '' };

const homeOf = p => isVisited(p.id) ? 'visited' : p.sunriseOnly ? 'sunrise' : zoneOf(p);
// Restaurants come first in the 식당 list, then the cafés that also serve meals.
const listed = k => k === 'meal'
  ? [...places.filter(p => p.meal === 'only'), ...places.filter(p => p.meal === 'also')]
  : places.filter(p => inKind(p, k));
const placesIn = (key, k = kind) => key === 'sunrise' ? places.filter(p => p.sunrise).sort((a,b)=>a.sunrise.rank-b.sunrise.rank) : (key === 'visited' ? places : listed(k)).filter(p => homeOf(p) === key);
const pool = () => showSaved || shared ? places : placesIn(zone);

const groups = () => [
  ['max', '편도 시간', [[0, '전체'], [30, '30분 이내'], [45, '45분 이내'], [60, '1시간 이내'], [90, '90분 이내'], [120, '2시간 이내']]],
  ['city', '지역', [['', '전체'], ...Array.from(new Set(pool().map(areaOf))).sort().map(k => [k, k])]],
  ['space', '앉는 자리', [['', '전체'], ...Object.entries(label).filter(([k]) => pool().some(p => p.access === k))]],
  ['gear', '구리 이동 조건', [
    ['', '전체'],
    ['leash', '리드줄 바닥 가능'],
    ['carrier', '이동가방·유모차 필수'],
    ['belt', '매너벨트·기저귀 안내']
  ]],
  ['open', '주말 영업', [
    ['', '전체'],
    ['sat', '토요일 영업'],
    ['sun', '일요일 영업'],
    ['now', '지금 영업 중']
  ]],
  ['theme', '분위기와 메뉴', [['', '전체'], ...[['한옥', '한옥'], ['물가', '물가'], ['정원', '정원'], ['빵', '베이커리'], ['브런치', '브런치'], ['고기', '고기'], ['한식', '한식'], ['양식', '양식'], ['해산물', '해산물'], ['산책', '산책']].filter(([k]) => pool().some(p => p.tags.includes(k)))]],
  ...(pool().some(p => p.reg) ? [['reg', '반려동물 동반 식당 등록', [['', '전체'], ['yes', '식약처 등록 확인']]]] : [])
];

let filters = { ...defaults }, draft, kind = 'cafe', zone = 'in', mode = 'all', showSaved = false, savedScope = 'all';
let viewMode = 'list', timer, currentSheetId = null;
let leafletMap = null, markerLayer = null;

const asIds = data => Array.isArray(data) ? data.filter(id => byId.has(id)) : [];
const params = new URLSearchParams(location.search);
const receivedVisited = asIds(params.get('visited')?.split(','));
const sharedIds = new Set(asIds(params.get('list')?.split(',')));
let shared = sharedIds.size > 0;
if (!shared && params.get('view') === 'five') { originalFive.forEach(id => sharedIds.add(id)); shared = true; }
if (receivedVisited.length) zone = 'visited';
else if (Object.hasOwn(zones, params.get('tab'))) zone = params.get('tab');
if (params.get('kind') === 'meal' && zone !== 'sunrise') kind = 'meal';
if (params.get('saved') === 'mutual') { showSaved = true; savedScope = 'mutual'; }
else if (params.get('saved') === '1') { showSaved = true; savedScope = 'all'; }
if (params.get('city')) filters.city = params.get('city');
if (params.get('viewMode') === 'map') viewMode = 'map';
if (byId.has(location.hash.slice(1))) {
  const linked = byId.get(location.hash.slice(1));
  zone = homeOf(linked);
  if (!inKind(linked)) kind = kindOf(linked);
}

const sheet = $('#sheet'), filterPanel = $('#filters'), cards = $('#cards');

function hint(message, actions) {
  clearTimeout(timer);
  const toast = $('#toast');
  (document.querySelector('dialog[open]') || document.body).append(toast);
  toast.textContent = message;
  const list = Array.isArray(actions) ? actions : typeof actions === 'function' ? [['되돌리기', actions]] : [];
  toast.classList.toggle('withUndo', list.length > 0);
  for (const [text, fn] of list) {
    const button = document.createElement('button');
    button.textContent = text;
    button.onclick = () => { toast.classList.remove('show'); fn(); };
    toast.append(button);
  }
  toast.classList.add('show');
  timer = setTimeout(() => toast.classList.remove('show'), list.length ? 5200 : 2200);
}

function changeVisited(id) {
  const prev = getVisitRecord(id);
  const prevSnapshot = prev ? { ...prev } : null;
  const p = byId.get(id);
  const nextOn = !prev;
  const saved = setVisitedState(id, nextOn);
  render();
  if (sheet.open && currentSheetId === id) showDetail(p);
  if (!saved) {
    hint('이 창을 열어 두는 동안만 저장돼요.');
  } else if (nextOn) {
    hint('다녀온 곳으로 옮겼어요.', [
      ['후기 쓰기', () => openReviewModal(id)],
      ['되돌리기', () => { restoreVisitRecord(id, prevSnapshot); render(); if (sheet.open && currentSheetId === id) showDetail(p); }]
    ]);
  } else {
    hint(zones[zoneOf(p)].name + ' 목록으로 돌려놨어요.', [
      ['되돌리기', () => { restoreVisitRecord(id, prevSnapshot); render(); if (sheet.open && currentSheetId === id) showDetail(p); }]
    ]);
  }
}

function changeFav(id) {
  const { on, mutual, saved } = toggleFav(id);
  render();
  if (sheet.open && currentSheetId === id) {
    const btn = sheet.querySelector(`[data-fav="${id}"]`);
    if (btn) btn.setAttribute('aria-pressed', String(on));
  }
  if (!saved) hint('이 창을 열어 두는 동안만 저장돼요.');
  else if (on && mutual) hint('❤️×2 둘 다 찜한 곳이 되었어요!');
  else if (on) hint(`${PROFILES[getProfile()].name} 찜 목록에 담았어요.`);
  else hint('찜을 해제했어요.');
}

function matchesSavedScope(p) {
  const who = getProfile(), other = partnerOf(who);
  if (savedScope === 'mutual') return isMutualFav(p.id);
  if (savedScope === 'mine') return isFav(p.id, who);
  if (savedScope === 'partner') return isFav(p.id, other);
  return isFav(p.id, who) || isFav(p.id, other);
}

function matches(p, f) {
  if (showSaved && !matchesSavedScope(p)) return false;
  if (shared && !sharedIds.has(p.id)) return false;
  if (!showSaved && !shared) {
    if (zone === 'sunrise' ? !p.sunrise : homeOf(p) !== zone || (zone !== 'visited' && !inKind(p))) return false;
    if (mode === 'five' ? !placesIn(zone).slice(0, 5).includes(p)
      : mode === 'near' ? routeMinutes(p) > 30
      : mode === 'far' ? routeMinutes(p) <= 60
      : mode === 'again' ? getVisitRecord(p.id)?.again !== 'yes'
      : zones[mode] ? zoneOf(p) !== mode
      : kinds[mode] ? !inKind(p, mode)
      : mode === 'glass' ? p.access !== 'glass'
      : mode !== 'all' && !p.tags.includes(mode)) return false;
  }
  if ((f.max && routeMinutes(p) > f.max) || (f.city && areaOf(p) !== f.city) || (f.theme && !p.tags.includes(f.theme))) return false;
  if (f.space && p.access !== f.space) return false;
  if (f.reg && !p.reg) return false;
  if (f.gear === 'leash' && requiresCarrier(p)) return false;
  if (f.gear === 'carrier' && !requiresCarrier(p)) return false;
  if (f.gear === 'belt' && !needsBelt(p)) return false;
  if (f.open && !isOpenOnDay(p, f.open)) return false;
  return found(p);
}

function found(p) {
  const rec = getVisitRecord(p.id);
  const haystack = [
    p.name, p.category, p.area, p.address, p.tags.join(' '), p.description, p.tip, p.policy, p.sunrise?.point, p.sunrise?.parking, p.sunrise?.kind,
    label[p.access], zones[zoneOf(p)].name, zones[homeOf(p)].name, p.meal ? '식당 밥집' : '', inKind(p, 'cafe') ? '카페' : '', p.reg ? '식약처 등록' : '', rec?.memo || ''
  ].join(' ').toLowerCase();
  return $('#query').value.trim().toLowerCase().split(/\s+/).every(w => haystack.includes(w));
}

function selection(f = filters) {
  const both = showSaved || shared || zone === 'visited';
  const results = (both ? places : zone === 'sunrise' ? placesIn('sunrise') : listed(kind)).filter(p => matches(p, f)), sort = $('#order').value;
  if (sort === 'time') results.sort((a, b) => routeMinutes(a) - routeMinutes(b));
  if (sort === 'name') results.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  if (sort === 'pick' && showSaved) {
    results.sort((a, b) => Number(isMutualFav(b.id)) - Number(isMutualFav(a.id)));
  }
  if (sort === 'pick' && !shared && !showSaved && zone === 'visited') {
    const vmap = getVisitedMap();
    results.sort((a, b) => (vmap.get(b.id) || 0) - (vmap.get(a.id) || 0));
  }
  if (sort === 'pick' && shared) {
    const order = [...sharedIds];
    results.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }
  return results;
}

const favButton = p => `<button class="like" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="${p.name} 찜하기">${icon('heart')}</button>`;
const visitText = on => icon(on ? 'done' : 'circle') + (on ? '다녀왔어요' : '방문 체크');
const visitButton = p => `<button class="visit" data-visit="${p.id}" aria-pressed="${isVisited(p.id)}" aria-label="${p.name} 방문 체크">${visitText(isVisited(p.id))}</button>`;
const sunriseClock = mins => String(Math.floor(mins/60)).padStart(2,'0') + ':' + String(mins%60).padStart(2,'0');
const routeMinutes = p => (zone === 'sunrise' || p.sunriseOnly) ? (sunrisePlan(p.id)?.driveMax ?? p.minutes) : p.minutes;
const driveText = p => { const plan = (zone === 'sunrise' || p.sunriseOnly) && sunrisePlan(p.id); return plan ? '약 ' + plan.driveMin + '~' + plan.driveMax + '분' : (p.est ? '약 ' : '') + p.minutes + '분'; };
function sunrisePlanHTML(p, detailed = false) {
  const plan = sunrisePlan(p.id);
  if (!plan) return '';
  const {km,routeMin,driveMin,driveMax,parkingWalk,sunrise,arrive,depart,endpoint} = plan;
  return `<div class="sunCard"><b>1/1 추천 출발 ${sunriseClock(depart)} · 일출 ${sunriseClock(sunrise)}경</b><p>차량 약 ${driveMin}~${driveMax}분 · 도로 ${km.toFixed(1)}km</p><p>주차·도보 여유 ${parkingWalk}분 · 관람 위치 도착 목표 ${sunriseClock(arrive)}</p>${detailed ? `<p>출발지: 정자3동 행정복지센터(대평로 85)<br>경로 기준: ${escapeHTML(endpoint)} · OSRM 비실시간 기본 ${Math.round(routeMin)}분. 계획용 이동시간은 이보다 넉넉히 잡았어요.</p><p>일출 20분 전에 관람 위치 도착을 목표로 삼았어요. 새해 혼잡·결빙·주차 통제로 더 걸릴 수 있어요.</p>` : ''}</div>`;
}
const travel = p => `<span class="duration">${icon('car')} ${driveText(p)}</span>`;
const badge = p => `<span class="badge ${p.access}">${icon('paw')}${p.sunriseOnly ? '야외 동반 확인' : label[p.access]}</span>`;
const regTag = p => p.reg ? '<span class="reg">식약처 등록</span>' : '';
const drawing = p => landscape(p.scene).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
const naverPhotos = p => p.query ? 'https://map.naver.com/p/search/' + encodeURIComponent(p.query) : 'https://m.place.naver.com/place/' + p.id + '/photo';
const naverChip = p => `<a class="credit" target="_blank" rel="noopener noreferrer" href="${naverPhotos(p)}">${icon('camera')}네이버 사진 보기</a>`;
const photo = (p, url, n, eager) => `<img class="photo" src="${url}" alt="${p.name} 사진${n ? ' ' + n : ''}" ${eager ? '' : 'loading="lazy" '}decoding="async" referrerpolicy="no-referrer">`;

function gallery(p) {
  const set = photos[p.id];
  if (!set) return '';
  return `<div class="strip" tabindex="0" role="group" aria-label="${p.name} 사진 ${set.urls.length}장">${set.urls.map((url, i) => photo(p, url, i + 1, i === 0)).join('')}</div>
    <a class="credit" target="_blank" rel="noopener noreferrer" href="${set.link}">사진 ${set.credit}</a>`;
}

document.addEventListener('error', e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.classList.contains('photo')) return;
  const strip = img.closest('.strip'), failed = img.closest('.card');
  if (failed) img.parentElement.insertAdjacentHTML('beforeend', naverChip(byId.get(failed.dataset.id)));
  img.remove();
  if (strip && !strip.children.length) { strip.nextElementSibling?.remove(); strip.remove(); }
}, true);

function coupleFavBadgeHTML(p) {
  if (isMutualFav(p.id)) return '<span class="matchBadge">둘 다 찜 ❤️×2</span>';
  const other = partnerOf(getProfile());
  if (isFav(p.id, other)) return `<span class="partnerBadge">${PROFILES[other].name} 찜</span>`;
  return '';
}

function reviewCardHTML(p) {
  const rec = getVisitRecord(p.id);
  if (!rec) return '';
  const stamp = rec.again === 'yes' ? '<span class="stamp">또 갈래 👍</span>'
    : rec.again === 'once' ? '<span class="stamp once">한 번이면 충분 👌</span>'
    : '<span class="stamp once">다녀옴</span>';
  const yt = safeHttpUrl(rec.youtube);
  return `<div class="reviewSnap">
    <div class="reviewSnapTop">
      ${stamp}
      <div class="reviewSnapBtns">
        ${yt ? `<a class="yt" href="${escapeHTML(yt)}" target="_blank" rel="noopener noreferrer">구리 영상 ▶</a>` : ''}
        <button type="button" data-review="${p.id}">${rec.memo || rec.again ? '후기 수정' : '후기 남기기'}</button>
      </div>
    </div>
    ${rec.memo ? `<p>${escapeHTML(rec.memo)}</p>` : ''}
  </div>`;
}

function card(p) {
  const [city, town] = p.area.split(' ');
  const name = p.name.replace(' 롯데프리미엄아울렛 의왕점', ' 의왕점').replace(' 시흥거북섬웨이브파크점', ' 거북섬점');
  const mutual = isMutualFav(p.id);
  const sun = p.sunrise && (zone === 'sunrise' || p.sunriseOnly) ? p.sunrise : null;
  const sunPic = sun?.photo;
  return `<article class="card ${mutual ? 'is-match' : ''}" data-id="${p.id}">
    <div class="art">${drawing(p)}${sunPic ? `<img class="photo sunrise-photo" src="${sunPic}" alt="${p.name} 현장 사진" loading="lazy">` : photos[p.id] ? photo(p, photos[p.id].urls[0]) : ''}${travel(p)}
      ${sunPic ? `<a class="credit" href="${sun.photoLink}" target="_blank" rel="noopener noreferrer">현장 사진 · 출처</a>` : photos[p.id] ? '' : naverChip(p)}</div>
    <div class="text">
      <div class="location">${city} · ${town}<span></span>${p.category} ${openBadgeHTML(p)}</div>
      <h3><button class="place" data-open="${p.id}" aria-haspopup="dialog">${name}${icon('right')}</button></h3>
      <p>${sun ? escapeHTML(sun.point) : p.description}</p>
      ${sun ? sunrisePlanHTML(p) : ''}
      ${sun ? `<div class="sunCard"><b>${escapeHTML(sun.kind)} · ${escapeHTML(sun.walk)}</b><p>주차: ${escapeHTML(sun.parking)}</p><a href="https://map.naver.com/p/search/${encodeURIComponent(sun.nav)}" target="_blank" rel="noopener noreferrer">주차 지도 ↗</a> ${sun.photoLink ? `<a href="${sun.photoLink}" target="_blank" rel="noopener noreferrer">${escapeHTML(sun.photoLabel || '사진·장소 자료')} ↗</a>` : ''}${sun.photoCredit ? `<small class="sunCredit">사진: ${escapeHTML(sun.photoCredit)}</small>` : ''}</div>` : ''}
      ${reviewCardHTML(p)}
      <div class="pet">${badge(p)}${regTag(p)}<span>${p.tip}</span></div>
    </div>
    ${visitButton(p)}${coupleFavBadgeHTML(p)}${favButton(p)}
  </article>`;
}

function showCards(list) {
  cards.innerHTML = list.map(card).join('');
}

// --- Leaflet Map View ---
async function renderMap(list) {
  $('#mapWrap').hidden = viewMode !== 'map';
  if (viewMode !== 'map') return;
  try {
    const L = await loadLeaflet();
    if (!leafletMap) {
      leafletMap = L.map('driveMap', { scrollWheelZoom: false }).setView([ORIGIN_SUWON.lat, ORIGIN_SUWON.lng], 11);
      addBaseTiles(L, leafletMap);
      markerLayer = L.layerGroup().addTo(leafletMap);
    }
    markerLayer.clearLayers();
    const bounds = [[ORIGIN_SUWON.lat, ORIGIN_SUWON.lng]];

    const originIcon = L.divIcon({
      className: '',
      html: '<div class="guri-pin origin" style="width:30px;height:30px">집</div>',
      iconSize: [30, 30], iconAnchor: [15, 15]
    });
    L.marker([ORIGIN_SUWON.lat, ORIGIN_SUWON.lng], { icon: originIcon })
      .bindPopup('<div class="map-popup"><div class="mp-area">출발지</div><h4>수원 정자3동 행정복지센터</h4><p>모든 드라이브 시간의 기준이에요.</p></div>')
      .addTo(markerLayer);

    for (const p of list) {
      const c = coordsOf(p);
      if (!c) continue;
      bounds.push([c.lat, c.lng]);
      const mutual = isMutualFav(p.id);
      const done = isVisited(p.id);
      const cls = mutual ? 'match' : done ? 'done' : zoneOf(p);
      const text = mutual ? '♥' : done ? '✓' : String(routeMinutes(p));
      const size = mutual ? 32 : 28;
      const pin = L.divIcon({
        className: '',
        html: `<div class="guri-pin ${cls}" style="width:${size}px;height:${size}px">${text}</div>`,
        iconSize: [size, size], iconAnchor: [size / 2, size / 2]
      });
      const mapUrl = p.query
        ? 'https://map.naver.com/p/search/' + encodeURIComponent(p.query)
        : 'https://map.naver.com/p/entry/place/' + p.id;
      const popupHtml = `<div class="map-popup">
        <div class="mp-area">${escapeHTML(p.area)} · ${driveText(p)} · ${label[p.access]}</div>
        <h4>${escapeHTML(p.name)}</h4>
        <p>${escapeHTML(p.tip)}</p>
        <div class="mp-acts">
          <button type="button" class="primary" data-map-open="${p.id}">자세히 보기</button>
          <a href="${mapUrl}" target="_blank" rel="noopener noreferrer">네이버 지도</a>
        </div>
      </div>`;
      L.marker([c.lat, c.lng], { icon: pin }).bindPopup(popupHtml).addTo(markerLayer);
    }

    setTimeout(() => {
      leafletMap.invalidateSize();
      if (bounds.length > 1) leafletMap.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    }, 60);
  } catch {
    $('#driveMap').innerHTML = '<div style="padding:40px;text-align:center;color:#586969;font-size:14px">오프라인 상태라 지도를 불러올 수 없어요. 목록 보기에서 바로 확인해 주세요.</div>';
  }
}

const headingOf = (k, z) => z !== 'visited' && z !== 'sunrise' && k === 'meal' ? (z === 'in' ? '실내 식당' : '야외 식당') : zones[z].name;

function render() {
  const both = showSaved || shared, list = selection();
  const picked = groups().filter(([key]) => filters[key] !== defaults[key]);
  const who = getProfile(), other = partnerOf(who);
  const allFavCount = getAllFavIds().size;
  const mutualCount = getMutualFavIds().size;

  $('#favCount').textContent = mutualCount ? `${allFavCount} (♥×2:${mutualCount})` : String(allFavCount);
  $('#saved').setAttribute('aria-pressed', String(showSaved));
  $('#filterN').hidden = !picked.length;
  $('#filterN').textContent = picked.length;
  $$('[data-zone]').forEach(el => el.setAttribute('aria-pressed', String(!both && el.dataset.zone === zone)));
  $$('[data-kind]').forEach(el => el.setAttribute('aria-pressed', String(!both && zone !== 'visited' && zone !== 'sunrise' && el.dataset.kind === kind)));
  $('#rouletteText').textContent = $('#rouletteTitle').textContent = zone === 'sunrise' && !both ? '해돋이 어디 갈까?' : kinds[both || zone === 'visited' ? 'cafe' : kind].pick;
  $('#rangeBasis').textContent = zone === 'sunrise' ? '근교·1시간 이상 포함' : '편도 1시간 이내';
  $('#sunriseAlert').hidden = both || zone !== 'sunrise';
  $$('[data-count]').forEach(el => { el.textContent = placesIn(el.dataset.count).length; });
  $('#modes').hidden = $('#note').hidden = both;
  $('#savedTabs').hidden = !showSaved;
  $('#send').hidden = both || zone !== 'visited' || !getVisitedMap().size;
  $('#note').textContent = view().note;

  if (showSaved) {
    $('#savedTabs').innerHTML = [
      ['all', `전체 찜 ${allFavCount}`],
      ['mutual', `둘 다 찜 ❤️×2 (${mutualCount})`, true],
      ['mine', `${PROFILES[who].name} 찜 ${getFavSet(who).size}`],
      ['partner', `${PROFILES[other].name} 찜 ${getFavSet(other).size}`]
    ].map(([k, txt, isMatch]) => `<button type="button" class="${isMatch ? 'matchTab' : ''}" data-saved-scope="${k}" aria-pressed="${savedScope === k}">${txt}</button>`).join('');
  }

  $('#modes').innerHTML = view().modes.map(([key, text, glyphName]) =>
    '<button data-mode="' + key + '" aria-pressed="' + (key === mode) + '">' + (glyphName ? icon(glyphName) : '') + text + '</button>'
  ).join('');

  // Long lists also get a row of city shortcuts (same value as the 지역 filter).
  const byCity = new Map();
  placesIn(zone).forEach(p => byCity.set(areaOf(p), (byCity.get(areaOf(p)) || 0) + 1));
  const showCities = !both && zone !== 'visited' && placesIn(zone).length > 30;
  $('#cities').hidden = !showCities;
  const scrolled = $('#cities').scrollLeft;
  $('#cities').innerHTML = !showCities ? '' : [['', '전체 지역', ''], ...[...byCity].sort((a, b) => b[1] - a[1]).map(([name, n]) => [name, name, n])]
    .map(([value, text, n]) => `<button type="button" data-city="${value}" aria-pressed="${filters.city === value}">${text}${n ? ` <b>${n}</b>` : ''}</button>`).join('');
  $('#cities').scrollLeft = scrolled;

  $('#active').innerHTML =
    (shared ? '<button data-clear="shared">공유받은 목록 ' + icon('close') + '</button>' : '') +
    (showSaved ? '<button data-clear="saved">찜한 곳 보기 ' + icon('close') + '</button>' : '') +
    picked.filter(([key]) => key !== 'city' || !showCities).map(([key, , opts]) => '<button data-clear="' + key + '">' + opts.find(([v]) => filters[key] === v)[1] + icon('close') + '</button>').join('');

  const heading = showSaved
    ? (savedScope === 'mutual' ? '둘 다 찜한 곳 ❤️×2' : savedScope === 'mine' ? `${PROFILES[who].name} 찜한 곳` : savedScope === 'partner' ? `${PROFILES[other].name} 찜한 곳` : '우리 찜한 장소')
    : shared ? '공유받은 장소' : headingOf(kind, zone);
  $('#count').innerHTML = heading + ' <em>' + list.length + '</em>';

  $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === viewMode)));
  cards.hidden = viewMode === 'map';
  if (viewMode === 'map') renderMap(list);
  else { $('#mapWrap').hidden = true; showCards(list); }

  $('#empty').hidden = !!list.length || viewMode === 'map';
  if (!list.length) {
    const noFav = showSaved && !allFavCount;
    const noMutual = showSaved && savedScope === 'mutual' && !mutualCount;
    const noVisit = !both && zone === 'visited' && !getVisitedMap().size;
    const allDone = !both && !noVisit && !placesIn(zone).length;
    $('#empty h2').textContent = noMutual ? '아직 둘 다 찜한 곳이 없어요.'
      : noFav ? '아직 찜한 곳이 없어요.'
      : noVisit ? '아직 다녀온 곳이 없어요.'
      : allDone ? '여기는 모두 다녀왔어요!'
      : '조건에 맞는 곳이 없어요.';
    const matched = ([k, z]) => placesIn(z, k).filter(found).length;
    // Look in the same kind first, then the other kind, then the visited list.
    const spots = [kind, kind === 'meal' ? 'cafe' : 'meal'].flatMap(k => [[k, 'in'], [k, 'out']]).concat([[kind, 'visited'], ['cafe','sunrise']])
      .filter(([k, z]) => z !== zone || (z !== 'visited' && k !== kind));
    const spot = noVisit ? [kind, 'in'] : allDone ? [kind, 'visited'] : both || !$('#query').value.trim() ? null : spots.find(matched) || null;
    const elsewhere = spot && !noVisit && !allDone ? matched(spot) : 0;
    const otherName = spot && (spot[0] !== kind && spot[1] !== 'visited' && spot[1] !== 'sunrise' ? `${kinds[spot[0]].name} · ${zones[spot[1]].name}` : headingOf(...spot));
    $('#empty p').textContent = noMutual ? '남편·아내 각자 하트를 누르고 동기화하면 겹치는 곳이 여기에 모여요.'
      : noFav ? '마음에 드는 장소에 하트를 눌러 보세요.'
      : noVisit ? '카드에 있는 ‘방문 체크’를 누르면 여기로 옮겨져요.'
      : allDone ? '‘다녀온 곳’에서 후기와 함께 다시 볼 수 있어요.'
      : elsewhere ? '‘' + otherName + '’에는 ' + elsewhere + '곳 있어요.'
      : '다른 검색어나 더 넓은 범위를 선택해 보세요.';
    $('#reset').textContent = spot ? otherName + ' 보기' : headingOf(kind, zone) + ' 전체 보기';
    $('#reset').dataset.kindTo = spot?.[0] || '';
    $('#reset').dataset.zoneTo = spot?.[1] || '';
  }
}

function baseURL() { return new URL(location.pathname, location.origin); }
function tabURL() {
  const url = baseURL();
  if (kind === 'meal' && zone !== 'visited') url.searchParams.set('kind', 'meal');
  if (zone !== 'in') url.searchParams.set('tab', zone);
  return url;
}
function openZone(next, nextKind = kind) {
  const both = showSaved || shared;
  zone = next; kind = next === 'sunrise' ? 'cafe' : nextKind; showSaved = shared = false;
  mode = 'all'; filters = { ...defaults };
  if (both) $('#query').value = '';
  history.replaceState(null, '', tabURL());
  render();
}
function reset(saved = false) {
  showSaved = saved;
  shared = false;
  mode = 'all'; filters = { ...defaults };
  $('#query').value = ''; $('#order').value = 'pick';
  history.replaceState(null, '', tabURL());
  render();
}

$('#reset').onclick = e => e.currentTarget.dataset.zoneTo ? openZone(e.currentTarget.dataset.zoneTo, e.currentTarget.dataset.kindTo || kind) : reset();
$('#query').oninput = () => render();
$('#order').onchange = () => render();
$('#saved').onclick = () => {
  if (!showSaved) savedScope = getMutualFavIds().size ? 'mutual' : 'all';
  reset(!showSaved);
  window.scrollTo(0, 0);
};
$$('[data-zone]').forEach(el => el.onclick = () => openZone(el.dataset.zone));
$$('[data-kind]').forEach(el => el.onclick = () => openZone(zone === 'visited' || zone === 'sunrise' ? 'in' : zone, el.dataset.kind));
$('#send').onclick = () => share();
$('#savedTabs').onclick = e => {
  const scope = e.target.closest('[data-saved-scope]')?.dataset.savedScope;
  if (!scope) return;
  savedScope = scope;
  render();
};
$('#modes').onclick = e => {
  const next = e.target.closest('[data-mode]')?.dataset.mode;
  if (!next) return;
  mode = next;
  render();
};
$('#cities').onclick = e => {
  const b = e.target.closest('[data-city]');
  if (!b) return;
  filters.city = b.dataset.city;
  render();
};
$('#active').onclick = e => {
  const k = e.target.closest('[data-clear]')?.dataset.clear;
  if (k === 'saved') showSaved = false;
  else if (k === 'shared') { shared = false; history.replaceState(null, '', tabURL()); }
  else if (k) filters[k] = defaults[k];
  render();
};
$$('[data-view]').forEach(btn => {
  btn.onclick = () => {
    viewMode = btn.dataset.view;
    render();
  };
});

// --- Filter Modal ---
function drawFilter() {
  $('#filterBody').innerHTML = groups().map(([k, title, choices]) => `<fieldset><legend>${title}</legend>
    ${choices.map(([v, text]) => `<button data-key="${k}" data-value="${v}" aria-pressed="${draft[k] === v}">${text}</button>`).join('')}
  </fieldset>`).join('');
  $('#apply').textContent = selection(draft).length + '곳 보기';
}
$('#filter').onclick = () => { draft = { ...filters }; drawFilter(); filterPanel.showModal(); };
$('#filterBody').onclick = e => {
  const key = e.target.dataset.key;
  if (!key) return;
  draft[key] = key === 'max' ? Number(e.target.dataset.value) : e.target.dataset.value;
  $$('[data-key="' + key + '"]').forEach(b => b.setAttribute('aria-pressed', String(b === e.target)));
  $('#apply').textContent = selection(draft).length + '곳 보기';
};
$('#apply').onclick = () => { filters = draft; filterPanel.close(); render(); };
$('#clear').onclick = () => { draft = { ...defaults }; drawFilter(); };
$('#basis').onclick = () => $('#info').showModal();

// --- Today's Roulette Picker 🎲 ---
let rouletteCond = 'unvisited';
function drawRoulette() {
  const conds = [
    ['unvisited', '안 가본 곳'],
    ['near', '30분 이내'],
    ['in', '실내만'],
    ['out', '야외만'],
    ['mutual', '둘 다 찜 ❤️×2']
  ];
  const everything = showSaved || shared || zone === 'visited' || rouletteCond === 'mutual';
  let candidates = places.filter(p => everything || (zone === 'sunrise' ? p.sunrise : inKind(p))).filter(p => {
    if (rouletteCond === 'unvisited') return !isVisited(p.id);
    if (rouletteCond === 'near') return !isVisited(p.id) && routeMinutes(p) <= 30;
    if (rouletteCond === 'in') return !isVisited(p.id) && zoneOf(p) === 'in';
    if (rouletteCond === 'out') return !isVisited(p.id) && zoneOf(p) === 'out';
    if (rouletteCond === 'mutual') return isMutualFav(p.id);
    return true;
  });
  const shuffled = [...candidates].sort(() => Math.random() - 0.5).slice(0, 3);
  $('#rouletteBody').innerHTML = `
    <div class="rConds" role="group" aria-label="뽑기 조건">
      ${conds.map(([k, txt]) => `<button type="button" data-rc="${k}" aria-pressed="${rouletteCond === k}">${txt}</button>`).join('')}
    </div>
    ${shuffled.length ? `
      <div class="rPicks">
        ${shuffled.map(p => `<button type="button" class="rPick" data-r-open="${p.id}">
          <div>
            <b>${escapeHTML(p.name)}</b>
            <small>${escapeHTML(p.area)} · ${escapeHTML(p.category)} · ${label[p.access]}</small>
            <small>${escapeHTML(p.description)}</small>
          </div>
          <span class="rTime">${driveText(p)}</span>
        </button>`).join('')}
      </div>
    ` : '<p style="color:#586969;font-size:14px;text-align:center;padding:18px 0">이 조건에 맞는 후보가 아직 없어요. 다른 조건을 눌러 보세요!</p>'}`;
}
$('#roulette').onclick = () => { drawRoulette(); $('#rouletteDialog').showModal(); };
$('#reroll').onclick = () => drawRoulette();
$('#rouletteBody').onclick = e => {
  const rc = e.target.closest('[data-rc]')?.dataset.rc;
  if (rc) { rouletteCond = rc; drawRoulette(); return; }
  const openId = e.target.closest('[data-r-open]')?.dataset.rOpen;
  if (openId) {
    $('#rouletteDialog').close();
    history.pushState({ opened: true }, '', '#' + openId);
    route();
  }
};

// --- Review Editor Modal ---
function openReviewModal(id) {
  const p = byId.get(id);
  if (!p) return;
  const rec = getVisitRecord(id) || { again: 'yes', memo: '', youtube: '' };
  let again = rec.again || 'yes';
  const dialog = $('#reviewDialog');
  $('#reviewTitle').textContent = `${p.name} · 구리 후기`;

  function drawForm() {
    $('#reviewForm').innerHTML = `
      <div class="choiceRow" role="group" aria-label="재방문 의사">
        <button type="button" data-again="yes" aria-pressed="${again === 'yes'}">또 갈래 👍 추천</button>
        <button type="button" data-again="once" aria-pressed="${again === 'once'}">한 번이면 충분 👌</button>
      </div>
      <label>구리랑 다녀온 한줄 메모
        <textarea name="memo" maxlength="140" placeholder="예: 주차 넓고 잔디밭에서 구리가 신나게 뛰었어요!">${escapeHTML(rec.memo || '')}</textarea>
      </label>
      <label>구리 유튜브 영상 링크 (선택)
        <input name="youtube" type="url" placeholder="https://youtube.com/shorts/..." value="${escapeHTML(rec.youtube || '')}">
      </label>
      <div class="actions" style="padding:8px 0 0;border:0;margin:0;position:static">
        <button type="button" data-dismiss>취소</button>
        <button type="submit" class="primary">후기 저장</button>
      </div>`;
    $('#reviewForm').querySelectorAll('[data-again]').forEach(b => {
      b.onclick = () => {
        again = b.dataset.again;
        $('#reviewForm').querySelectorAll('[data-again]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      };
    });
  }
  drawForm();
  $('#reviewForm').onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    saveVisitReview(id, { again, memo: fd.get('memo'), youtube: fd.get('youtube') });
    dialog.close();
    render();
    if (sheet.open && currentSheetId === id) showDetail(p);
    hint('구리랑 다녀온 후기를 저장했어요.');
  };
  dialog.showModal();
}

// --- Nearby Pairing (근처 함께 묶기 좋은 곳) ---
function nearbyPlaces(p) {
  const origin = coordsOf(p);
  if (!origin) return [];
  const typeOf = x => x.tags.includes('산책') ? 'walk' : kindOf(x);
  return places
    .filter(other => other.id !== p.id && (!other.sunriseOnly || p.sunriseOnly))
    .map(other => {
      const km = haversineKm(origin, coordsOf(other));
      const complementary = typeOf(other) !== typeOf(p);
      return { place: other, km, complementary };
    })
    .filter(x => x.km <= 7.5)
    .sort((a, b) => (a.km < 3 && b.km < 3 ? Number(b.complementary) - Number(a.complementary) : 0) || a.km - b.km)
    .slice(0, 3);
}

function showDetail(p) {
  currentSheetId = p.id;
  if (sheet.open) sheet.close();
  document.body.append($('#toast'));
  const rec = getVisitRecord(p.id);
  const mutual = isMutualFav(p.id);
  const nearby = nearbyPlaces(p);
  const sun = p.sunrise;
  const yt = safeHttpUrl(rec?.youtube);

  sheet.innerHTML = `
    <div class="art">${drawing(p)}${sun?.photo ? `<img class="photo sunrise-photo" src="${sun.photo}" alt="${p.name} 현장 사진"><a class="credit" href="${sun.photoLink}" target="_blank" rel="noopener noreferrer">현장 사진 · 출처</a>` : gallery(p)}${travel(p)}</div>
    <button data-dismiss class="round" aria-label="장소 닫기" autofocus>${icon('close')}</button>
    <div class="detail">
      <div class="location">${p.area}<span></span>${p.category} ${openBadgeHTML(p)}</div>
      <h2 id="sheetTitle">${p.name}</h2>
      ${mutual ? '<div class="detailMatch">❤️×2 남편·아내 둘 다 찜한 곳이에요!</div>' : ''}
      <p>${p.description}</p>
      <div class="quick"><a class="naverPhotos" target="_blank" rel="noopener noreferrer" aria-label="네이버 지도에서 ${p.name} 사진 더 보기" href="${naverPhotos(p)}">${icon('camera')}네이버 사진</a>${visitButton(p)}</div>
      ${rec ? `
        <div class="detailReview">
          <div class="detailReviewHead">
            <b>${rec.again === 'yes' ? '👍 또 갈래요' : rec.again === 'once' ? '👌 한 번이면 충분' : '✓ 다녀온 기록'}</b>
            <button type="button" data-review="${p.id}">${rec.memo ? '후기 수정' : '후기 쓰기'}</button>
          </div>
          ${rec.memo ? `<p style="margin:0;font-size:14px;color:#2b4744">${escapeHTML(rec.memo)}</p>` : '<p style="margin:0;font-size:13.5px;color:#586969">구리가 어땠는지 한줄 메모를 남겨 보세요.</p>'}
          ${yt ? `<a href="${escapeHTML(yt)}" target="_blank" rel="noopener noreferrer" style="font-size:13px;font-weight:800;color:#c22a1e">구리 유튜브 영상 보기 ▶</a>` : ''}
        </div>
      ` : ''}
      ${sun ? `<section class="sunDetail"><h3>일출 포인트</h3><p>${escapeHTML(sun.point)}</p><h3>주차·도보</h3><p>${escapeHTML(sun.parking)} · ${escapeHTML(sun.walk)}</p>${sunrisePlanHTML(p,true)}<h3>반려견 동반·주의사항</h3><p>${escapeHTML(sun.dog)}</p><p>${escapeHTML(sun.status || '')}</p><div class="sunLinks"><a href="https://map.naver.com/p/search/${encodeURIComponent(sun.nav)}" target="_blank" rel="noopener noreferrer">주차/관람 위치 지도 ↗</a><a href="${sun.source}" target="_blank" rel="noopener noreferrer">일출 근거 ↗</a>${sun.parkingSource ? `<a href="${sun.parkingSource}" target="_blank" rel="noopener noreferrer">주차 근거 ↗</a>` : ''}${sun.photoLink ? `<a href="${sun.photoLink}" target="_blank" rel="noopener noreferrer">${escapeHTML(sun.photoLabel || '사진·장소 자료')} ↗</a>` : ''}</div>${sun.photoCredit ? `<small>사진: ${escapeHTML(sun.photoCredit)} · 원본 비율 표시</small>` : ''}</section>` : ''}
      <div class="advice ${p.access}">${badge(p)}${regTag(p)}<b>${p.tip}</b><p>${p.policy}</p>
        ${p.reg ? `<p class="regNote">2026년 12월 31일에 식약처 ‘반려동물 동반 가능 업소’ 목록에서 확인했어요.</p>` : ''}
        <a target="_blank" rel="noopener noreferrer" href="${p.source}">${p.source.includes('foodsafetykorea') ? '식약처 등록 목록' : '동반 안내·후기'} ${icon('external')}</a>
      </div>
      <dl>
        <div><dt>주소</dt><dd><button data-address aria-label="주소 복사">${p.address} ${icon('copy')}</button></dd></div>
        <div><dt>주말</dt><dd>${p.hours}</dd></div>
        <div><dt>주차</dt><dd>${p.parking}</dd></div>
        ${p.phone ? '<div><dt>전화</dt><dd><a href="tel:' + p.phone + '">' + p.phone + '</a></dd></div>' : ''}
        <div><dt>출발</dt><dd>수원 정자3동 행정복지센터<br><small>${sun ? 'OSRM 도로 기반 계획용 약 ' + sunrisePlan(p.id).driveMin + '~' + sunrisePlan(p.id).driveMax + '분 (실시간 교통 미반영)' : (p.est ? '도로 경로로 계산한 대략적인 시간' : '2026. 12. 26. (토) 10:30 기준') + ' 약 ' + p.minutes + '분'}</small></dd></div>
      </dl>
      ${nearby.length ? `
        <div class="nearbyBox">
          <h3>근처 함께 묶기 좋은 곳</h3>
          <div class="nearbyList">
            ${nearby.map(({ place: np, km }) => {
              const estMin = Math.max(3, Math.round(km * 2.5));
              return `<button type="button" class="nearbyBtn" data-open="${np.id}">
                <div><strong>${escapeHTML(np.name)}</strong><small>${escapeHTML(np.category)} · ${label[np.access]}</small></div>
                <span class="nearbyDist">${km < 1 ? Math.round(km * 1000) + 'm' : km.toFixed(1) + 'km'} · 약 ${estMin}분</span>
              </button>`;
            }).join('')}
          </div>
        </div>
      ` : ''}
    </div>
    <div class="actions">${favButton(p)}
      <button id="one" aria-label="이 장소 공유">${icon('share')}</button>
      ${p.query ? `<a data-naver="search" class="primary" aria-label="네이버 지도에서 ${p.name} 찾기">${icon('route')} 네이버 지도에서 길찾기</a>` :
      `<a data-naver="map" aria-label="네이버 지도에서 ${p.name} 열기">${icon('pin')} 네이버 지도</a>
      <a data-naver="car" class="primary" aria-label="네이버 지도 자동차 길찾기">${icon('route')} 길찾기</a>`}
    </div>`;
  bindMapLinks(sheet, p, baseURL().href);
  $('[data-address]').onclick = () => copy(p.address.startsWith('충남 ') ? p.address : '경기 ' + p.address, '주소를 복사했어요.');
  $('#one').onclick = () => share(p);
  sheet.showModal();
  sheet.scrollTop = 0;
}

function dismiss(el) {
  if (el === sheet && history.state?.opened) {
    history.back();
    return;
  }
  el.close();
  if (el === sheet) {
    currentSheetId = null;
    const url = new URL(location.href);
    url.hash = '';
    history.replaceState(null, '', url);
  }
}

function route() {
  const p = byId.get(location.hash.slice(1));
  if (p) showDetail(p);
  else if (sheet.open) { currentSheetId = null; sheet.close(); }
}

window.addEventListener('popstate', route);
document.addEventListener('click', e => {
  const mapOpen = e.target.closest('[data-map-open]');
  if (mapOpen) {
    history.pushState({ opened: true }, '', '#' + mapOpen.dataset.mapOpen);
    route();
    return;
  }
  const button = e.target.closest('button');
  if (button?.hasAttribute('data-dismiss')) return dismiss(button.closest('dialog'));
  if (button?.dataset.fav) return changeFav(button.dataset.fav);
  if (button?.dataset.visit) return changeVisited(button.dataset.visit);
  if (button?.dataset.review) return openReviewModal(button.dataset.review);
  if (button?.dataset.open) {
    history.pushState({ opened: true }, '', '#' + button.dataset.open);
    route();
    return;
  }
  if (e.target instanceof HTMLDialogElement) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss(e.target);
  }
});

sheet.addEventListener('cancel', e => { e.preventDefault(); dismiss(sheet); });
sheet.addEventListener('close', () => {
  if (!sheet.open) {
    currentSheetId = null;
    cancelMapFallback();
    document.body.append($('#toast'));
  }
});

async function copy(value, success) {
  try {
    await navigator.clipboard.writeText(value);
    hint(success);
  } catch {
    const box = $('#copy');
    box.querySelector('h2').textContent = value.startsWith('https:') ? '링크 복사' : '주소 복사';
    box.querySelector('p').textContent = '아래 내용을 선택해 복사해 주세요.';
    const input = box.querySelector('input');
    input.value = value;
    box.showModal(); input.select();
  }
}

async function share(p) {
  const url = baseURL();
  let title = '구리랑 주말 드라이브';
  if (p) { url.hash = p.id; title += ' · ' + p.name + ' (' + driveText(p) + ')'; }
  else {
    const list = selection();
    if (!list.length) return hint('공유할 장소가 없어요.');
    if (!showSaved && !shared && zone === 'visited') {
      url.searchParams.set('visited', list.map(item => item.id).join(','));
      title = '구리랑 다녀온 곳 ' + list.length + '곳';
    } else if (!showSaved && !shared && list.length === placesIn(zone).length) {
      if (kind === 'meal') url.searchParams.set('kind', 'meal');
      url.searchParams.set('tab', zone);
      title += ' · ' + headingOf(kind, zone) + ' ' + list.length + '곳';
    } else {
      url.searchParams.set('list', list.map(item => item.id).join(','));
      title += ' · 같이 볼 ' + list.length + '곳';
    }
  }
  if (navigator.share) {
    try { await navigator.share({ title, text: title, url: url.href }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  await copy(url.href, '공유 링크를 복사했어요.');
}
$('#share').onclick = () => share();

// --- Weekend Suwon Weather Banner ---
async function initWeather() {
  try {
    const w = await fetchSuwonWeekendWeather();
    const bar = $('#weatherBar');
    bar.innerHTML = `
      <div class="w-days">
        ${w.picks.map(d => `<span class="w-pill">${d.icon} ${d.tag} ${d.min}°/${d.max}° <small>${d.pop >= 30 ? '강수 ' + d.pop + '%' : d.text}</small></span>`).join('')}
      </div>
      <div class="w-rec">
        <span>${escapeHTML(w.recommendText)}</span>
        <button type="button" data-w-zone="${w.recommendZone}">${w.recommendZone === 'in' ? '실내 보기 →' : '야외 보기 →'}</button>
      </div>`;
    bar.querySelector('[data-w-zone]').onclick = e => openZone(e.currentTarget.dataset.wZone);
    bar.hidden = false;
  } catch {}
}

// --- Legacy ?visited=... Merge Dialog (preserved!) ---
function closeMerge() {
  $('#merge').close();
  history.replaceState(null, '', tabURL());
}
if (receivedVisited.length) {
  const fresh = receivedVisited.filter(id => !isVisited(id));
  if (!fresh.length) {
    history.replaceState(null, '', tabURL());
    hint('받은 곳이 이미 모두 들어 있어요.');
  } else {
    $('#mergeTitle').textContent = '다녀온 곳 ' + fresh.length + '곳을 받았어요';
    $('#mergeList').replaceChildren(...fresh.map(id => {
      const item = document.createElement('li');
      item.textContent = byId.get(id).name;
      return item;
    }));
    $('#mergeNo').onclick = closeMerge;
    $('#mergeYes').onclick = () => {
      const now = Date.now();
      fresh.forEach((id, i) => setVisitedState(id, true, now - i));
      closeMerge();
      render();
      hint('내 목록에 합쳤어요.');
    };
    $('#merge').addEventListener('cancel', () => history.replaceState(null, '', tabURL()));
    $('#merge').showModal();
  }
}

// --- Couple UI, Realtime Sync, PWA ---
bindSyncButton($('#coupleSync'), { onToast: m => hint(m) });
bindInboxButton($('#coupleInbox'), { onToast: m => hint(m), defaultKind: 'drive' });
subscribe(() => {
  render();
  if (sheet.open && currentSheetId) {
    const p = byId.get(currentSheetId);
    if (p) showDetail(p);
  }
});
initSupabaseSync();
checkIncomingCoupleSync({ onToast: m => hint(m), onMerged: () => render() });
registerPWA('../sw.js');

render();
route();
initWeather();
