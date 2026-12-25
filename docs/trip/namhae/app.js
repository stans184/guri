import { landscape } from '../../drive/scenes.js';

const $ = s => document.querySelector(s);
const ban = 'https://files.ban-life.com/', kto = 'https://tong.visitkorea.or.kr/cms/resource/';
const map = q => 'https://map.naver.com/p/search/' + encodeURIComponent(q);
const guide = 'https://ban-life.com/content/16409';

// ok: walks in freely, bag: inside with a carrier, out: outdoor seats or part of the site only
const days = [
  { title:'1일차', short:'광주', head:'광주 들러서 남해로', lead:'광주에서 볼일을 보고 남해로 넘어가요. 많이 타는 날이라 저녁엔 푹 쉬어요.', start:['수원에서 08:30 출발','약 3시간 30분'], stops:[
    { time:'13:00', name:'광주 볼일', rest:true,
      text:'12시쯤 도착해서 점심부터 먹고 볼일을 봐요.' },
    { time:'16:30', move:'차로 약 2시간', name:'바래온', kind:'수제어묵 · 로컬마켓', scene:'cottage', optional:true, q:'바래온 남해',
      photos:[ban+'content/2023/05/content_1683514960.jpg', ban+'content/2023/05/body_1683514930.jpg', ban+'content/2023/05/body_1683514825.jpg'], credit:'반려생활', source:'https://ban-life.com/content/9966',
      text:'남해읍에 있는 수제어묵 가게예요. 음료도 팔아서 숙소 가기 전에 쉬어 가기 좋아요. 늦어지면 건너뛰세요.',
      pet:['bag','실내 가능 · 안거나 케이지'], rule:'어묵 진열대 근처는 갈 수 없고 마당 자리도 있어요. 2023년 안내라 들어가기 전에 물어보세요.', walk:'거의 안 걸어요', hours:'11:00–18:00' },
    { time:'18:00', move:'숙소에 따라 15~30분', name:'숙소 체크인', rest:true,
      text:'저녁은 숙소에서 바비큐나 포장으로. 장 볼 거라면 남해읍에서 미리 사 두면 편해요.' }
  ]},
  { title:'2일차', short:'유채꽃', head:'유채꽃과 다랭이논', lead:'남쪽 바닷길을 따라가요. 날씨가 흐리면 파라다랑스만 4일차로 미뤄도 돼요. 힘들면 첫 번째 정원은 건너뛰어도 돼요.', stops:[
    { time:'10:00', move:'숙소에 따라 10~35분', name:'섬이정원', kind:'바다가 보이는 정원', scene:'arboretum', optional:true, q:'섬이정원 남해', tel:'010-2255-3577',
      photos:[kto+'51/3304451_image2_1.jpg'], credit:'한국관광공사', source:'https://bemypet.kr/pet-places/3928',
      text:'다랑논과 돌담을 살려 만든 유럽풍 정원이에요. 연못에 하늘이 비치는 곳이 사진 명소예요.',
      pet:['out','9kg 이하 · 일부 구역'], rule:'목줄과 배변봉투가 필요해요.', walk:'비탈길이 있어요', hours:'09:00–18:00', fee:'어른 5,000~6,000원' },
    { time:'11:20', move:'차로 15분', name:'다랭이마을', kind:'계단식 논과 바다', scene:'terrace', video:'1 · 2', q:'남해 다랭이마을',
      photos:[ban+'content/2025/08/body_1755373315.JPG', ban+'content/2025/08/body_1755373364.JPG', ban+'content/2025/08/body_1755373363.JPG', ban+'content/2025/08/body_1755373362.jpg'], credit:'반려생활', source:guide,
      text:'바다로 내려가는 논이 한눈에 보여요. 마을 안은 계단이 많으니 위쪽 전망대에서 보고 오는 걸 추천해요.',
      pet:['ok','크기 제한 없음'], rule:'마을 안까지 내려간다면 이동가방이 편해요.', walk:'전망대만 보면 짧아요', hours:'언제나' },
    { time:'12:10', move:'같은 마을', name:'해바라기맛집', kind:'점심 · 멸치쌈밥', scene:'veranda', q:'해바라기맛집 남해 다랭이마을', tel:'055-862-8743', source:'https://peton.me/bbs/board.php?bo_table=addPlace&wr_id=257485',
      text:'다랭이마을에서 오래 장사한 밥집이에요. 직접 키운 채소로 반찬을 내요.',
      pet:['bag','소형견 · 이동가방'], rule:'실내에 들어갈 수 있다고 하지만 2025년 정보예요. 전화로 먼저 물어보세요.', walk:'마을 길 조금', hours:'전화로 확인' },
    { time:'13:45', move:'차로 25분', name:'파라다랑스', kind:'유채꽃밭 · 카페', scene:'blooms', video:'2', q:'파라다랑스 남해',
      photos:[kto+'04/3500704_image2_1.jpg', kto+'03/3500703_image2_1.JPG', kto+'00/3500700_image2_1.jpg', kto+'01/3500701_image2_1.jpg'], credit:'한국관광공사', source:'https://www.ardentnews.co.kr/news/articleView.html?idxno=12343',
      text:'다랑논 3만 평에 봄이면 유채꽃이 펴요. 강아지 놀이터도 있고, 카페에서 유자라떼도 마실 수 있어요.',
      pet:['ok','강아지 동반 가능'], rule:'2025년 행사 때는 키 40cm까지였어요. 아래쪽 주차장이 카페와 가까워요.', walk:'꽃밭 산책 조금', hours:'공원 언제나 · 카페 09:00–18:00', fee:'무료', extra:'카페는 겨울에 쉬고 꽃 피는 3월에 다시 열어요' },
    { time:'15:15', move:'차로 5분', name:'상주은모래비치', kind:'소나무 숲길', scene:'sea', q:'상주은모래비치',
      photos:[ban+'content/2025/08/body_1755373654.JPG', ban+'content/2025/08/body_1755373588.JPG', ban+'content/2025/08/body_1755373820.JPG', ban+'content/2025/08/body_1755373812.JPG'], credit:'반려생활', source:guide,
      text:'모래밭 바로 뒤가 소나무 숲이에요. 모래를 밟지 않고 그늘에서 바다를 볼 수 있어요.',
      pet:['ok','크기 제한 없음'], rule:'리드줄과 배변봉투만 챙기면 돼요.', walk:'평평한 숲길', hours:'언제나', fee:'무료' }
  ]},
  { title:'3일차', short:'독일마을', head:'독일마을 날', lead:'가게들이 모여 있어서 차를 거의 안 타요. 숙소에서 느긋하게 나와도 돼요.', stops:[
    { time:'11:00', move:'숙소에 따라 15~30분', name:'김식당', kind:'점심 · 해물라면', scene:'retro', video:'1', q:'남해 김식당 해물라면', tel:'0507-1390-6999', source:'https://www.diningcode.com/profile.php?rid=WXw43z5UA3rd',
      text:'해물이 가득 든 라면으로 알려진 동네 식당이에요. 테라스 자리도 있고 고양이들이 살아요.',
      pet:['bag','실내 가능 · 이동가방이나 유모차'], rule:'지금도 실내에 들어갈 수 있는지 전화로 물어보세요.', walk:'거의 안 걸어요', hours:'10:00–19:00 · 화요일 휴무', extra:'평일 오후 3시 반부터 1시간 넘게 쉬어요' },
    { time:'12:10', move:'차로 5분', name:'남해의숲', kind:'잔디마당 카페', scene:'arboretum', video:'1', q:'남해의숲 카페', tel:'010-6434-2793',
      photos:[ban+'store/2022/06/1600014b3ec828-039e-4be3-a991-55d5a20705f7.jpg', ban+'store/2022/06/160002aa247540-3eac-4938-abff-a396def88c39.jpg', ban+'store/2022/06/160003b533f876-86c2-4de2-97a3-ed93bcf31404.jpg', ban+'store/2022/06/160004c7880c08-2dc0-4454-884a-600ab8807f86.jpg'], credit:'반려생활', source:'https://www.ban-life.com/store/view?type=s&id=16000',
      text:'현무암 돌담이 있는 숲속 카페예요. 강아지는 천연잔디 마당에서 같이 쉴 수 있어요.',
      pet:['out','마당만 · 12kg 미만'], rule:'예방접종을 마친 강아지만 들어갈 수 있어요. 실내와 인조잔디는 안 돼요.', walk:'잔디밭에서 놀기', hours:'10:00–18:00' },
    { time:'14:00', move:'차로 5분', name:'독일마을', kind:'주황 지붕과 바다', scene:'cottage', video:'1 · 2', q:'남해 독일마을',
      photos:[ban+'content/2025/08/body_1755372749.JPG', ban+'content/2025/08/body_1755372932.jpg', ban+'content/2025/08/body_1755372936.jpg', ban+'content/2025/08/body_1755372940.JPG', ban+'content/2025/08/body_1755372923.JPG'], credit:'반려생활', source:guide,
      text:'위쪽 주차장에서 바다까지 내려다보여요. 영상 1에 나온 옥토버 카페도 이 길에 있어요.',
      pet:['ok','크기 제한 없음'], rule:'가게마다 규정이 달라요. 간식은 포장해서 바깥에서 먹으면 편해요.', walk:'언덕길 · 유모차 추천', hours:'언제나' },
    { time:'15:15', move:'걸어서 5분', name:'원예예술촌', kind:'집집마다 다른 정원', scene:'blooms', q:'남해 원예예술촌', tel:'055-867-4702',
      photos:[ban+'content/2025/08/body_1755373034.JPG', ban+'content/2025/08/body_1755373106.JPG', ban+'content/2025/08/body_1755373111.JPG', ban+'content/2025/08/body_1755373119.JPG'], credit:'반려생활', source:guide,
      text:'나라별로 꾸민 정원 마을이에요. 한 바퀴 도는 데 30분에서 1시간 걸려요.',
      pet:['bag','이동가방이나 유모차'], rule:'안쪽에 강아지와 앉을 수 있는 테라스 카페가 있어요.', walk:'유모차로 한 바퀴', hours:'09:00–18:00 · 화요일 휴관', fee:'최근 안내로는 무료', extra:'오후 5시까지 들어가야 해요' }
  ]},
  { title:'4일차', short:'쉬는 날', head:'쉬엄쉬엄 보내는 날', lead:'늦잠 자고 가까운 곳만 둘러봐요. 전날까지 못 본 유채꽃이 있으면 오늘 가요.', stops:[
    { time:'10:30', move:'숙소에 따라 10~30분', name:'크란츠러 카페', kind:'브런치 · 바다 테라스', scene:'veranda', video:'1', q:'크란츠러 카페 남해', tel:'055-867-8382', source:'http://bbsj.kr/sijang/store.php?sto_idx=477',
      text:'독일마을 언덕 중간에 있어요. 수제 소시지와 핫도그, 커피를 바다를 보면서 먹을 수 있어요.',
      pet:['out','야외 테라스'], rule:'바람이 불면 추우니 담요를 챙기세요.', walk:'거의 안 걸어요', hours:'09:00–22:00' },
    { time:'12:30', move:'차로 10분', name:'바람흔적미술관', kind:'저수지 옆 바람개비', scene:'reservoir', q:'남해 바람흔적미술관', tel:'010-7542-3034',
      photos:[kto+'14/3558614_image2_1.jpg'], credit:'한국관광공사', source:'https://bemypet.kr/pet-places/3079',
      text:'사람보다 큰 바람개비가 서 있는 작은 미술관이에요. 저수지를 보며 바깥만 둘러봐도 좋아요.',
      pet:['out','바깥만 · 크기 제한 없음'], rule:'실내 전시실은 강아지가 못 들어가요. 한 명씩 번갈아 보세요.', walk:'짧은 산책', hours:'10:00–18:00 · 월·화요일 휴관', fee:'무료' },
    { time:'14:15', move:'차로 25분', name:'설리스카이워크', kind:'바다 위 전망대', scene:'sea', optional:true, q:'설리스카이워크', tel:'055-867-4252',
      photos:[ban+'content/2025/08/body_1755373759.jpg', ban+'content/2025/08/body_1755373802.jpg'], credit:'반려생활', source:guide,
      text:'바다 쪽으로 길게 뻗은 전망대예요. 경사로와 엘리베이터가 있어서 유모차로도 갈 수 있어요.',
      pet:['bag','리드줄 · 상황에 따라 이동가방'], rule:'바닥에 유리가 있어서 무서워하면 안고 걸으세요.', walk:'유모차로 잠깐', hours:'09:00–18:00 · 화요일 휴무', fee:'어른 2,000원' },
    { time:'15:30', move:'숙소에 따라 5~35분', name:'숙소에서 푹 쉬기', rest:true,
      text:'마지막 밤이에요. 짐을 미리 싸 두면 내일 아침이 편해요.' }
  ]},
  { title:'5일차', short:'집으로', head:'광주 들러서 집으로', lead:'아침에 일찍 나와서 광주에 들렀다가 올라가요.', start:['남해 숙소에서 09:00 출발','약 2시간 20분'], stops:[
    { time:'11:30', name:'광주 볼일', rest:true,
      text:'볼일 보고 점심 먹은 다음 올라가요.' }
  ], end:['수원까지 약 3시간 30분','점심 먹고 출발하면 저녁 전에 도착해요. 중간에 한두 번 쉬어 가세요.'] }
];
const stays = [
  { name:'댕댕이 애견 펜션 블루', tag:'추천', q:'남해 댕댕이 애견 펜션 블루', link:'https://ban-life.com/accommodation/7270', linkText:'요금·예약 보기',
    photo:ban+'content/2025/08/body_1755373410.JPG', scene:'sea',
    text:'8kg 미만 강아지 전용이에요. 객실마다 개별 운동장이 있고 식기와 샴푸도 있어요.',
    facts:'미조면 · 강아지 1박 2만원 · 15시 입실 11시 퇴실', near:'상주은모래비치 5분, 독일마을 15분' },
  { name:'라온휴', tag:'영상 1 숙소', q:'라온휴 남해', link:'https://youtu.be/G1tDvhqmH6k', linkText:'영상에서 보기', scene:'cabin',
    text:'영상에서 2박을 묵은 독채 펜션이에요. 강아지 규정과 요금은 찾지 못해서 예약 전에 물어봐야 해요.',
    facts:'남면 덕월리', near:'섬이정원 10분, 독일마을 30분' }
];
const pack = ['예방접종 증명서 (사진으로 찍어 두기)','이동가방이나 유모차','리드줄 · 배변봉투','담요나 겉옷 (바닷바람)','먹던 사료 · 물그릇','발 닦을 수건'];

