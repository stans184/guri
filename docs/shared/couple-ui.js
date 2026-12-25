import {
  PROFILES, getProfile, setProfile, isProfileLocked, partnerOf, subscribe,
  getFavSet, getMutualFavIds, getVisitedMap, getInbox, addInboxItem, toggleInboxDone, deleteInboxItem,
  buildSyncURL, decodeSyncPayload, previewMerge, applyMergedState,
  getSupabaseConfig, saveSupabaseConfig, getSyncStatus, getAuthSession,
  testSupabaseProject, signInWithPassword, sendMagicLink, signOut, consumeAuthHash,
  pullFromSupabase, buildSupabaseInviteURL, decodeSupabaseInvite,
  escapeHTML, safeHttpUrl
} from './sync.js';

const SUPABASE_SQL = `-- 1) 부부 2명 화이트리스트
create table if not exists public.guri_members (
  email text primary key,
  role text not null unique check (role in ('husband', 'wife')),
  created_at timestamptz not null default now()
);
alter table public.guri_members enable row level security;
revoke all on public.guri_members from anon, authenticated;
grant select on public.guri_members to authenticated;
drop policy if exists "guri_members_self_read" on public.guri_members;
create policy "guri_members_self_read" on public.guri_members for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- 2) 서버 역할 검증 함수
create or replace function public.guri_my_role() returns text
language sql security definer stable set search_path = public as $$
  select role from public.guri_members
  where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1;
$$;
revoke all on function public.guri_my_role() from public;
grant execute on function public.guri_my_role() to authenticated;

-- 3) 동기화 테이블 (익명/제3자 전면 차단, 등록된 2명만 허용)
create table if not exists public.guri_couple_state (
  room_id text primary key default 'samguri',
  payload jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);
alter table public.guri_couple_state enable row level security;
revoke all on public.guri_couple_state from anon;
grant select, insert, update on public.guri_couple_state to authenticated;
drop policy if exists "guri_sync_read" on public.guri_couple_state;
drop policy if exists "guri_sync_insert" on public.guri_couple_state;
drop policy if exists "guri_sync_update" on public.guri_couple_state;
drop policy if exists "guri_couple_select" on public.guri_couple_state;
drop policy if exists "guri_couple_insert" on public.guri_couple_state;
drop policy if exists "guri_couple_update" on public.guri_couple_state;
create policy "guri_couple_select" on public.guri_couple_state for select to authenticated using (public.guri_my_role() is not null);
create policy "guri_couple_insert" on public.guri_couple_state for insert to authenticated with check (public.guri_my_role() is not null and char_length(room_id) between 3 and 64);
create policy "guri_couple_update" on public.guri_couple_state for update to authenticated using (public.guri_my_role() is not null) with check (public.guri_my_role() is not null and char_length(room_id) between 3 and 64);

-- 4) Realtime 활성화
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'guri_couple_state') then
    alter publication supabase_realtime add table public.guri_couple_state;
  end if;
end $$;

-- 5) 아래 두 이메일을 실제 남편·아내 이메일로 바꿔 실행하세요!
insert into public.guri_members (email, role) values
  ('husband@example.com', 'husband'),
  ('wife@example.com', 'wife')
on conflict (role) do update set email = excluded.email;`;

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

