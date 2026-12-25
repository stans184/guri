import { places } from './places.js?v=6';
import { photos } from './photos.js?v=7';
import { landscape, panorama } from './scenes.js';
import { bindMapLinks, cancelMapFallback } from './naver.js?v=5';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const glyph = {
  external:'M7 17 17 7M7 7h10v10', share:'M12 15V3m-4 4 4-4 4 4M7 10H5q-2 0-2 2v7q0 2 2 2h14q2 0 2-2v-7q0-2-2-2h-2',
  heart:'M12 21C9 18 2 14 2 8.5 2 3 9 1 12 6 15 1 22 3 22 8.5 22 14 15 18 12 21Z',
  pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12Zm3-12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.2',
  star:'m12 2 3 6.5 7 .8-5.3 5 1.6 7.1L12 18l-6.3 3.4 1.6-7.1-5.3-5 7-.8Z',
  paw:'M7 11C4 10 4 4 7 4s4 8 0 7Zm9.5 0c-4 1-3-7 .3-7s2.7 6-.3 7ZM2.7 15C.2 14-.4 9 2 9s4.2 7 .7 6Zm18.5 0c-3.4 1-1.8-6 .7-6s1.9 5-.7 6ZM5 18c0-2.8 4-6.5 7-6.5s7 3.7 7 6.5-2.2 3.6-5 2.7a6.6 6.6 0 0 0-4 0C7.2 21.6 5 20.8 5 18Z',
  car:'M3 11 5.4 5.6Q6 4 8 4h8q2 0 2.6 1.6L21 11v7H3ZM3 11h18M7 14.5h1m8 0h1M5 18v2m14-2v2M2 9h1m18 0h1',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',filter:'M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm6 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  sort:'M7 20V4L3 8m14-4v16l4-4',down:'m6 9 6 6 6-6', up:'M12 20V4m-6 6 6-6 6 6',
  close:'M5 5l14 14M5 19 19 5', right:'m9 5 7 7-7 7', time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-9-5v5l4 2',
  circle:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', done:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12.4l2.8 2.7L16 9.6',
  home:'M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-5h4v5', tree:'M12 21v-9m0 4 3-2.5M12 3c-4 0-5.5 2.6-5 5-3 1-3 6 1 6.5h8c4-.5 4-5.5 1-6.5.5-2.4-1-5-5-5Z', camera:'M4 7h3l2-2.5h6L17 7h3v12H4ZM15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
  route:'m4 10 17-7-7 17-2-8-8-2Z',copy:'M9 9h11v12H9zM4 15V3h11',check:'m4 12 5 5L20 6'
};
function icon(type) {
  const solid = type === 'paw';
  return '<svg aria-hidden="true" class="icon '+ type +'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(solid ? .5 : 1.9)+'" fill="'+(solid?'currentColor':'none')+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph[type]+'"/></svg>';
}
$$('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });
$('.panorama').innerHTML = panorama();
const areaOf = place => place.area.split(' ')[0];
const label = {in:'실내 동반', room:'실내 지정석', check:'실내 · 전화 확인', glass:'야외 · 온실', out:'야외만'};
const zoneOf = p => ['glass','out'].includes(p.access) ? 'out' : 'in';
const zones = {
  in:{name:'실내 동반', note:'추운 날에도 안에서 같이 쉴 수 있는 곳이에요. ‘전화 확인’이 붙은 곳은 실내 자리를 먼저 물어보세요.',
    modes:[['all','전체'],['five','추천 5곳','star'],['near','30분 이내','car'],['빵','베이커리'],['브런치','브런치']]},
  out:{name:'야외 한정', note:'테라스·정원·산책로만 함께할 수 있어요. 겨울엔 테라스를 닫는 곳도 있으니 출발 전에 전화로 확인해 주세요.',
    modes:[['all','전체'],['five','추천 5곳','star'],['near','30분 이내','car'],['glass','온실'],['산책','산책']]},
  visited:{name:'다녀온 곳', note:'‘방문 체크’를 누른 곳이 여기로 모여요. 한 번 더 누르면 원래 목록으로 돌아가요.',
    modes:[['all','전체'],['in','실내'],['out','야외']]}
};
const byId = new Map(places.map(p=>[p.id, p]));
// ?view=five links shared before the indoor/outdoor split keep opening the same five.
const originalFive = ['1209165075','1990580267','1450712156','1774195386','1682976505'];
const storageKey = 'guri.weekends.favorites.v1';
const visitedKey = 'guri.weekends.visited.v1';
const defaults = {city:'',theme:'',space:'',max:60};
// A visited place leaves its own list and lives in 'visited' until it is unchecked.
const homeOf = p => visited.has(p.id) ? 'visited' : zoneOf(p);
const placesIn = key => places.filter(p => homeOf(p) === key);
// Filter choices follow what is on screen: one zone, or everything in saved and shared lists.
const pool = () => showSaved || shared ? places : placesIn(zone);
const groups = () => [
  ['max','편도 시간',[[30,'30분 이내'],[45,'45분 이내'],[60,'1시간 이내']]],
  ['city','지역',[['','전체'], ...Array.from(new Set(pool().map(areaOf))).sort().map(k=>[k,k])]],
  ['space','앉는 자리',[['','전체'], ...Object.entries(label).filter(([k])=>pool().some(p=>p.access===k))]],
  ['theme','분위기와 메뉴',[['','전체'], ...[['한옥','한옥'],['물가','물가'],['정원','정원'],['빵','베이커리'],['브런치','브런치'],['산책','산책']].filter(([k])=>pool().some(p=>p.tags.includes(k)))]]
];
let filters = {...defaults}, draft, zone = 'in', mode = 'all', showSaved = false;
let favs = new Set(), visited = new Map(), timer; // visited: id → when it was checked
const asIds = data => Array.isArray(data) ? data.filter(id=>byId.has(id)) : [];
try { favs = new Set(asIds(JSON.parse(localStorage.getItem(storageKey)))); } catch {}
try {
  const stored = JSON.parse(localStorage.getItem(visitedKey)) || {};
  visited = new Map(asIds(Object.keys(stored)).map(id => [id, Number(stored[id]) || 0]));
} catch {}
const params = new URLSearchParams(location.search);
const received = asIds(params.get('visited')?.split(','));
const sharedIds = new Set(asIds(params.get('list')?.split(',')));
let shared = sharedIds.size > 0;
if (!shared && params.get('view') === 'five') { originalFive.forEach(id=>sharedIds.add(id)); shared=true; }
if (received.length) zone='visited';
else if (Object.hasOwn(zones, params.get('tab'))) zone=params.get('tab');
if (byId.has(location.hash.slice(1))) zone=homeOf(byId.get(location.hash.slice(1)));
const sheet = $('#sheet'), filterPanel = $('#filters'), cards = $('#cards');

function hint(message, undo) {
  clearTimeout(timer);
  // A toast inside a modal needs to be in the same top layer.
  const toast = $('#toast');
  (document.querySelector('dialog[open]') || document.body).append(toast);
  toast.textContent = message;
  toast.classList.toggle('withUndo', !!undo);
  if (undo) {
    const button = document.createElement('button');
    button.textContent = '되돌리기';
    button.onclick = () => { toast.classList.remove('show'); undo(); };
    toast.append(button);
  }
  toast.classList.add('show');
  timer = setTimeout(()=>toast.classList.remove('show'), undo ? 5000 : 2150);
}
function storeVisited() {
  try { localStorage.setItem(visitedKey, JSON.stringify(Object.fromEntries(visited))); return true; } catch { return false; }
}
function setVisited(id, when) {
  if (when === undefined) visited.delete(id); else visited.set(id, when);
  const saved = storeVisited();
  render();
  $$('[data-visit="'+id+'"]').forEach(refreshVisit);
  return saved;
}
function changeVisited(id) {
  const before = visited.get(id), p = byId.get(id);
  const saved = setVisited(id, before === undefined ? Date.now() : undefined);
  hint(!saved ? '이 창을 열어 두는 동안만 저장돼요.' : before === undefined ? '다녀온 곳으로 옮겼어요.' : zones[zoneOf(p)].name+' 목록으로 돌려놨어요.',
    () => setVisited(id, before));
}
function changeFav(id) {
  const had = favs.has(id);
  if (had) favs.delete(id); else favs.add(id);
  let saved = true;
  try { localStorage.setItem(storageKey, JSON.stringify([...favs])); } catch { saved = false; }
  if (showSaved) render();
  else $('#favCount').textContent = favs.size;
  $$('[data-fav="'+id+'"]').forEach(el=>el.setAttribute('aria-pressed', String(!had)));
  hint(!saved ? '이 창을 열어 두는 동안만 저장돼요.' : had ? '찜을 해제했어요.' : '이 기기에 찜했어요.');
}
function matches(p, f) {
  if (showSaved && !favs.has(p.id)) return false;
  if (shared && !sharedIds.has(p.id)) return false;
  if (!showSaved && !shared) {
    if (homeOf(p) !== zone) return false;
    if (mode==='five' ? !placesIn(zone).slice(0,5).includes(p) : mode==='near' ? p.minutes > 30 :
      zones[mode] ? zoneOf(p) !== mode : mode==='glass' ? p.access !== 'glass' : mode!=='all' && !p.tags.includes(mode)) return false;
  }
  if (p.minutes > f.max || f.city && areaOf(p)!==f.city || f.theme && !p.tags.includes(f.theme)) return false;
  if (f.space && p.access!==f.space) return false;
  return found(p);
}
function found(p) {
  const haystack = [p.name,p.category,p.area,p.address,p.tags.join(' '),p.description,p.tip,p.policy,label[p.access],zones[zoneOf(p)].name,zones[homeOf(p)].name].join(' ').toLowerCase();
  return $('#query').value.trim().toLowerCase().split(/\s+/).every(w=>haystack.includes(w));
}
function selection(f=filters) {
  const results=places.filter(p=>matches(p,f)), sort=$('#order').value;
  if (sort==='time') results.sort((a,b)=>a.minutes-b.minutes);
  if (sort==='name') results.sort((a,b)=>a.name.localeCompare(b.name,'ko'));
  if (sort==='pick' && !shared && !showSaved && zone==='visited') results.sort((a,b)=>visited.get(b.id)-visited.get(a.id));
  if (sort==='pick' && shared) {
    const order=[...sharedIds];
    results.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  }
  return results;
}

const favButton = p => `<button class="like" data-fav="${p.id}" aria-pressed="${favs.has(p.id)}" aria-label="${p.name} 찜하기">${icon('heart')}</button>`;
const visitText = on => icon(on ? 'done' : 'circle') + (on ? '다녀왔어요' : '방문 체크');
const visitButton = p => `<button class="visit" data-visit="${p.id}" aria-pressed="${visited.has(p.id)}" aria-label="${p.name} 방문 체크">${visitText(visited.has(p.id))}</button>`;
function refreshVisit(button) {
  const on = visited.has(button.dataset.visit);
  if (button.getAttribute('aria-pressed') === String(on)) return;
  button.setAttribute('aria-pressed', String(on));
  button.innerHTML = visitText(on);
}
const travel = p => `<span class="duration">${icon('car')} ${p.est?'약 ':''}${p.minutes}분</span>`;
const badge = p => `<span class="badge ${p.access}">${icon('paw')}${label[p.access]}</span>`;
// The illustration stays underneath, so a missing or broken photo falls back to it.
const drawing = p => landscape(p.scene).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
// Every place links to its own photos on Naver Map.
const naverPhotos = p => p.query ? 'https://map.naver.com/p/search/' + encodeURIComponent(p.query) : 'https://m.place.naver.com/place/' + p.id + '/photo';
const naverChip = p => `<a class="credit" target="_blank" rel="noopener noreferrer" href="${naverPhotos(p)}">${icon('camera')}네이버 사진 보기</a>`;
const photo = (p, url, n, eager) => `<img class="photo" src="${url}" alt="${p.name} 사진${n ? ' ' + n : ''}" ${eager ? '' : 'loading="lazy" '}decoding="async" referrerpolicy="no-referrer">`;
function gallery(p) {
  const set = photos[p.id];
  if (!set) return '';
  return `<div class="strip" tabindex="0" role="group" aria-label="${p.name} 사진 ${set.urls.length}장">${set.urls.map((url,i)=>photo(p,url,i+1,i===0)).join('')}</div>
    <a class="credit" target="_blank" rel="noopener noreferrer" href="${set.link}">사진 ${set.credit}</a>`;
}
// 'error' does not bubble, so listen while it is captured.
document.addEventListener('error', e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.classList.contains('photo')) return;
  const strip = img.closest('.strip'), failed = img.closest('.card');
  if (failed) img.parentElement.insertAdjacentHTML('beforeend', naverChip(byId.get(failed.dataset.id)));
  img.remove();
  if (strip && !strip.children.length) { strip.nextElementSibling?.remove(); strip.remove(); }
}, true);
function card(p) {
  const [city, town] = p.area.split(' ');
  const name = p.name.replace(' 롯데프리미엄아울렛 의왕점',' 의왕점').replace(' 시흥거북섬웨이브파크점',' 거북섬점');
  return `<article class="card" data-id="${p.id}">
    <div class="art">${drawing(p)}${photos[p.id] ? photo(p, photos[p.id].urls[0]) : ''}${travel(p)}
      ${photos[p.id] ? '' : naverChip(p)}</div>
    <div class="text">
      <div class="location">${city} · ${town}<span></span>${p.category}</div>
      <h3><button class="place" data-open="${p.id}" aria-haspopup="dialog">${name}${icon('right')}</button></h3>
      <p>${p.description}</p>
      <div class="pet">${badge(p)}<span>${p.tip}</span></div>
    </div>
    ${visitButton(p)}${favButton(p)}
  </article>`;
}
// Keep the cards already on screen so their photos do not blink when one is checked off.
function showCards(list) {
  const current = new Map([...cards.children].map(el => [el.dataset.id, el]));
  cards.replaceChildren(...list.map(p => {
    const old = current.get(p.id);
    if (old) {
      refreshVisit(old.querySelector('.visit'));
      old.querySelector('.like').setAttribute('aria-pressed', String(favs.has(p.id)));
      return old;
    }
    const template = document.createElement('template');
    template.innerHTML = card(p);
    return template.content.firstElementChild;
  }));
}
function render(){
  const both=showSaved||shared, list=selection(), picked=groups().filter(([key])=>filters[key]!==defaults[key]);
  $('#favCount').textContent=favs.size;
  $('#saved').setAttribute('aria-pressed',String(showSaved));
  $('#filterN').hidden=!picked.length;
  $('#filterN').textContent=picked.length;
  $$('[data-zone]').forEach(el=>el.setAttribute('aria-pressed',String(!both && el.dataset.zone===zone)));
  $$('[data-count]').forEach(el=>{ el.textContent=placesIn(el.dataset.count).length; });
  $('#modes').hidden=$('#note').hidden=both;
  $('#send').hidden=both || zone!=='visited' || !visited.size;
  $('#note').textContent=zones[zone].note;
  $('#modes').innerHTML=zones[zone].modes.map(([key,text,glyphName])=>'<button data-mode="'+key+'" aria-pressed="'+(key===mode)+'">'+(glyphName?icon(glyphName):'')+text+'</button>').join('');
  $('#active').innerHTML = (shared?'<button data-clear="shared">공유받은 목록 '+icon('close')+'</button>':'')+
    (showSaved?'<button data-clear="saved">이 기기에 찜한 곳 '+icon('close')+'</button>':'')+
    picked.map(([key,,opts])=>'<button data-clear="'+key+'">'+opts.find(([v])=>filters[key]===v)[1]+icon('close')+'</button>').join('');
  $('#count').innerHTML=(showSaved?'찜한 장소':shared?'공유받은 장소':zones[zone].name)+' <em>'+list.length+'</em>';
  showCards(list);
  $('#empty').hidden=!!list.length;
  if (!list.length){
    const noFav=showSaved&&!favs.size;
    const noVisit=!both&&zone==='visited'&&!visited.size, allDone=!both&&!noVisit&&!placesIn(zone).length;
    $('#empty h2').textContent=noFav?'아직 찜한 곳이 없어요.':noVisit?'아직 다녀온 곳이 없어요.':allDone?'여기는 모두 다녀왔어요!':'조건에 맞는 곳이 없어요.';
    // A search that only matches another tab should say so.
    const matched=key=>placesIn(key).filter(found).length;
    const other=noVisit?'in':allDone?'visited':both||!$('#query').value.trim()?'':Object.keys(zones).find(key=>key!==zone&&matched(key))||'';
    const elsewhere=other&&!noVisit&&!allDone?matched(other):0;
    $('#empty p').textContent=noFav?'마음에 드는 장소에 하트를 눌러 보세요.':noVisit?'카드에 있는 ‘방문 체크’를 누르면 여기로 옮겨져요.':allDone?'‘다녀온 곳’에서 다시 볼 수 있어요.':elsewhere?zones[other].name+' 탭에는 '+elsewhere+'곳 있어요.':'다른 검색어나 더 넓은 범위를 선택해 보세요.';
    $('#reset').textContent=other?zones[other].name+' 보기':zones[zone].name+' 전체 보기';
    $('#reset').dataset.zoneTo=other;
  }
}
function baseURL() {return new URL(location.pathname, location.origin);}
function tabURL() {
  const url=baseURL();
  if(zone!=='in') url.searchParams.set('tab',zone);
  return url;
}
function openZone(next) {
  const both=showSaved||shared;
  zone=next; showSaved=shared=false;
  mode='all'; filters={...defaults};
  if(both) $('#query').value='';
  history.replaceState(null,'',tabURL()); render();
}
function reset(saved=false) {
  showSaved=saved;
  shared=false;
  mode='all'; filters={...defaults};
  $('#query').value=''; $('#order').value='pick';
  history.replaceState(null,'',tabURL()); render();
}
$('#reset').onclick=e=>e.currentTarget.dataset.zoneTo?openZone(e.currentTarget.dataset.zoneTo):reset();
$('#query').oninput=()=>render();
$('#order').onchange=()=>render();
$('#saved').onclick=()=>{
  reset(!showSaved);
  window.scrollTo(0,0);
};
$$('[data-zone]').forEach(el=>el.onclick=()=>openZone(el.dataset.zone));
$('#send').onclick=()=>share();
$('#modes').onclick=e=>{
  const next=e.target.closest('[data-mode]')?.dataset.mode;
  if(!next) return;
  mode=next;
  render();
};
$('#active').onclick=e=>{
  const k=e.target.closest('[data-clear]')?.dataset.clear;
  if (k==='saved') showSaved=false;
  else if (k==='shared'){shared=false;history.replaceState(null,'',tabURL());}
  else if(k) filters[k]=defaults[k];
  render();
};