const icon = d => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const glyph = {
  pin:'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21ZM12 12a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z',
  tel:'M6 3h3l2 5-2.5 1.6a12 12 0 0 0 5.9 5.9L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z',
  car:'M4 16v-4l2-5h12l2 5v4M4 16h16M4 16v2m16-2v2M4 12h16M7.5 14h.01M16.5 14h.01'
};
const drawing = scene => landscape(scene).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
const img = (url, name, n) => `<img src="${url}" alt="${name} 사진 ${n+1}" ${n ? 'loading="lazy" ' : ''}decoding="async" referrerpolicy="no-referrer">`;

function stop(s) {
  if (s.rest) return `${moving(s)}<li class="stop rest"><time>${s.time}</time><div><h3>${s.name}</h3><p>${s.text}</p></div></li>`;
  const facts = [['운영', s.hours], ['요금', s.fee], ['걷기', s.walk]].filter(([,v]) => v);
  return `${moving(s)}<li class="stop">
    <time>${s.time}</time>
    <article class="card">
      <div class="art">${drawing(s.scene)}
        ${s.photos ? `<div class="strip" tabindex="0" role="group" aria-label="${s.name} 사진 ${s.photos.length}장">${s.photos.map((u,i) => img(u,s.name,i)).join('')}</div><span class="credit">사진 ${s.credit}</span>`
          : `<a class="credit" target="_blank" rel="noopener" href="${map(s.q)}">네이버에서 사진 보기</a>`}
      </div>
      <div class="text">
        <div class="kind">${s.kind}${s.video ? `<span class="tag">영상 ${s.video}</span>` : ''}${s.optional ? '<span class="tag plain">골라 가기</span>' : ''}</div>
        <h3>${s.name}</h3>
        <p>${s.text}</p>
        <div class="pet ${s.pet[0]}"><b>${s.pet[1]}</b>${s.rule}${s.source ? ` <a target="_blank" rel="noopener" href="${s.source}">출처</a>` : ''}</div>
        <dl>${facts.map(([k,v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        ${s.extra ? `<p class="extra">${s.extra}</p>` : ''}
        <div class="links"><a class="main" target="_blank" rel="noopener" href="${map(s.q)}" aria-label="네이버 지도에서 ${s.name} 보기">${icon(glyph.pin)}네이버 지도</a>${s.tel ? `<a href="tel:${s.tel}" aria-label="${s.name}에 전화하기">${icon(glyph.tel)}전화</a>` : ''}</div>
      </div>
    </article>
  </li>`;
}
const moving = s => s.move ? `<li class="move">${icon(glyph.car)}${s.move}</li>` : '';

