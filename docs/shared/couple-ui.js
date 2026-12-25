import {
  PROFILES, getProfile, setProfile, partnerOf, getState, subscribe,
  getFavSet, getMutualFavIds, getVisitedMap, getInbox, addInboxItem, toggleInboxDone, deleteInboxItem,
  buildSyncURL, decodeSyncPayload, previewMerge, applyMergedState,
  getSupabaseConfig, saveSupabaseConfig, getSyncStatus, testSupabaseConnection,
  pullFromSupabase, buildSupabaseInviteURL, decodeSupabaseInvite,
  escapeHTML, safeHttpUrl
} from './sync.js';

const SUPABASE_SQL = `create table if not exists public.guri_couple_state (
  room_id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.guri_couple_state enable row level security;
create policy "guri_sync_read" on public.guri_couple_state for select to anon, authenticated using (true);
create policy "guri_sync_insert" on public.guri_couple_state for insert to anon, authenticated with check (char_length(room_id) between 3 and 64);
create policy "guri_sync_update" on public.guri_couple_state for update to anon, authenticated using (true) with check (char_length(room_id) between 3 and 64);
alter publication supabase_realtime add table public.guri_couple_state;`;

let syncDialog, inboxDialog, mergeDialog;
let inboxFilter = 'all';

function ensureDialog(id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('dialog');
    el.id = id;
    el.className = 'guri-modal';
    el.addEventListener('click', e => {
      if (e.target === el) {
        const r = el.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) el.close();
      }
    });
    document.body.append(el);
  }
  return el;
}

