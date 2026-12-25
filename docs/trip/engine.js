import { landscape } from '../drive/scenes.js';
import {
  PROFILES, getProfile, subscribe, initSupabaseSync, registerPWA,
  getTripStatus, setTripStatus, getTripPack, setTripPackItem,
  getTripComments, addTripComment, deleteTripComment, escapeHTML
} from '../shared/sync.js';
import { bindSyncButton, bindInboxButton, checkIncomingCoupleSync } from '../shared/couple-ui.js';
import { loadLeaflet, addBaseTiles } from '../shared/map-loader.js';
import { TRIP_STATUS_META } from './trips.js';

const $ = s => document.querySelector(s);
const mapUrl = q => 'https://map.naver.com/p/search/' + encodeURIComponent(q);

const icon = d => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const glyph = {
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21ZM12 12a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z',
  tel: 'M6 3h3l2 5-2.5 1.6a12 12 0 0 0 5.9 5.9L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z',
  car: 'M4 16v-4l2-5h12l2 5v4M4 16h16M4 16v2m16-2v2M4 12h16M7.5 14h.01M16.5 14h.01',
  map: 'M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Zm6-2.5v13.5m6-11v13.5'
};

const drawing = scene => landscape(scene).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
const imgTag = (url, name, n) => `<img src="${url}" alt="${escapeHTML(name)} 사진 ${n + 1}" ${n ? 'loading="lazy" ' : ''}decoding="async" referrerpolicy="no-referrer">`;
const moving = s => s.move ? `<li class="move">${icon(glyph.car)}${escapeHTML(s.move)}</li>` : '';