let current = Math.max(0, days.findIndex((_,i) => location.hash === '#'+(i+1)));
function draw() {
  const d = days[current];
  $('#days').innerHTML = days.map((x,i) => `<button data-day="${i}" aria-pressed="${i===current}"><b>${x.title}</b>${x.short}</button>`).join('');
  $('#day').innerHTML = `<div class="lead"><h2>${d.head}</h2><p>${d.lead}</p></div>
    <ol>${d.start ? `<li class="move">${icon(glyph.car)}${d.start.join(' · ')}</li>` : ''}${d.stops.map(stop).join('')}
    ${d.end ? `<li class="move">${icon(glyph.car)}${d.end[0]}</li><li class="stop rest"><time>출발</time><div><h3>집으로</h3><p>${d.end[1]}</p></div></li>` : ''}</ol>
    ${current < days.length-1 ? `<button class="next" data-day="${current+1}">${days[current+1].title} 보기 · ${days[current+1].head}</button>` : ''}`;
}
document.addEventListener('click', e => {
  const next = e.target.closest('[data-day]');
  if (!next) return;
  const jump = next.classList.contains('next');
  current = Number(next.dataset.day);
  history.replaceState(null, '', '#' + (current+1));
  draw();
  if (jump || $('#days').getBoundingClientRect().top <= 0) $('#day').scrollIntoView();
  if (!jump) $(`#days [data-day="${current}"]`).focus({ preventScroll:true });
});
// A photo that fails to load uncovers the drawing underneath it.
document.addEventListener('error', e => {
  if (e.target.tagName !== 'IMG') return;
  const strip = e.target.closest('.strip');
  e.target.remove();
  if (strip && !strip.children.length) { strip.nextElementSibling?.remove(); strip.remove(); }
}, true);