async function copyOrShare(url, title, onToast) {
  if (navigator.share) {
    try { await navigator.share({ title, text: title, url }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(url);
    onToast?.('링크를 복사했어요. 카톡에 붙여 보내세요!');
  } catch {
    prompt('아래 링크를 복사해서 보내세요.', url);
  }
}

export function openSyncModal({ onToast, initialTab = 'link' } = {}) {
  syncDialog = ensureDialog('guriSyncDialog');
  let activeTab = initialTab;

  function renderModal() {
    const who = getProfile();
    const other = partnerOf(who);
    const myFavs = getFavSet(who).size;
    const otherFavs = getFavSet(other).size;
    const mutual = getMutualFavIds().size;
    const visitedN = getVisitedMap().size;
    const cfg = getSupabaseConfig();
    const status = getSyncStatus();

    syncDialog.innerHTML = `
      <div class="gm-head">
        <h2>부부 동기화 · 프로필</h2>
        <button type="button" class="gm-close" data-gm-close aria-label="닫기">×</button>
      </div>
      <div class="gm-body">
        <div class="gm-tabs" role="tablist">
          <button type="button" role="tab" data-tab="link" aria-selected="${activeTab === 'link'}">나 선택 · 링크 합치기</button>
          <button type="button" role="tab" data-tab="cloud" aria-selected="${activeTab === 'cloud'}">실시간 동기화${cfg ? ' ✓' : ''}</button>
        </div>

        ${activeTab === 'link' ? `
          <div class="gm-sec">
            <span class="gm-label">지금 보고 있는 사람</span>
            <div class="gm-who">
              <button type="button" data-who="husband" aria-pressed="${who === 'husband'}">남편 폰</button>
              <button type="button" data-who="wife" aria-pressed="${who === 'wife'}">아내 폰</button>
            </div>
            <p class="gm-muted">각자 폰에서 자기 프로필을 골라 두면, 서로 찜한 곳이 겹칠 때 <b>둘 다 찜 ❤️×2</b> 배지가 자동으로 떠요.</p>
          </div>

          <div class="gm-stats">
            <div class="gm-stat match"><b>${mutual}</b><span>둘 다 찜 ❤️×2</span></div>
            <div class="gm-stat"><b>${myFavs}</b><span>${PROFILES[who].name} 찜</span></div>
            <div class="gm-stat"><b>${otherFavs}</b><span>${PROFILES[other].name} 찜</span></div>
            <div class="gm-stat"><b>${visitedN}</b><span>다녀온 곳</span></div>
          </div>

          <div class="gm-sec">
            <button type="button" class="gm-btn primary" id="gmShareSync">우리 데이터 공유해서 합치기</button>
            <p class="gm-muted">서버 없이도 이 링크를 카톡으로 보내면 찜 목록, 다녀온 곳 후기, 가고 싶은 후보함, 여행 메모를 상대방 폰에 그대로 합칠 수 있어요.</p>
          </div>
        ` : `
          <div class="gm-sec">
            <div class="gm-status ${cfg ? (status.connected ? 'ok' : '') : ''}">
              ${cfg
                ? (status.connected
                    ? `<b>실시간 연결됨</b> · 방 코드 <code>${escapeHTML(cfg.roomId)}</code>${status.lastSyncedAt ? ' · 방금 동기화' : ''}`
                    : `<b>연결 대기 중</b> · ${escapeHTML(status.error || 'Supabase 확인 중')}`)
                : '<b>아직 연결 안 됨</b> · Supabase 무료 프로젝트 URL과 Anon Key를 넣으면 두 폰이 자동으로 실시간 동기화돼요.'}
            </div>
            <label class="gm-label">Supabase Project URL
              <input id="sbUrl" type="url" placeholder="https://xxxx.supabase.co" value="${escapeHTML(cfg?.url || '')}">
            </label>
            <label class="gm-label">Anon Public Key
              <input id="sbKey" type="text" placeholder="eyJhbGciOi..." value="${escapeHTML(cfg?.anonKey || '')}">
            </label>
            <label class="gm-label">가족 방 코드 (두 폰 동일하게)
              <input id="sbRoom" type="text" placeholder="samguri" value="${escapeHTML(cfg?.roomId || 'samguri')}">
            </label>
            <div id="sbMsg"></div>
            <div class="gm-row">
              <button type="button" class="gm-btn primary" id="sbSave">연결 테스트 & 저장</button>
              ${cfg ? '<button type="button" class="gm-btn green" id="sbPull">지금 동기화</button>' : ''}
            </div>
            ${cfg ? `
              <div class="gm-row">
                <button type="button" class="gm-btn green" id="sbInvite">${PROFILES[other].name} 폰에 설정 보내기</button>
                <button type="button" class="gm-btn danger" id="sbClear">연결 해제</button>
              </div>
            ` : ''}
            <details class="gm-sql">
              <summary>Supabase 1분 설정 SQL 보기</summary>
              <p class="gm-muted" style="margin-top:8px">1) supabase.com 무료 프로젝트 생성 → 2) SQL Editor에 아래 코드 실행 → 3) Settings &gt; API의 URL과 anon key를 위에 입력!</p>
              <pre>${escapeHTML(SUPABASE_SQL)}</pre>
              <button type="button" class="gm-btn" id="sbCopySql">SQL 복사하기</button>
            </details>
          </div>
        `}
      </div>`;

    syncDialog.querySelector('[data-gm-close]').onclick = () => syncDialog.close();
    syncDialog.querySelectorAll('[data-tab]').forEach(btn => {
      btn.onclick = () => { activeTab = btn.dataset.tab; renderModal(); };
    });

    if (activeTab === 'link') {
      syncDialog.querySelectorAll('[data-who]').forEach(btn => {
        btn.onclick = () => {
          setProfile(btn.dataset.who);
          renderModal();
          onToast?.(`${PROFILES[btn.dataset.who].name} 프로필로 바꿨어요.`);
        };
      });
      syncDialog.querySelector('#gmShareSync').onclick = () => {
        const url = buildSyncURL(location.origin + location.pathname);
        copyOrShare(url, `삼구리네 · ${PROFILES[getProfile()].name} 데이터 합치기`, onToast);
      };
    } else {
      const msgBox = syncDialog.querySelector('#sbMsg');
      syncDialog.querySelector('#sbSave').onclick = async () => {
        const nextCfg = {
          url: syncDialog.querySelector('#sbUrl').value.trim(),
          anonKey: syncDialog.querySelector('#sbKey').value.trim(),
          roomId: syncDialog.querySelector('#sbRoom').value.trim() || 'samguri'
        };
        msgBox.innerHTML = '<div class="gm-status">연결 확인 중이에요...</div>';
        const res = await testSupabaseConnection(nextCfg);
        msgBox.innerHTML = `<div class="gm-status ${res.ok ? 'ok' : 'err'}">${escapeHTML(res.message)}</div>`;
        if (res.ok) {
          saveSupabaseConfig(nextCfg);
          await pullFromSupabase();
          renderModal();
          onToast?.('실시간 동기화를 연결했어요!');
        }
      };
      syncDialog.querySelector('#sbPull')?.addEventListener('click', async () => {
        const ok = await pullFromSupabase();
        renderModal();
        onToast?.(ok ? '최신 데이터로 맞췄어요.' : '동기화에 실패했어요.');
      });
      syncDialog.querySelector('#sbInvite')?.addEventListener('click', () => {
        const invite = buildSupabaseInviteURL(location.origin + location.pathname);
        copyOrShare(invite, '삼구리네 · 실시간 동기화 바로 연결', onToast);
      });
      syncDialog.querySelector('#sbClear')?.addEventListener('click', () => {
        saveSupabaseConfig(null);
        renderModal();
        onToast?.('실시간 연결을 해제했어요.');
      });
      syncDialog.querySelector('#sbCopySql').onclick = async () => {
        try {
          await navigator.clipboard.writeText(SUPABASE_SQL);
          onToast?.('SQL을 복사했어요.');
        } catch {
          onToast?.('위 SQL을 직접 선택해 복사해 주세요.');
        }
      };
    }
  }

  renderModal();
  if (!syncDialog.open) syncDialog.showModal();
}