function drawFilter(){
  $('#filterBody').innerHTML=groups().map(([k,title,choices])=>`<fieldset><legend>${title}</legend>
    ${choices.map(([v,text])=>`<button data-key="${k}" data-value="${v}" aria-pressed="${draft[k]===v}">${text}</button>`).join('')}
  </fieldset>`).join('');
  $('#apply').textContent=selection(draft).length+'곳 보기';
}
$('#filter').onclick=()=>{draft={...filters};drawFilter();filterPanel.showModal();};
$('#filterBody').onclick=e=>{
  const key=e.target.dataset.key;
  if (!key) return;
  draft[key]=key==='max'?Number(e.target.dataset.value):e.target.dataset.value;
  const choices=$$('[data-key="'+key+'"]');
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b===e.target)));
  $('#apply').textContent=selection(draft).length+'곳 보기';
};
$('#apply').onclick=()=>{filters=draft;filterPanel.close();render();};
$('#clear').onclick=()=>{draft={...defaults};drawFilter();};
$('#basis').onclick=()=>$('#info').showModal();

function showDetail(p){
  if (sheet.open) sheet.close();
  document.body.append($('#toast'));
  sheet.innerHTML=`
    <div class="art">${drawing(p)}${gallery(p)}${travel(p)}</div>
    <button data-dismiss class="round" aria-label="장소 닫기" autofocus>${icon('close')}</button>
    <div class="detail">
      <div class="location">${p.area}<span></span>${p.category}</div>
      <h2 id="sheetTitle">${p.name}</h2>
      <p>${p.description}</p>
      <div class="quick"><a class="naverPhotos" target="_blank" rel="noopener noreferrer" aria-label="네이버 지도에서 ${p.name} 사진 더 보기" href="${naverPhotos(p)}">${icon('camera')}네이버 사진</a>${visitButton(p)}</div>
      <div class="advice ${p.access}">${badge(p)}<b>${p.tip}</b><p>${p.policy}</p>
        <a target="_blank" rel="noopener noreferrer" href="${p.source}">동반 안내·후기 ${icon('external')}</a>
      </div>
      <dl>
        <div><dt>주소</dt><dd><button data-address aria-label="주소 복사">${p.address} ${icon('copy')}</button></dd></div>
        <div><dt>주말</dt><dd>${p.hours}</dd></div>
        <div><dt>주차</dt><dd>${p.parking}</dd></div>
        ${p.phone?'<div><dt>전화</dt><dd><a href="tel:'+p.phone+'">'+p.phone+'</a></dd></div>':''}
        <div><dt>출발</dt><dd>수원 정자3동 행정복지센터<br><small>${p.est?'도로 경로로 계산한 대략적인 시간':'2026. 12. 26. (토) 10:30 기준'} 약 ${p.minutes}분</small></dd></div>
      </dl>
    </div>
    <div class="actions">${favButton(p)}
      <button id="one" aria-label="이 장소 공유">${icon('share')}</button>
      ${p.query ? `<a data-naver="search" class="primary" aria-label="네이버 지도에서 ${p.name} 찾기">${icon('route')} 네이버 지도에서 길찾기</a>` :
      `<a data-naver="map" aria-label="네이버 지도에서 ${p.name} 열기">${icon('pin')} 네이버 지도</a>
      <a data-naver="car" class="primary" aria-label="네이버 지도 자동차 길찾기">${icon('route')} 길찾기</a>`}
    </div>`;
  bindMapLinks(sheet, p, baseURL().href);
  $('[data-address]').onclick=()=>copy('경기 '+p.address,'주소를 복사했어요.');
  $('#one').onclick=()=>share(p);
  sheet.showModal();
  sheet.scrollTop=0;
}
function dismiss(el){
  if(el===sheet && history.state?.opened) {
    history.back();
    return;
  }
  el.close();
  if(el===sheet) {
    const url=new URL(location.href);
    url.hash='';
    history.replaceState(null,'',url);
  }
}
function route(){
  const p=byId.get(location.hash.slice(1));
  if(p) showDetail(p);
  else if(sheet.open) sheet.close();
}
window.addEventListener('popstate',route);
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(button?.hasAttribute('data-dismiss')) return dismiss(button.closest('dialog'));
  if(button?.dataset.fav) return changeFav(button.dataset.fav);
  if(button?.dataset.visit) return changeVisited(button.dataset.visit);
  if(button?.dataset.open){
    history.pushState({opened:true},'','#'+button.dataset.open);
    route();
  }
  if(e.target instanceof HTMLDialogElement) {
    const r=e.target.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dismiss(e.target);
  }
});
sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss(sheet);});
sheet.addEventListener('close',()=>{
  if(!sheet.open) {
    cancelMapFallback();
    document.body.append($('#toast'));
  }
});
async function copy(value,success) {
  try{
    await navigator.clipboard.writeText(value);
    hint(success);
  } catch {
    const box=$('#copy');
    box.querySelector('h2').textContent=value.startsWith('https:')?'링크 복사':'주소 복사';
    box.querySelector('p').textContent='아래 내용을 선택해 복사해 주세요.';
    const input=box.querySelector('input');
    input.value=value;
    box.showModal(); input.select();
  }
}
async function share(p){
  const url=baseURL();
  let title='구리랑 주말 드라이브';
  if(p){url.hash=p.id;title+=' · '+p.name+' ('+p.minutes+'분)';}
  else {
    const list=selection();
    if(!list.length) return hint('공유할 장소가 없어요.');
    if(!showSaved && !shared && zone==='visited') {
      url.searchParams.set('visited',list.map(item=>item.id).join(','));
      title='구리랑 다녀온 곳 '+list.length+'곳';
    } else if(!showSaved && !shared && list.length===placesIn(zone).length) {
      url.searchParams.set('tab',zone);
      title+=' · '+zones[zone].name+' '+list.length+'곳';
    } else {
      url.searchParams.set('list',list.map(item=>item.id).join(','));
      title+=' · 같이 볼 '+list.length+'곳';
    }
  }
  if(navigator.share){
    try{await navigator.share({title,text:title,url:url.href});return;}
    catch(e){if(e.name==='AbortError')return;}
  }
  await copy(url.href,'공유 링크를 복사했어요.');
}
$('#share').onclick=()=>share();
render();
route();

// A link made from someone else's 'visited' list offers to add it to this one.
function closeMerge() {
  $('#merge').close();
  history.replaceState(null,'',tabURL());
}
if (received.length) {
  const fresh = received.filter(id => !visited.has(id));
  if (!fresh.length) {
    history.replaceState(null,'',tabURL());
    hint('받은 곳이 이미 모두 들어 있어요.');
  } else {
    $('#mergeTitle').textContent = '다녀온 곳 '+fresh.length+'곳을 받았어요';
    $('#mergeList').replaceChildren(...fresh.map(id => {
      const item = document.createElement('li');
      item.textContent = byId.get(id).name;
      return item;
    }));
    $('#mergeNo').onclick = closeMerge;
    $('#mergeYes').onclick = () => {
      const now = Date.now();
      fresh.forEach((id, i) => visited.set(id, now - i));
      const saved = storeVisited();
      closeMerge();
      render();
      hint(saved ? '내 목록에 합쳤어요.' : '이 창을 열어 두는 동안만 저장돼요.');
    };
    $('#merge').addEventListener('cancel', () => history.replaceState(null,'',tabURL()));
    $('#merge').showModal();
  }
}