export function renderTripPage(trip) {
  let current = Math.max(0, trip.days.findIndex((_, i) => location.hash === '#' + (i + 1)));
  let mapScope = 'off'; // 'off' | 'day' | 'all'
  let rainyOpen = false;
  let leafletMap = null, mapLayer = null;
  let timer;

  function hint(text) {
    clearTimeout(timer);
    const toast = $('#toast');
    toast.textContent = text;
    toast.classList.add('show');
    timer = setTimeout(() => toast.classList.remove('show'), 2300);
  }

  function stopHTML(s) {
    if (s.rest) {
      return `${moving(s)}<li class="stop rest"><time>${escapeHTML(s.time)}</time><div><h3>${escapeHTML(s.name)}</h3><p>${escapeHTML(s.text)}</p></div></li>`;
    }
    const facts = [['운영', s.hours], ['요금', s.fee], ['걷기', s.walk], ['주차', s.parking]].filter(([, v]) => v);
    const petClass = s.pet?.[0] || 'ok';
    return `${moving(s)}<li class="stop">
      <time>${escapeHTML(s.time)}</time>
      <article class="card">
        <div class="art">${drawing(s.scene || 'cottage')}
          ${s.photos?.length
            ? `<div class="strip" tabindex="0" role="group" aria-label="${escapeHTML(s.name)} 사진 ${s.photos.length}장">${s.photos.map((u, i) => imgTag(u, s.name, i)).join('')}</div><span class="credit">사진 ${escapeHTML(s.credit || '')}</span>`
            : `<a class="credit" target="_blank" rel="noopener noreferrer" href="${mapUrl(s.q || s.name)}">네이버에서 사진 보기</a>`}
        </div>
        <div class="text">
          <div class="kind">${escapeHTML(s.kind)}${s.video ? `<span class="tag">영상 ${escapeHTML(s.video)}</span>` : ''}${s.camp ? '<span class="tag camp">캠핑카 스팟</span>' : ''}${s.optional ? '<span class="tag plain">골라 가기</span>' : ''}</div>
          <h3>${escapeHTML(s.name)}</h3>
          <p>${escapeHTML(s.text)}</p>
          ${s.pet ? `<div class="pet ${petClass}"><b>${escapeHTML(s.pet[1])}</b>${escapeHTML(s.rule || '')}${s.source ? ` <a target="_blank" rel="noopener noreferrer" href="${s.source}">출처</a>` : ''}</div>` : ''}
          ${facts.length ? `<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapeHTML(v)}</dd></div>`).join('')}</dl>` : ''}
          ${s.extra ? `<p class="extra">${escapeHTML(s.extra)}</p>` : ''}
          <div class="links">
            <a class="main" target="_blank" rel="noopener noreferrer" href="${mapUrl(s.q || s.name)}" aria-label="네이버 지도에서 ${escapeHTML(s.name)} 보기">${icon(glyph.pin)}네이버 지도</a>
            ${s.tel ? `<a href="tel:${s.tel}" aria-label="${escapeHTML(s.name)}에 전화하기">${icon(glyph.tel)}전화</a>` : ''}
          </div>
        </div>
      </article>
    </li>`;
  }

  function renderMainShell() {
    const status = getTripStatus(trip.id, trip.defaultStatus);
    $('main').innerHTML = `
      <nav class="top" aria-label="페이지 이동">
        <a class="back" href="../">← 여행 일정</a>
        <div class="top-tools">
          <button id="coupleSync" class="guri-chip" type="button" aria-label="부부 동기화"></button>
          <button id="coupleInbox" class="guri-chip inbox-chip" type="button" aria-label="후보함"></button>
          <button id="kakaoCopy" class="top-btn kakao" type="button">카톡 요약</button>
          <button id="share" class="top-btn" type="button">공유</button>
        </div>
      </nav>

      <header class="hero">
        <img src="${trip.heroImg}" alt="" width="1200" height="276">
        <div>
          <div class="hero-meta">
            <span class="season-pill">${escapeHTML(trip.seasonLabel)}</span>
            <select id="tripStatusSelect" class="status-select ${status}" aria-label="여행 진행 상태">
              ${Object.entries(TRIP_STATUS_META).map(([k, v]) => `<option value="${k}" ${status === k ? 'selected' : ''}>${v.label}</option>`).join('')}
            </select>
          </div>
          <h1>${trip.heroTitleHtml}</h1>
          <p>${escapeHTML(trip.heroSubtitle)}</p>
        </div>
      </header>

      <ul class="facts">
        ${trip.facts.map(([b, t]) => `<li><b>${escapeHTML(b)}</b>${escapeHTML(t)}</li>`).join('')}
      </ul>

      <div class="map-bar">
        <div class="map-bar-btns" role="group" aria-label="동선 지도 보기">
          <button type="button" data-map="day" aria-pressed="false">${icon(glyph.map)}이 날 동선 지도</button>
          <button type="button" data-map="all" aria-pressed="false">${icon(glyph.pin)}전체 루트 지도</button>
        </div>
      </div>
      <div class="trip-map-wrap" id="tripMapWrap" hidden>
        <div id="tripMap" class="trip-map"></div>
      </div>

      <div class="plan">
        <div class="days" id="days" role="group" aria-label="날짜 고르기"></div>
        <section id="day" aria-live="polite"></section>
      </div>

      ${trip.budget ? `<section class="block" id="budgetBlock"><h2>예산 시뮬레이터</h2><div class="budget-card" id="budgetCard"></div></section>` : ''}

      ${trip.stays?.length ? `<section class="block"><h2>${escapeHTML(trip.staysTitle || '숙소')}</h2><div class="stays" id="stays"></div></section>` : ''}

      <section class="block">
        <h2>부부 여행 메모</h2>
        <div class="comments-card" id="commentsBox"></div>
      </section>

      <section class="block two">
        <div>
          <div class="pack-head"><h2>챙길 것</h2><span class="pack-count" id="packCount">0 / ${trip.pack.length}</span></div>
          <ul class="pack" id="pack"></ul>
        </div>
        <div>
          <h2>가기 전에</h2>
          <ul class="notes">
            ${trip.notes.map(([b, t]) => `<li><b>${escapeHTML(b)}</b> ${escapeHTML(t)}</li>`).join('')}
          </ul>
        </div>
      </section>

      ${trip.videos?.length ? `
        <section class="block">
          <h2>참고한 영상</h2>
          <div class="videos">
            ${trip.videos.map(v => `<a href="${v.url}" target="_blank" rel="noopener noreferrer"><img src="${v.thumb}" alt="" referrerpolicy="no-referrer" loading="lazy"><span><b>${escapeHTML(v.title)}</b>${escapeHTML(v.sub)}</span></a>`).join('')}
          </div>
        </section>
      ` : ''}

      <footer>${escapeHTML(trip.footer)}</footer>
    `;

    $('#tripStatusSelect').onchange = e => {
      const val = e.target.value;
      setTripStatus(trip.id, val);
      e.target.className = 'status-select ' + val;
      hint(`여행 상태를 ‘${TRIP_STATUS_META[val].short}’으로 바꿨어요.`);
    };

    $('#share').onclick = async () => {
      const url = location.origin + location.pathname;
      if (navigator.share) { try { await navigator.share({ title: trip.title, url }); } catch {} return; }
      try { await navigator.clipboard.writeText(url); hint('링크를 복사했어요.'); } catch { hint('주소창의 링크를 복사해 주세요.'); }
    };

    $('#kakaoCopy').onclick = async () => {
      const summary = [
        `🐾 [${trip.title}] ${trip.heroSubtitle}`,
        '',
        ...trip.days.map(d => `• ${d.title} (${d.short}): ${d.head}`),
        '',
        `👉 일정 자세히 보기: ${location.origin + location.pathname}`
      ].join('\n');
      try { await navigator.clipboard.writeText(summary); hint('카톡 일정 요약을 복사했어요!'); }
      catch { prompt('아래 요약을 복사해 주세요.', summary); }
    };

    document.querySelectorAll('[data-map]').forEach(btn => {
      btn.onclick = () => {
        const next = btn.dataset.map;
        mapScope = mapScope === next ? 'off' : next;
        updateMap();
      };
    });

    if (trip.stays?.length) {
      $('#stays').innerHTML = trip.stays.map(s => `<article class="card">
        <div class="art">${drawing(s.scene || 'cabin')}${s.photo ? `<div class="strip">${imgTag(s.photo, s.name, 0)}</div><span class="credit">사진 ${escapeHTML(s.credit || '반려생활')}</span>` : ''}</div>
        <div class="text">
          <div class="kind">${escapeHTML(s.facts.split(' · ')[0])}<span class="tag">${escapeHTML(s.tag)}</span></div>
          <h3>${escapeHTML(s.name)}</h3>
          <p>${escapeHTML(s.text)}</p>
          <p class="extra">${escapeHTML(s.facts.split(' · ').slice(1).concat(s.near || []).join(' · '))}</p>
          <div class="links">
            ${s.link ? `<a class="main" target="_blank" rel="noopener noreferrer" href="${s.link}">${escapeHTML(s.linkText || '정보 보기')}</a>` : ''}
            <a class="${s.link ? '' : 'main'}" target="_blank" rel="noopener noreferrer" href="${mapUrl(s.q || s.name)}">${icon(glyph.pin)}네이버 지도</a>
          </div>
        </div>
      </article>`).join('');
    }

    if (trip.budget) renderBudget();
    renderPack();
    renderComments();
    drawDay();

    bindSyncButton($('#coupleSync'), { onToast: hint });
    bindInboxButton($('#coupleInbox'), { onToast: hint, defaultKind: 'trip' });
  }

  function drawDay() {
    const d = trip.days[current];
    $('#days').innerHTML = trip.days.map((x, i) => `<button type="button" data-day="${i}" aria-pressed="${i === current}"><b>${escapeHTML(x.title)}</b>${escapeHTML(x.short)}</button>`).join('');
    const rainyHtml = d.rainy?.length ? `
      <div class="rainy-box">
        <button type="button" class="rainy-toggle" id="rainyToggle" aria-expanded="${rainyOpen}">
          <span>☔ 비 올 때 플랜 B (${d.rainy.length}곳)</span>
          <span>${rainyOpen ? '접기 ▲' : '펼치기 ▼'}</span>
        </button>
        <div class="rainy-list" id="rainyList" ${rainyOpen ? '' : 'hidden'}>
          ${d.rainy.map(r => `<div class="rainy-item">
            <b>${escapeHTML(r.name)}</b>
            <span>${escapeHTML(r.text)}</span>
            ${r.q ? `<div><a href="${mapUrl(r.q)}" target="_blank" rel="noopener noreferrer">네이버 지도 보기 ↗</a></div>` : ''}
          </div>`).join('')}
        </div>
      </div>` : '';

    $('#day').innerHTML = `
      <div class="lead"><h2>${escapeHTML(d.head)}</h2><p>${escapeHTML(d.lead)}</p></div>
      ${rainyHtml}
      <ol>
        ${d.start ? `<li class="move">${icon(glyph.car)}${escapeHTML(d.start.join(' · '))}</li>` : ''}
        ${d.stops.map(stopHTML).join('')}
        ${d.end ? `<li class="move">${icon(glyph.car)}${escapeHTML(d.end[0])}</li><li class="stop rest"><time>출발</time><div><h3>집으로</h3><p>${escapeHTML(d.end[1])}</p></div></li>` : ''}
      </ol>
      ${current < trip.days.length - 1 ? `<button type="button" class="next" data-day="${current + 1}">${escapeHTML(trip.days[current + 1].title)} 보기 · ${escapeHTML(trip.days[current + 1].head)}</button>` : ''}`;

    const rt = $('#rainyToggle');
    if (rt) {
      rt.onclick = () => {
        rainyOpen = !rainyOpen;
        rt.setAttribute('aria-expanded', String(rainyOpen));
        rt.lastElementChild.textContent = rainyOpen ? '접기 ▲' : '펼치기 ▼';
        $('#rainyList').hidden = !rainyOpen;
      };
    }

    if (mapScope === 'day') updateMap();
  }

  async function updateMap() {
    document.querySelectorAll('[data-map]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.map === mapScope)));
    const wrap = $('#tripMapWrap');
    wrap.hidden = mapScope === 'off';
    if (mapScope === 'off') return;

    const points = [];
    const targetDays = mapScope === 'all' ? trip.days : [trip.days[current]];
    targetDays.forEach((d, di) => {
      d.stops.forEach(s => {
        if (Array.isArray(s.coords)) {
          points.push({ ...s, dayTitle: d.title, dayIdx: mapScope === 'all' ? di : current });
        }
      });
    });

    if (!points.length) return;
    try {
      const L = await loadLeaflet();
      if (!leafletMap) {
        leafletMap = L.map('tripMap', { scrollWheelZoom: false }).setView(points[0].coords, 10);
        addBaseTiles(L, leafletMap);
        mapLayer = L.layerGroup().addTo(leafletMap);
      }
      mapLayer.clearLayers();
      const latlngs = points.map(p => p.coords);
      if (latlngs.length > 1) {
        L.polyline(latlngs, { color: '#176953', weight: 3.2, opacity: 0.78, dashArray: '7 7' }).addTo(mapLayer);
      }
      points.forEach((p, idx) => {
        const pin = L.divIcon({
          className: '',
          html: `<div class="trip-pin ${p.camp ? 'alt' : ''}">${idx + 1}</div>`,
          iconSize: [28, 28], iconAnchor: [14, 14]
        });
        L.marker(p.coords, { icon: pin })
          .bindPopup(`<div style="font-family:Pretendard,system-ui,sans-serif;min-width:165px">
            <div style="font-size:11px;font-weight:700;color:#176953">${escapeHTML(p.dayTitle)} · ${escapeHTML(p.time || '')}</div>
            <div style="font-size:15px;font-weight:800;color:#163c3e;margin:2px 0 4px">${escapeHTML(p.name)}</div>
            <div style="font-size:12px;color:#526462;margin-bottom:7px">${escapeHTML(p.kind || '')}</div>
            <a href="${mapUrl(p.q || p.name)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:5px 10px;border-radius:8px;background:#163c3e;color:#fff;font-size:12px;font-weight:700;text-decoration:none">네이버 지도 ↗</a>
          </div>`)
          .addTo(mapLayer);
      });
      setTimeout(() => {
        leafletMap.invalidateSize();
        leafletMap.fitBounds(latlngs, { padding: [36, 36], maxZoom: 13 });
      }, 60);
    } catch {
      $('#tripMap').innerHTML = '<div style="padding:36px;text-align:center;color:#566967;font-size:14px">오프라인 상태라 지도를 불러올 수 없어요.</div>';
    }
  }

  function renderBudget() {
    const b = trip.budget;
    let vanKey = b.vans[0].key;
    let campNights = b.defaultCampNights;
    let foodKey = b.foods[1]?.key || b.foods[0].key;

    function drawBudget() {
      const van = b.vans.find(v => v.key === vanKey) || b.vans[0];
      const food = b.foods.find(f => f.key === foodKey) || b.foods[0];
      const campCost = campNights * b.campNightRate;
      const total = van.cost + campCost + food.cost + b.fixedCost;
      const fmtMan = n => (n / 10000).toFixed(n % 10000 === 0 ? 0 : 1) + '만';

      $('#budgetCard').innerHTML = `
        <div class="budget-total">
          <div><small>최종 예상 총 경비 (${b.totalNights}박)</small><strong>${total.toLocaleString()}원</strong></div>
          <div class="budget-subs">
            <div class="budget-sub"><span>캠핑카</span><b>${fmtMan(van.cost)}</b></div>
            <div class="budget-sub"><span>캠핑장</span><b>${fmtMan(campCost)}</b></div>
            <div class="budget-sub"><span>식비</span><b>${fmtMan(food.cost)}</b></div>
            <div class="budget-sub"><span>유류·기타</span><b>${fmtMan(b.fixedCost)}</b></div>
          </div>
        </div>
        <div class="budget-controls">
          <div class="budget-ctrl">
            <span class="b-head">차량 등급</span>
            <div class="van-btns">
              ${b.vans.map(v => `<button type="button" data-van="${v.key}" aria-pressed="${v.key === vanKey}">${escapeHTML(v.label)}<span>${fmtMan(v.cost)}/${b.totalNights}박</span></button>`).join('')}
            </div>
          </div>
          <div class="budget-ctrl">
            <label for="campRange"><span>유료 캠핑장</span><span style="color:#176953">${campNights}박 (차박 ${b.totalNights - campNights}박)</span></label>
            <input id="campRange" type="range" min="0" max="${b.totalNights}" value="${campNights}">
            <div style="display:flex;justify-content:space-between;font-size:12px;color:#566967"><span>0박(올차박)</span><span>${b.defaultCampNights}박(추천)</span><span>${b.totalNights}박</span></div>
          </div>
          <div class="budget-ctrl">
            <label for="foodSelect">식비 플랜</label>
            <select id="foodSelect">
              ${b.foods.map(f => `<option value="${f.key}" ${f.key === foodKey ? 'selected' : ''}>${escapeHTML(f.label)} (${fmtMan(f.cost)})</option>`).join('')}
            </select>
          </div>
        </div>`;

      $('#budgetCard').querySelectorAll('[data-van]').forEach(btn => {
        btn.onclick = () => { vanKey = btn.dataset.van; drawBudget(); };
      });
      $('#campRange').oninput = e => { campNights = Number(e.target.value); drawBudget(); };
      $('#foodSelect').onchange = e => { foodKey = e.target.value; drawBudget(); };
    }
    drawBudget();
  }

  function renderPack() {
    const done = getTripPack(trip.id);
    $('#pack').innerHTML = trip.pack.map((x, i) => `<li><label><input type="checkbox" value="${i}" ${done.has(i) ? 'checked' : ''}><span>${escapeHTML(x)}</span></label></li>`).join('');
    $('#packCount').textContent = `${done.size} / ${trip.pack.length} 완료`;
    $('#pack').onchange = e => {
      setTripPackItem(trip.id, Number(e.target.value), e.target.checked);
      $('#packCount').textContent = `${getTripPack(trip.id).size} / ${trip.pack.length} 완료`;
    };
  }

  let selectedAuthor = getProfile();
  function renderComments() {
    const saved = getTripComments(trip.id);
    const list = saved.length ? saved : (trip.seedComments || []);
    const isSeed = !saved.length && Boolean(trip.seedComments?.length);
    const whoName = { husband: '남편', wife: '아내', guri: '구리 🐾' };

    $('#commentsBox').innerHTML = `
      <div class="comments-head">
        <div>
          <strong style="font-size:16px">같이 정하는 메모 (${list.length})</strong>
          <p>가고 싶은 곳이나 바꿀 일정을 남기면 동기화로 바로 공유돼요.</p>
        </div>
        <button type="button" class="top-btn kakao" id="copyCommentsBtn">메모 카톡 복사</button>
      </div>
      <div class="comments-list">
        ${list.length ? list.map(c => `
          <div class="cmt ${c.by}">
            <div class="cmt-top">
              <div style="display:flex;align-items:center;gap:6px">
                <span class="cmt-who">${whoName[c.by] || '가족'}</span>
                <span class="cmt-day">${escapeHTML(c.day)}</span>
              </div>
              ${!isSeed ? `<button type="button" class="cmt-del" data-del-cmt="${escapeHTML(c.id)}">삭제</button>` : '<span style="font-size:11.5px;color:#73837f">예시</span>'}
            </div>
            <p>${escapeHTML(c.text)}</p>
          </div>`).join('') : '<p style="font-size:14px;color:#566967;text-align:center;padding:12px 0">아직 남긴 메모가 없어요. 첫 의견을 남겨 보세요!</p>'}
      </div>
      <form class="cmt-form" id="cmtForm">
        <div class="cmt-row">
          <div class="cmt-authors" role="group" aria-label="작성자">
            <button type="button" data-author="wife" aria-pressed="${selectedAuthor === 'wife'}">아내</button>
            <button type="button" data-author="husband" aria-pressed="${selectedAuthor === 'husband'}">남편</button>
            <button type="button" data-author="guri" aria-pressed="${selectedAuthor === 'guri'}">구리 🐾</button>
          </div>
          <select name="day" aria-label="대상 일차">
            <option value="전체 일정">전체 일정</option>
            ${trip.days.map(d => `<option value="${escapeHTML(d.title + ' ' + d.short)}">${escapeHTML(d.title)} · ${escapeHTML(d.short)}</option>`).join('')}
          </select>
        </div>
        <div class="cmt-input-row">
          <input name="text" required maxlength="240" placeholder="예: 여기 숙소 너무 좋다! 2일차에 꼭 넣자" autocomplete="off">
          <button type="submit">등록</button>
        </div>
      </form>`;

    $('#commentsBox').querySelectorAll('[data-author]').forEach(btn => {
      btn.onclick = () => {
        selectedAuthor = btn.dataset.author;
        $('#commentsBox').querySelectorAll('[data-author]').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
      };
    });
    $('#commentsBox').querySelectorAll('[data-del-cmt]').forEach(btn => {
      btn.onclick = () => {
        deleteTripComment(trip.id, btn.dataset.delCmt);
        renderComments();
        hint('메모를 삭제했어요.');
      };
    });
    $('#cmtForm').onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      addTripComment(trip.id, { by: selectedAuthor, day: fd.get('day'), text: fd.get('text') });
      renderComments();
      hint('메모를 남겼어요!');
    };
    $('#copyCommentsBtn').onclick = async () => {
      const txt = `💌 [${trip.title}] 부부 메모\n\n` +
        list.map(c => `• ${whoName[c.by] || '가족'} (${c.day}): ${c.text}`).join('\n') +
        `\n\n👉 ${location.origin + location.pathname}`;
      try { await navigator.clipboard.writeText(txt); hint('부부 메모를 카톡용으로 복사했어요!'); }
      catch { prompt('아래 메모를 복사해 주세요.', txt); }
    };
  }

  document.addEventListener('click', e => {
    const next = e.target.closest('[data-day]');
    if (!next) return;
    const jump = next.classList.contains('next');
    current = Number(next.dataset.day);
    rainyOpen = false;
    history.replaceState(null, '', '#' + (current + 1));
    drawDay();
    if (jump || $('#days').getBoundingClientRect().top <= 0) $('#day').scrollIntoView();
    if (!jump) $(`#days [data-day="${current}"]`)?.focus({ preventScroll: true });
  });

  document.addEventListener('error', e => {
    if (e.target.tagName !== 'IMG') return;
    const strip = e.target.closest('.strip');
    e.target.remove();
    if (strip && !strip.children.length) { strip.nextElementSibling?.remove(); strip.remove(); }
  }, true);

  window.addEventListener('hashchange', () => {
    const i = trip.days.findIndex((_, n) => location.hash === '#' + (n + 1));
    if (i >= 0 && i !== current) { current = i; rainyOpen = false; drawDay(); }
  });

  renderMainShell();
  subscribe(kind => {
    if (kind === 'profile') selectedAuthor = getProfile();
    const sel = $('#tripStatusSelect');
    if (sel) {
      const st = getTripStatus(trip.id, trip.defaultStatus);
      sel.value = st;
      sel.className = 'status-select ' + st;
    }
    renderPack();
    renderComments();
  });
  initSupabaseSync();
  checkIncomingCoupleSync({ onToast: hint, onMerged: () => { renderPack(); renderComments(); } });
  registerPWA('../../sw.js');
}