export function openInboxModal({ onToast, defaultKind = 'drive' } = {}) {
  inboxDialog = ensureDialog('guriInboxDialog');
  let kindInput = defaultKind;

  function renderInbox() {
    const items = getInbox(true);
    const shown = items.filter(it => {
      if (inboxFilter === 'drive') return it.kind === 'drive' && !it.done;
      if (inboxFilter === 'trip') return it.kind === 'trip' && !it.done;
      if (inboxFilter === 'done') return it.done;
      return !it.done;
    });
    const openCount = items.filter(i => !i.done).length;
    const who = getProfile();

    inboxDialog.innerHTML = `
      <div class="gm-head">
        <h2>가고 싶은 곳 후보함 (${openCount})</h2>
        <button type="button" class="gm-close" data-gm-close aria-label="닫기">×</button>
      </div>
      <div class="gm-body">
        <form class="gm-inbox-form" id="gmInboxForm">
          <div class="gm-row">
            <input name="title" required placeholder="장소나 지역 이름 (예: 제주 협재 카페)" autocomplete="off">
            <select name="kind" style="flex:0 0 108px">
              <option value="drive" ${kindInput === 'drive' ? 'selected' : ''}>드라이브</option>
              <option value="trip" ${kindInput === 'trip' ? 'selected' : ''}>여행지</option>
            </select>
          </div>
          <div class="gm-row">
            <input name="region" placeholder="동네·지역 (예: 용인, 경주)" autocomplete="off">
            <input name="link" type="url" placeholder="인스타·유튜브·네이버지도 링크 (선택)" autocomplete="off">
          </div>
          <input name="memo" placeholder="메모 (예: 구리랑 잔디밭 뛰기 좋대요, 봄에 가자)" autocomplete="off">
          <button type="submit" class="gm-btn primary">${PROFILES[who].name} 후보로 담아두기</button>
        </form>

        <div class="gm-inbox-filters" role="group" aria-label="후보 분류">
          <button type="button" data-f="all" aria-pressed="${inboxFilter === 'all'}">진행 중 (${openCount})</button>
          <button type="button" data-f="drive" aria-pressed="${inboxFilter === 'drive'}">드라이브</button>
          <button type="button" data-f="trip" aria-pressed="${inboxFilter === 'trip'}">여행지</button>
          <button type="button" data-f="done" aria-pressed="${inboxFilter === 'done'}">정리 완료</button>
        </div>

        ${shown.length ? `
          <ul class="gm-inbox-list">
            ${shown.map(it => {
              const mapUrl = 'https://map.naver.com/p/search/' + encodeURIComponent([it.region, it.title].filter(Boolean).join(' '));
              const ext = safeHttpUrl(it.link);
              return `<li class="gm-inbox-item ${it.done ? 'is-done' : ''}">
                <div class="gm-it-top">
                  <div class="gm-it-tags">
                    <span class="gm-tag ${it.kind === 'trip' ? 'trip' : ''}">${it.kind === 'trip' ? '여행지' : '드라이브'}</span>
                    <span class="gm-tag by-${it.by}">${PROFILES[it.by]?.name || '남편'} 추천</span>
                    ${it.region ? `<span style="color:#586969">${escapeHTML(it.region)}</span>` : ''}
                  </div>
                </div>
                <div class="gm-it-title">${escapeHTML(it.title)}</div>
                ${it.memo ? `<p class="gm-it-memo">${escapeHTML(it.memo)}</p>` : ''}
                <div class="gm-it-actions">
                  ${ext ? `<a class="main" href="${escapeHTML(ext)}" target="_blank" rel="noopener noreferrer">저장한 링크 ↗</a>` : ''}
                  <a href="${mapUrl}" target="_blank" rel="noopener noreferrer">네이버 지도</a>
                  <button type="button" data-done="${escapeHTML(it.id)}">${it.done ? '다시 열기' : '등록/완료 체크'}</button>
                  <button type="button" data-del="${escapeHTML(it.id)}">삭제</button>
                </div>
              </li>`;
            }).join('')}
          </ul>
        ` : `<p class="gm-muted" style="text-align:center;padding:18px 0">아직 담아둔 후보가 없어요. 인스타나 유튜브에서 본 곳을 가볍게 던져두세요!</p>`}
      </div>`;

    inboxDialog.querySelector('[data-gm-close]').onclick = () => inboxDialog.close();
    inboxDialog.querySelectorAll('[data-f]').forEach(btn => {
      btn.onclick = () => { inboxFilter = btn.dataset.f; renderInbox(); };
    });
    inboxDialog.querySelector('#gmInboxForm').onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      kindInput = String(fd.get('kind') || 'drive');
      const created = addInboxItem({
        title: fd.get('title'),
        region: fd.get('region'),
        link: fd.get('link'),
        memo: fd.get('memo'),
        kind: kindInput
      });
      if (created) {
        inboxFilter = 'all';
        renderInbox();
        onToast?.(`‘${created.title}’ 후보에 담았어요.`);
      }
    };
    inboxDialog.querySelectorAll('[data-done]').forEach(btn => {
      btn.onclick = () => { toggleInboxDone(btn.dataset.done); renderInbox(); };
    });
    inboxDialog.querySelectorAll('[data-del]').forEach(btn => {
      btn.onclick = () => { deleteInboxItem(btn.dataset.del); renderInbox(); onToast?.('후보를 삭제했어요.'); };
    });
  }

  renderInbox();
  if (!inboxDialog.open) inboxDialog.showModal();
}