$('#stays').innerHTML = stays.map(s => `<article class="card">
  <div class="art">${drawing(s.scene)}${s.photo ? `<div class="strip">${img(s.photo, s.name, 0)}</div><span class="credit">사진 반려생활</span>` : ''}</div>
  <div class="text"><div class="kind">${s.facts.split(' · ')[0]}<span class="tag">${s.tag}</span></div><h3>${s.name}</h3><p>${s.text}</p>
    <p class="extra">${s.facts.split(' · ').slice(1).concat(s.near).join(' · ')}</p>
    <div class="links"><a class="main" target="_blank" rel="noopener" href="${s.link}">${s.linkText}</a><a target="_blank" rel="noopener" href="${map(s.q)}" aria-label="네이버 지도에서 ${s.name} 보기">${icon(glyph.pin)}지도</a></div></div>
</article>`).join('');

const packKey = 'guri.namhae.pack.v1';
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem(packKey)) || []); } catch {}
$('#pack').innerHTML = pack.map((x,i) => `<li><label><input type="checkbox" value="${i}" ${done.has(i) ? 'checked' : ''}><span>${x}</span></label></li>`).join('');
$('#pack').onchange = e => {
  const i = Number(e.target.value);
  if (e.target.checked) done.add(i); else done.delete(i);
  try { localStorage.setItem(packKey, JSON.stringify([...done])); } catch {}
};

let timer;
function hint(text) {
  clearTimeout(timer);
  $('#toast').textContent = text; $('#toast').classList.add('show');
  timer = setTimeout(() => $('#toast').classList.remove('show'), 2200);
}
$('#share').onclick = async () => {
  const url = location.origin + location.pathname;
  if (navigator.share) { try { await navigator.share({ title:'구리랑 남해 4박 5일', url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); hint('링크를 복사했어요.'); } catch { hint('주소창의 링크를 복사해 주세요.'); }
};
window.addEventListener('hashchange', () => {
  const i = days.findIndex((_,n) => location.hash === '#'+(n+1));
  if (i >= 0 && i !== current) { current = i; draw(); }
});
draw();