export function openSyncModal({ onToast, initialTab } = {}) {
  syncDialog = ensureDialog('guriSyncDialog');
  let activeTab = initialTab || 'cloud';
  let loginMode = 'password'; // 'password' | 'magic'
  let showProjectSetup = !getSupabaseConfig();

  function renderModal() {
    const who = getProfile();
    const other = partnerOf(who);
    const locked = isProfileLocked();
    const myFavs = getFavSet(who).size;
    const otherFavs = getFavSet(other).size;
    const mutual = getMutualFavIds().size;
    const visitedN = getVisitedMap().size;
    const cfg = getSupabaseConfig();
    const session = getAuthSession();
    const status = getSyncStatus();

    syncDialog.innerHTML = `
      <div class="gm-head">
        <h2>부부 동기화 · 이메일 인증</h2>
        <button type="button" class="gm-close" data-gm-close aria-label="닫기">×</button>
      </div>
      <div class="gm-body">
        <div class="gm-tabs" role="tablist">
          <button type="button" role="tab" data-tab="cloud" aria-selected="${activeTab === 'cloud'}">이메일 로그인${session?.role ? ' ✓' : ''}</button>
          <button type="button" role="tab" data-tab="link" aria-selected="${activeTab === 'link'}">비로그인 링크 합치기</button>
        </div>

        ${activeTab === 'cloud' ? `
          ${session?.role ? `
            <div class="gm-card auth-ok">
              <div class="gm-row" style="justify-content:space-between">
                <span class="gm-lock-pill">✓ ${PROFILES[session.role].name} 이메일 인증됨</span>
                <span style="font-size:12px;font-weight:750;color:#145a47">${status.connected ? '실시간 연결됨' : '동기화 대기'}</span>
              </div>
              <p class="gm-muted"><b>${escapeHTML(session.email)}</b> 계정으로 로그인 중이에요. 서버 화이트리스트로 본인 역할이 자동 고정되며, 제3자는 우리 기록을 볼 수 없어요.</p>
              <div class="gm-stats">
                <div class="gm-stat match"><b>${mutual}</b><span>둘 다 찜 ❤️×2</span></div>
                <div class="gm-stat"><b>${myFavs}</b><span>${PROFILES[who].name} 찜</span></div>
                <div class="gm-stat"><b>${otherFavs}</b><span>${PROFILES[other].name} 찜</span></div>
                <div class="gm-stat"><b>${visitedN}</b><span>다녀온 곳</span></div>
              </div>
              <div class="gm-row">
                <button type="button" class="gm-btn green" id="sbPull">지금 동기화</button>
                <button type="button" class="gm-btn" id="sbInvite">${PROFILES[other].name} 폰 접속 링크</button>
              </div>
              <button type="button" class="gm-btn danger" id="sbSignOut">로그아웃</button>
            </div>
          ` : `
            ${cfg && !showProjectSetup ? `
              <div class="gm-card">
                <div class="gm-row" style="justify-content:space-between">
                  <strong style="font-size:15.5px">부부 이메일 로그인</strong>
                  <button type="button" class="gm-btn sm" id="toggleProj">프로젝트 설정</button>
                </div>
                <p class="gm-muted">허용된 남편·아내 이메일 2개만 로그인할 수 있어요. 로그인하면 남편/아내가 자동으로 구분되고 실시간 동기화가 켜져요.</p>
                <div class="gm-mode-row" role="group" aria-label="로그인 방식">
                  <button type="button" data-lmode="password" aria-pressed="${loginMode === 'password'}">이메일 + 비밀번호</button>
                  <button type="button" data-lmode="magic" aria-pressed="${loginMode === 'magic'}">이메일 링크(비번 없이)</button>
                </div>
                <form id="authLoginForm" class="gm-sec">
                  <label class="gm-label">이메일
                    <input id="authEmail" type="email" required autocomplete="email" placeholder="husband@example.com">
                  </label>
                  ${loginMode === 'password' ? `
                    <label class="gm-label">비밀번호
                      <input id="authPw" type="password" required autocomplete="current-password" placeholder="Supabase에 등록한 비밀번호">
                    </label>
                  ` : ''}
                  <div id="authMsg"></div>
                  <button type="submit" class="gm-btn primary">${loginMode === 'password' ? '이메일로 로그인' : '로그인 링크 메일로 받기'}</button>
                </form>
              </div>
            ` : `
              <div class="gm-card">
                <div class="gm-row" style="justify-content:space-between">
                  <strong style="font-size:15.5px">1단계 · Supabase 프로젝트 연결</strong>
                  ${cfg ? '<button type="button" class="gm-btn sm" id="toggleProj">로그인으로 돌아가기</button>' : ''}
                </div>
                <p class="gm-muted">URL과 Anon Key는 공개 키이며, 실제 데이터는 DB의 <b>2인 이메일 화이트리스트 RLS</b>가 보호해요.</p>
                <label class="gm-label">Supabase Project URL
                  <input id="sbUrl" type="url" placeholder="https://xxxx.supabase.co" value="${escapeHTML(cfg?.url || '')}">
                </label>
                <label class="gm-label">Anon Public Key
                  <input id="sbKey" type="text" placeholder="eyJhbGciOi..." value="${escapeHTML(cfg?.anonKey || '')}">
                </label>
                <label class="gm-label">가족 방 코드
                  <input id="sbRoom" type="text" placeholder="samguri" value="${escapeHTML(cfg?.roomId || 'samguri')}">
                </label>
                <div id="sbMsg"></div>
                <div class="gm-row">
                  <button type="button" class="gm-btn primary" id="sbSave">연결 확인 & 다음</button>
                  ${cfg && !cfg.fromFile ? '<button type="button" class="gm-btn danger" id="sbClear">설정 삭제</button>' : ''}
                </div>
              </div>
            `}
          `}

          <details class="gm-sql">
            <summary>Supabase 2인 이메일 보안 설정 가이드 & SQL</summary>
            <ol>
              <li><b>supabase.com</b>에서 무료 프로젝트를 만드세요.</li>
              <li><b>Authentication &gt; Providers &gt; Email</b>에서 <b>Allow new users to sign up을 끄고</b>, <b>Users &gt; Add user</b>로 남편·아내 이메일 계정 2개만 직접 생성하세요.</li>
              <li><b>SQL Editor</b>에 아래 SQL을 붙여넣고 맨 아래 <b>남편·아내 이메일 2줄</b>만 바꿔 실행하세요.</li>
              <li><b>Settings &gt; API</b>의 URL과 <code>anon public</code> 키를 위에 입력하거나 <code>docs/shared/config.js</code>에 적어두면 끝!</li>
            </ol>
            <pre>${escapeHTML(SUPABASE_SQL)}</pre>
            <button type="button" class="gm-btn" id="sbCopySql">보안 SQL 복사하기</button>
          </details>
        ` : `
          <div class="gm-sec">
            <span class="gm-label">지금 보고 있는 사람</span>
            ${locked ? `<span class="gm-lock-pill">🔒 ${PROFILES[who].name} 이메일 인증으로 자동 고정됨</span>` : ''}
            <div class="gm-who">
              <button type="button" data-who="husband" aria-pressed="${who === 'husband'}" ${locked ? 'disabled' : ''}>남편 폰</button>
              <button type="button" data-who="wife" aria-pressed="${who === 'wife'}" ${locked ? 'disabled' : ''}>아내 폰</button>
            </div>
            <p class="gm-muted">서버나 로그인 없이도 각자 폰에만 저장되며, 제3자에게는 내 기록이 보이지 않아요. 카톡으로 링크를 보내면 두 사람 데이터만 안전하게 합쳐집니다.</p>
          </div>

          <div class="gm-stats">
            <div class="gm-stat match"><b>${mutual}</b><span>둘 다 찜 ❤️×2</span></div>
            <div class="gm-stat"><b>${myFavs}</b><span>${PROFILES[who].name} 찜</span></div>
            <div class="gm-stat"><b>${otherFavs}</b><span>${PROFILES[other].name} 찜</span></div>
            <div class="gm-stat"><b>${visitedN}</b><span>다녀온 곳</span></div>
          </div>

          <div class="gm-sec">
            <button type="button" class="gm-btn primary" id="gmShareSync">우리 데이터 공유해서 합치기</button>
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
          if (isProfileLocked()) return;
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
      syncDialog.querySelector('#sbCopySql')?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(SUPABASE_SQL); onToast?.('보안 SQL을 복사했어요.'); }
        catch { onToast?.('위 SQL을 직접 선택해 복사해 주세요.'); }
      });

      syncDialog.querySelector('#toggleProj')?.addEventListener('click', () => {
        showProjectSetup = !showProjectSetup;
        renderModal();
      });

      syncDialog.querySelectorAll('[data-lmode]').forEach(btn => {
        btn.onclick = () => { loginMode = btn.dataset.lmode; renderModal(); };
      });

      syncDialog.querySelector('#sbSave')?.addEventListener('click', async () => {
        const msgBox = syncDialog.querySelector('#sbMsg');
        const nextCfg = {
          url: syncDialog.querySelector('#sbUrl').value.trim(),
          anonKey: syncDialog.querySelector('#sbKey').value.trim(),
          roomId: syncDialog.querySelector('#sbRoom').value.trim() || 'samguri'
        };
        msgBox.innerHTML = '<div class="gm-status">Supabase 프로젝트 확인 중...</div>';
        const res = await testSupabaseProject(nextCfg);
        msgBox.innerHTML = `<div class="gm-status ${res.ok ? 'ok' : 'err'}">${escapeHTML(res.message)}</div>`;
        if (res.ok) {
          saveSupabaseConfig(nextCfg);
          showProjectSetup = false;
          renderModal();
          onToast?.('프로젝트 연결 완료! 이제 이메일로 로그인해 주세요.');
        }
      });

      syncDialog.querySelector('#sbClear')?.addEventListener('click', () => {
        saveSupabaseConfig(null);
        showProjectSetup = true;
        renderModal();
        onToast?.('프로젝트 설정을 해제했어요.');
      });

      syncDialog.querySelector('#authLoginForm')?.addEventListener('submit', async e => {
        e.preventDefault();
        const msgBox = syncDialog.querySelector('#authMsg');
        const email = syncDialog.querySelector('#authEmail').value.trim();
        msgBox.innerHTML = '<div class="gm-status">확인 중이에요...</div>';
        const res = loginMode === 'password'
          ? await signInWithPassword(email, syncDialog.querySelector('#authPw').value)
          : await sendMagicLink(email);
        msgBox.innerHTML = `<div class="gm-status ${res.ok ? 'ok' : 'err'}">${escapeHTML(res.message)}</div>`;
        if (res.ok && loginMode === 'password') {
          renderModal();
          onToast?.(res.message);
        }
      });

      syncDialog.querySelector('#sbPull')?.addEventListener('click', async () => {
        const ok = await pullFromSupabase();
        renderModal();
        onToast?.(ok ? '최신 데이터로 맞췄어요.' : '동기화에 실패했어요.');
      });

      syncDialog.querySelector('#sbInvite')?.addEventListener('click', () => {
        const invite = buildSupabaseInviteURL(location.origin + location.pathname);
        copyOrShare(invite, '삼구리네 · 부부 이메일 로그인 바로 열기', onToast);
      });

      syncDialog.querySelector('#sbSignOut')?.addEventListener('click', async () => {
        await signOut();
        renderModal();
        onToast?.('로그아웃했어요.');
      });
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
  // 0) Magic-link email login callback (#access_token=...&refresh_token=...)
  consumeAuthHash().then(res => {
    if (res?.message) {
      onToast?.(res.message);
      if (res.ok) onMerged?.();
    }
  });

  const params = new URLSearchParams(location.search);

  // 1) Supabase project quick-connect invite link (?sb=...) -> saves public project config, then opens email login
  const sbToken = params.get('sb');
  if (sbToken) {
    const cfg = decodeSupabaseInvite(sbToken);
    const cleanUrl = new URL(location.href);
    cleanUrl.searchParams.delete('sb');
    history.replaceState(null, '', cleanUrl.href);
    if (cfg) {
      saveSupabaseConfig(cfg);
      openSyncModal({ onToast, initialTab: 'cloud' });
      onToast?.('프로젝트를 연결했어요. 본인 이메일로 로그인해 주세요!');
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
    const session = getAuthSession();
    btnEl.classList.toggle('who-wife', who === 'wife');
    btnEl.classList.toggle('who-husband', who === 'husband');
    const live = Boolean(session?.role && st.connected);
    const waitLogin = st.mode === 'supabase' && !session?.role;
    const dotCls = live ? 'live' : waitLogin ? 'wait' : '';
    const text = live
      ? `${PROFILES[session.role].short} · 실시간`
      : session?.role
      ? `${PROFILES[session.role].short} · 인증됨`
      : waitLogin
      ? '로그인'
      : `${PROFILES[who].short} · 동기화`;
    btnEl.innerHTML = `<span class="dot ${dotCls}"></span>${text}`;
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