export function checkIncomingCoupleSync({ onToast, onMerged } = {}) {
  const params = new URLSearchParams(location.search);

  // 1) Supabase quick-connect invite link (?sb=...)
  const sbToken = params.get('sb');
  if (sbToken) {
    const cfg = decodeSupabaseInvite(sbToken);
    const cleanUrl = new URL(location.href);
    cleanUrl.searchParams.delete('sb');
    history.replaceState(null, '', cleanUrl.href);
    if (cfg) {
      mergeDialog = ensureDialog('guriMergeDialog');
      mergeDialog.innerHTML = `
        <div class="gm-head">
          <h2>실시간 동기화 연결할까요?</h2>
          <button type="button" class="gm-close" data-gm-close aria-label="닫기">×</button>
        </div>
        <div class="gm-body">
          <p class="gm-muted">상대방이 보낸 삼구리네 실시간 동기화 설정이에요. 연결하면 찜한 곳, 다녀온 후기, 후보함이 자동으로 맞춰져요.</p>
          <div class="gm-status ok">방 코드: <b>${escapeHTML(cfg.roomId)}</b></div>
          <div class="gm-sec">
            <span class="gm-label">이 폰의 프로필을 골라 주세요</span>
            <div class="gm-who">
              <button type="button" data-pick-who="wife" aria-pressed="${getProfile() === 'wife'}">아내 폰</button>
              <button type="button" data-pick-who="husband" aria-pressed="${getProfile() === 'husband'}">남편 폰</button>
            </div>
          </div>
          <div class="gm-row">
            <button type="button" class="gm-btn" data-gm-close>취소</button>
            <button type="button" class="gm-btn primary" id="gmAcceptSb">바로 연결하기</button>
          </div>
        </div>`;
      mergeDialog.querySelectorAll('[data-gm-close]').forEach(b => b.onclick = () => mergeDialog.close());
      mergeDialog.querySelectorAll('[data-pick-who]').forEach(b => {
        b.onclick = () => {
          setProfile(b.dataset.pickWho);
          mergeDialog.querySelectorAll('[data-pick-who]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        };
      });
      mergeDialog.querySelector('#gmAcceptSb').onclick = async () => {
        saveSupabaseConfig(cfg);
        await pullFromSupabase();
        mergeDialog.close();
        onMerged?.();
        onToast?.('실시간 동기화가 연결되었어요!');
      };
      mergeDialog.showModal();
      return;
    }
  }

  // 2) Zero-backend couple link sync (?gsync=...)
  const token = params.get('gsync');
  if (!token) return;
  const cleanUrl = new URL(location.href);
  cleanUrl.searchParams.delete('gsync');
  history.replaceState(null, '', cleanUrl.href);

  const remote = decodeSyncPayload(token);
  if (!remote) {
    onToast?.('공유 링크를 읽지 못했어요.');
    return;
  }
  const diff = previewMerge(remote);
  if (!diff.totalChanges) {
    onToast?.('이미 최신 상태예요. 새로 합칠 내용이 없어요.');
    return;
  }

  const lines = [];
  if (diff.newMutual) lines.push(`❤️×2 둘 다 찜한 곳 ${diff.newMutual}곳 새로 매칭!`);
  if (diff.newFavHusband) lines.push(`남편 찜한 곳 +${diff.newFavHusband}곳`);
  if (diff.newFavWife) lines.push(`아내 찜한 곳 +${diff.newFavWife}곳`);
  if (diff.newVisited) lines.push(`다녀온 곳 +${diff.newVisited}곳`);
  if (diff.newReviews) lines.push(`구리 한줄 후기 +${diff.newReviews}건`);
  if (diff.newInbox) lines.push(`가고 싶은 후보 +${diff.newInbox}곳`);
  if (diff.newComments) lines.push(`여행 메모 +${diff.newComments}건`);
  if (!lines.length) lines.push('여행 상태·체크리스트 변경 반영');

  mergeDialog = ensureDialog('guriMergeDialog');
  mergeDialog.innerHTML = `
    <div class="gm-head">
      <h2>우리 데이터 합칠까요?</h2>
      <button type="button" class="gm-close" data-gm-close aria-label="닫기">×</button>
    </div>
    <div class="gm-body">
      <p class="gm-muted">지금 이 폰에 있는 기록은 그대로 두고, 새로 추가된 내용만 깔끔하게 합쳐요.</p>
      <ul class="gm-merge-ul">${lines.map(l => `<li>${escapeHTML(l)}</li>`).join('')}</ul>
      <div class="gm-row">
        <button type="button" class="gm-btn" data-gm-close>닫기</button>
        <button type="button" class="gm-btn primary" id="gmDoMerge">내 목록에 합치기</button>
      </div>
    </div>`;
  mergeDialog.querySelectorAll('[data-gm-close]').forEach(b => b.onclick = () => mergeDialog.close());
  mergeDialog.querySelector('#gmDoMerge').onclick = () => {
    applyMergedState(remote, true);
    mergeDialog.close();
    onMerged?.();
    onToast?.(diff.newMutual ? `합쳤어요! 둘 다 찜한 곳 ${diff.newMutual}곳 매칭!` : '우리 데이터를 합쳤어요.');
  };
  mergeDialog.showModal();
}

export function bindSyncButton(btnEl, { onToast } = {}) {
  if (!btnEl) return;
  const update = () => {
    const who = getProfile();
    const st = getSyncStatus();
    btnEl.classList.toggle('who-wife', who === 'wife');
    btnEl.classList.toggle('who-husband', who === 'husband');
    const live = st.mode === 'supabase' && st.connected;
    btnEl.innerHTML = `<span class="dot ${live ? 'live' : ''}"></span>${PROFILES[who].short} · ${live ? '실시간' : '동기화'}`;
  };
  btnEl.onclick = () => openSyncModal({ onToast });
  update();
  return subscribe(update);
}

export function bindInboxButton(btnEl, { onToast, defaultKind = 'drive' } = {}) {
  if (!btnEl) return;
  const update = () => {
    const openN = getInbox(false).length;
    btnEl.innerHTML = `후보함${openN ? `<span class="badge-n">${openN}</span>` : ''}`;
  };
  btnEl.onclick = () => openInboxModal({ onToast, defaultKind });
  update();
  return subscribe(update);
}
