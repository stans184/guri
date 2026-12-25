import { SUPABASE_CONFIG } from './config.js';

const STATE_KEY = 'guri.state.v2';
const PROFILE_KEY = 'guri.profile.v1';
const SUPA_KEY = 'guri.supabase.v1';

// Legacy localStorage keys preserved and migrated seamlessly
const LEGACY_FAVS_KEY = 'guri.weekends.favorites.v1';
const LEGACY_VISITED_KEY = 'guri.weekends.visited.v1';
const LEGACY_NAMHAE_PACK_KEY = 'guri.namhae.pack.v1';
const LEGACY_GANGWON_COMMENTS_KEY = 'tripComments_v2';

export const PROFILES = {
  husband: { id: 'husband', name: '남편', short: '남편' },
  wife: { id: 'wife', name: '아내', short: '아내' }
};

export function partnerOf(who) {
  return who === 'wife' ? 'husband' : 'wife';
}

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeHttpUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed)) return 'https://' + trimmed;
  return '';
}

function emptyState() {
  return {
    version: 2,
    updatedAt: 0,
    favs: { husband: {}, wife: {} },
    favRemoved: { husband: {}, wife: {} },
    visited: {},
    inbox: [],
    tripStatus: {},
    tripPack: {},
    tripComments: {}
  };
}

function normalizeState(raw) {
  const base = emptyState();
  if (!raw || typeof raw !== 'object') return base;
  base.updatedAt = Number(raw.updatedAt) || 0;
  for (const who of ['husband', 'wife']) {
    if (raw.favs?.[who] && typeof raw.favs[who] === 'object') {
      for (const [id, ts] of Object.entries(raw.favs[who])) {
        if (id) base.favs[who][id] = Number(ts) || 1;
      }
    }
    if (raw.favRemoved?.[who] && typeof raw.favRemoved[who] === 'object') {
      for (const [id, ts] of Object.entries(raw.favRemoved[who])) {
        if (id) base.favRemoved[who][id] = Number(ts) || 1;
      }
    }
  }
  if (raw.visited && typeof raw.visited === 'object') {
    for (const [id, rec] of Object.entries(raw.visited)) {
      if (!id || !rec || typeof rec !== 'object') continue;
      base.visited[id] = {
        at: Number(rec.at) || 0,
        updatedAt: Number(rec.updatedAt) || Number(rec.at) || 1,
        deleted: Boolean(rec.deleted),
        again: rec.again === 'yes' || rec.again === 'once' ? rec.again : '',
        memo: typeof rec.memo === 'string' ? rec.memo : '',
        youtube: typeof rec.youtube === 'string' ? rec.youtube : '',
        by: rec.by === 'wife' ? 'wife' : rec.by === 'husband' ? 'husband' : ''
      };
    }
  }
  if (Array.isArray(raw.inbox)) {
    base.inbox = raw.inbox
      .filter(item => item && typeof item === 'object' && item.id)
      .map(item => ({
        id: String(item.id),
        title: String(item.title || '').trim(),
        region: String(item.region || '').trim(),
        link: String(item.link || '').trim(),
        memo: String(item.memo || '').trim(),
        kind: item.kind === 'trip' ? 'trip' : 'drive',
        by: item.by === 'wife' ? 'wife' : 'husband',
        createdAt: Number(item.createdAt) || Date.now(),
        updatedAt: Number(item.updatedAt) || Number(item.createdAt) || Date.now(),
        done: Boolean(item.done),
        deleted: Boolean(item.deleted)
      }));
  }
  if (raw.tripStatus && typeof raw.tripStatus === 'object') {
    for (const [tripId, entry] of Object.entries(raw.tripStatus)) {
      if (!entry || typeof entry !== 'object') continue;
      if (['candidate', 'planned', 'done'].includes(entry.value)) {
        base.tripStatus[tripId] = { value: entry.value, updatedAt: Number(entry.updatedAt) || 1 };
      }
    }
  }
  if (raw.tripPack && typeof raw.tripPack === 'object') {
    for (const [tripId, items] of Object.entries(raw.tripPack)) {
      if (!items || typeof items !== 'object') continue;
      base.tripPack[tripId] = {};
      for (const [k, v] of Object.entries(items)) {
        if (v && typeof v === 'object') {
          base.tripPack[tripId][k] = { checked: Boolean(v.checked), updatedAt: Number(v.updatedAt) || 1 };
        }
      }
    }
  }
  if (raw.tripComments && typeof raw.tripComments === 'object') {
    for (const [tripId, list] of Object.entries(raw.tripComments)) {
      if (!Array.isArray(list)) continue;
      base.tripComments[tripId] = list
        .filter(c => c && typeof c === 'object' && c.id)
        .map(c => ({
          id: String(c.id),
          by: ['husband', 'wife', 'guri'].includes(c.by) ? c.by : 'wife',
          day: String(c.day || '전체'),
          text: String(c.text || ''),
          createdAt: Number(c.createdAt) || 1,
          updatedAt: Number(c.updatedAt) || Number(c.createdAt) || 1,
          deleted: Boolean(c.deleted)
        }));
    }
  }
  return base;
}

export function getProfile() {
  try {
    const saved = localStorage.getItem(PROFILE_KEY);
    if (saved === 'husband' || saved === 'wife') return saved;
  } catch {}
  return 'husband';
}

export function hasChosenProfile() {
  try {
    const saved = localStorage.getItem(PROFILE_KEY);
    return saved === 'husband' || saved === 'wife';
  } catch {
    return false;
  }
}

export function setProfile(who) {
  const next = who === 'wife' ? 'wife' : 'husband';
  try { localStorage.setItem(PROFILE_KEY, next); } catch {}
  emit('profile');
  return next;
}

function migrateLegacyInto(state, who) {
  let changed = false;
  try {
    const oldFavs = JSON.parse(localStorage.getItem(LEGACY_FAVS_KEY) || 'null');
    if (Array.isArray(oldFavs) && oldFavs.length) {
      for (const id of oldFavs) {
        if (typeof id === 'string' && !state.favs[who][id] && !state.favRemoved[who][id]) {
          state.favs[who][id] = Date.now();
          changed = true;
        }
      }
    }
  } catch {}
  try {
    const oldVisited = JSON.parse(localStorage.getItem(LEGACY_VISITED_KEY) || 'null');
    if (oldVisited && typeof oldVisited === 'object') {
      for (const [id, at] of Object.entries(oldVisited)) {
        if (!state.visited[id]) {
          const ts = Number(at) || Date.now();
          state.visited[id] = { at: ts, updatedAt: ts, deleted: false, again: '', memo: '', youtube: '', by: who };
          changed = true;
        }
      }
    }
  } catch {}
  try {
    const oldPack = JSON.parse(localStorage.getItem(LEGACY_NAMHAE_PACK_KEY) || 'null');
    if (Array.isArray(oldPack) && oldPack.length) {
      state.tripPack.namhae ||= {};
      for (const idx of oldPack) {
        const key = String(idx);
        if (!state.tripPack.namhae[key]) {
          state.tripPack.namhae[key] = { checked: true, updatedAt: Date.now() };
          changed = true;
        }
      }
    }
  } catch {}
  try {
    const oldComments = JSON.parse(localStorage.getItem(LEGACY_GANGWON_COMMENTS_KEY) || 'null');
    if (Array.isArray(oldComments) && oldComments.length && !state.tripComments.gangwon?.length) {
      state.tripComments.gangwon = oldComments
        .filter(c => c && c.text)
        .map(c => ({
          id: 'legacy-' + String(c.id || Math.random()),
          by: c.author === 'husband' ? 'husband' : c.author === 'pet' ? 'guri' : 'wife',
          day: String(c.day || '전체'),
          text: String(c.text),
          createdAt: typeof c.id === 'number' && c.id > 1000000000 ? c.id : Date.now(),
          updatedAt: Date.now(),
          deleted: false
        }));
      changed = true;
    }
  } catch {}
  return changed;
}

let state = loadState();
const listeners = new Set();
let storageOk = true;

function loadState() {
  let loaded = emptyState();
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) loaded = normalizeState(JSON.parse(raw));
  } catch {}
  const migrated = migrateLegacyInto(loaded, getProfile());
  if (migrated) {
    loaded.updatedAt = Date.now();
    try { localStorage.setItem(STATE_KEY, JSON.stringify(loaded)); } catch {}
  }
  return loaded;
}

function mirrorLegacy() {
  const who = getProfile();
  try {
    localStorage.setItem(LEGACY_FAVS_KEY, JSON.stringify(Object.keys(state.favs[who])));
    const activeVisited = {};
    for (const [id, rec] of Object.entries(state.visited)) {
      if (!rec.deleted) activeVisited[id] = rec.at || rec.updatedAt || 0;
    }
    localStorage.setItem(LEGACY_VISITED_KEY, JSON.stringify(activeVisited));
  } catch {}
}

function saveLocal(shouldPush = true) {
  state.updatedAt = Date.now();
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false;
  }
  mirrorLegacy();
  emit('state');
  if (shouldPush) scheduleSupabasePush();
  return storageOk;
}

export function isStoragePersistent() {
  return storageOk;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(kind) {
  for (const fn of listeners) {
    try { fn(kind, state); } catch {}
  }
}

export function getState() {
  return state;
}

// --- Favorites (with husband / wife / mutual ❤️×2) ---
export function getFavSet(who = getProfile()) {
  return new Set(Object.keys(state.favs[who] || {}));
}

export function getAllFavIds() {
  return new Set([...Object.keys(state.favs.husband), ...Object.keys(state.favs.wife)]);
}

export function getMutualFavIds() {
  const res = new Set();
  for (const id of Object.keys(state.favs.husband)) {
    if (state.favs.wife[id]) res.add(id);
  }
  return res;
}

export function isFav(id, who = getProfile()) {
  return Boolean(state.favs[who]?.[id]);
}

export function isMutualFav(id) {
  return Boolean(state.favs.husband[id] && state.favs.wife[id]);
}

export function toggleFav(id, who = getProfile()) {
  const now = Date.now();
  const had = Boolean(state.favs[who][id]);
  if (had) {
    delete state.favs[who][id];
    state.favRemoved[who][id] = now;
  } else {
    state.favs[who][id] = now;
    delete state.favRemoved[who][id];
  }
  const saved = saveLocal(true);
  return { on: !had, mutual: isMutualFav(id), saved };
}

// --- Visited + Couple Review ---
export function isVisited(id) {
  const rec = state.visited[id];
  return Boolean(rec && !rec.deleted);
}

export function getVisitRecord(id) {
  const rec = state.visited[id];
  return rec && !rec.deleted ? rec : null;
}

export function getVisitedMap() {
  const map = new Map();
  for (const [id, rec] of Object.entries(state.visited)) {
    if (!rec.deleted) map.set(id, rec.at || rec.updatedAt || 0);
  }
  return map;
}

export function setVisitedState(id, on, customAt) {
  const now = Date.now();
  const prev = state.visited[id];
  if (on) {
    state.visited[id] = {
      at: customAt ?? prev?.at ?? now,
      updatedAt: now,
      deleted: false,
      again: prev?.again || '',
      memo: prev?.memo || '',
      youtube: prev?.youtube || '',
      by: prev?.by || getProfile()
    };
  } else if (prev) {
    state.visited[id] = { ...prev, deleted: true, updatedAt: now };
  }
  return saveLocal(true);
}

export function restoreVisitRecord(id, snapshot) {
  if (!snapshot) {
    if (state.visited[id]) state.visited[id] = { ...state.visited[id], deleted: true, updatedAt: Date.now() };
  } else {
    state.visited[id] = { ...snapshot, updatedAt: Date.now() };
  }
  return saveLocal(true);
}

export function saveVisitReview(id, { again, memo, youtube }) {
  const now = Date.now();
  const prev = state.visited[id];
  state.visited[id] = {
    at: prev?.at || now,
    updatedAt: now,
    deleted: false,
    again: again === 'yes' || again === 'once' ? again : '',
    memo: String(memo || '').trim().slice(0, 140),
    youtube: safeHttpUrl(youtube),
    by: getProfile()
  };
  return saveLocal(true);
}

// --- Candidate Inbox (가고 싶은 곳 후보함) ---
export function getInbox(includeDone = true) {
  return state.inbox
    .filter(item => !item.deleted && (includeDone || !item.done))
    .sort((a, b) => Number(a.done) - Number(b.done) || b.createdAt - a.createdAt);
}

export function addInboxItem({ title, region = '', link = '', memo = '', kind = 'drive' }) {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return null;
  const now = Date.now();
  const item = {
    id: 'inb-' + now.toString(36) + '-' + Math.random().toString(36).slice(2, 6),
    title: cleanTitle.slice(0, 60),
    region: String(region || '').trim().slice(0, 40),
    link: safeHttpUrl(link),
    memo: String(memo || '').trim().slice(0, 160),
    kind: kind === 'trip' ? 'trip' : 'drive',
    by: getProfile(),
    createdAt: now,
    updatedAt: now,
    done: false,
    deleted: false
  };
  state.inbox.unshift(item);
  saveLocal(true);
  return item;
}

export function toggleInboxDone(id) {
  const item = state.inbox.find(x => x.id === id);
  if (!item) return false;
  item.done = !item.done;
  item.updatedAt = Date.now();
  return saveLocal(true);
}

export function deleteInboxItem(id) {
  const item = state.inbox.find(x => x.id === id);
  if (!item) return false;
  item.deleted = true;
  item.updatedAt = Date.now();
  return saveLocal(true);
}

// --- Trip Status, Packing, Comments ---
export function getTripStatus(tripId, fallback = 'planned') {
  return state.tripStatus[tripId]?.value || fallback;
}

export function setTripStatus(tripId, value) {
  if (!['candidate', 'planned', 'done'].includes(value)) return false;
  state.tripStatus[tripId] = { value, updatedAt: Date.now() };
  return saveLocal(true);
}

export function getTripPack(tripId) {
  const map = state.tripPack[tripId] || {};
  const set = new Set();
  for (const [k, v] of Object.entries(map)) {
    if (v?.checked) set.add(Number(k));
  }
  return set;
}

export function setTripPackItem(tripId, idx, checked) {
  state.tripPack[tripId] ||= {};
  state.tripPack[tripId][String(idx)] = { checked: Boolean(checked), updatedAt: Date.now() };
  return saveLocal(true);
}

export function getTripComments(tripId) {
  return (state.tripComments[tripId] || [])
    .filter(c => !c.deleted)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function addTripComment(tripId, { by, day, text }) {
  const clean = String(text || '').trim();
  if (!clean) return null;
  const now = Date.now();
  const comment = {
    id: 'cmt-' + now.toString(36) + '-' + Math.random().toString(36).slice(2, 6),
    by: ['husband', 'wife', 'guri'].includes(by) ? by : getProfile(),
    day: String(day || '전체'),
    text: clean.slice(0, 240),
    createdAt: now,
    updatedAt: now,
    deleted: false
  };
  state.tripComments[tripId] ||= [];
  state.tripComments[tripId].unshift(comment);
  saveLocal(true);
  return comment;
}

export function deleteTripComment(tripId, commentId) {
  const list = state.tripComments[tripId];
  if (!list) return false;
  const item = list.find(c => c.id === commentId);
  if (!item) return false;
  item.deleted = true;
  item.updatedAt = Date.now();
  return saveLocal(true);
}

// --- Conflict-free CRDT-style State Merge ---
export function mergeStates(localRaw, remoteRaw) {
  const a = normalizeState(localRaw);
  const b = normalizeState(remoteRaw);
  const out = emptyState();
  out.updatedAt = Math.max(a.updatedAt, b.updatedAt, Date.now());

  const diff = {
    newFavHusband: 0,
    newFavWife: 0,
    newMutual: 0,
    newVisited: 0,
    newReviews: 0,
    newInbox: 0,
    newComments: 0,
    totalChanges: 0
  };

  const beforeMutual = new Set(Object.keys(a.favs.husband).filter(id => a.favs.wife[id]));

  for (const who of ['husband', 'wife']) {
    const ids = new Set([
      ...Object.keys(a.favs[who]),
      ...Object.keys(b.favs[who]),
      ...Object.keys(a.favRemoved[who]),
      ...Object.keys(b.favRemoved[who])
    ]);
    for (const id of ids) {
      const addTs = Math.max(a.favs[who][id] || 0, b.favs[who][id] || 0);
      const delTs = Math.max(a.favRemoved[who][id] || 0, b.favRemoved[who][id] || 0);
      if (addTs >= delTs && addTs > 0) {
        out.favs[who][id] = addTs;
        if (!a.favs[who][id]) {
          if (who === 'husband') diff.newFavHusband++; else diff.newFavWife++;
          diff.totalChanges++;
        }
      } else if (delTs > 0) {
        out.favRemoved[who][id] = delTs;
        if (a.favs[who][id]) diff.totalChanges++;
      }
    }
  }

  for (const id of Object.keys(out.favs.husband)) {
    if (out.favs.wife[id] && !beforeMutual.has(id)) diff.newMutual++;
  }

  const visitIds = new Set([...Object.keys(a.visited), ...Object.keys(b.visited)]);
  for (const id of visitIds) {
    const ra = a.visited[id], rb = b.visited[id];
    if (!ra) {
      out.visited[id] = { ...rb };
      if (!rb.deleted) {
        diff.newVisited++;
        if (rb.memo || rb.again || rb.youtube) diff.newReviews++;
        diff.totalChanges++;
      }
    } else if (!rb) {
      out.visited[id] = { ...ra };
    } else {
      const winner = rb.updatedAt > ra.updatedAt ? rb : ra;
      const loser = winner === rb ? ra : rb;
      out.visited[id] = {
        ...winner,
        memo: winner.memo || loser.memo || '',
        again: winner.again || loser.again || '',
        youtube: winner.youtube || loser.youtube || ''
      };
      if (rb.updatedAt > ra.updatedAt) {
        if (ra.deleted && !rb.deleted) diff.newVisited++;
        if ((rb.memo && rb.memo !== ra.memo) || (rb.again && rb.again !== ra.again)) diff.newReviews++;
        diff.totalChanges++;
      }
    }
  }

  const inboxMap = new Map();
  for (const item of a.inbox) inboxMap.set(item.id, { ...item });
  for (const item of b.inbox) {
    const existing = inboxMap.get(item.id);
    if (!existing) {
      inboxMap.set(item.id, { ...item });
      if (!item.deleted) { diff.newInbox++; diff.totalChanges++; }
    } else if (item.updatedAt > existing.updatedAt) {
      inboxMap.set(item.id, { ...item });
      diff.totalChanges++;
    }
  }
  out.inbox = [...inboxMap.values()].sort((x, y) => y.createdAt - x.createdAt);

  const tripIds = new Set([...Object.keys(a.tripStatus), ...Object.keys(b.tripStatus)]);
  for (const tid of tripIds) {
    const sa = a.tripStatus[tid], sb = b.tripStatus[tid];
    if (!sa) { out.tripStatus[tid] = { ...sb }; diff.totalChanges++; }
    else if (!sb) out.tripStatus[tid] = { ...sa };
    else {
      out.tripStatus[tid] = sb.updatedAt > sa.updatedAt ? { ...sb } : { ...sa };
      if (sb.updatedAt > sa.updatedAt && sb.value !== sa.value) diff.totalChanges++;
    }
  }

  const packTrips = new Set([...Object.keys(a.tripPack), ...Object.keys(b.tripPack)]);
  for (const tid of packTrips) {
    out.tripPack[tid] = {};
    const pa = a.tripPack[tid] || {}, pb = b.tripPack[tid] || {};
    const keys = new Set([...Object.keys(pa), ...Object.keys(pb)]);
    for (const k of keys) {
      const va = pa[k], vb = pb[k];
      if (!va) { out.tripPack[tid][k] = { ...vb }; diff.totalChanges++; }
      else if (!vb) out.tripPack[tid][k] = { ...va };
      else {
        out.tripPack[tid][k] = vb.updatedAt > va.updatedAt ? { ...vb } : { ...va };
        if (vb.updatedAt > va.updatedAt && vb.checked !== va.checked) diff.totalChanges++;
      }
    }
  }

  const cmtTrips = new Set([...Object.keys(a.tripComments), ...Object.keys(b.tripComments)]);
  for (const tid of cmtTrips) {
    const cmap = new Map();
    for (const c of (a.tripComments[tid] || [])) cmap.set(c.id, { ...c });
    for (const c of (b.tripComments[tid] || [])) {
      const ex = cmap.get(c.id);
      if (!ex) {
        cmap.set(c.id, { ...c });
        if (!c.deleted) { diff.newComments++; diff.totalChanges++; }
      } else if (c.updatedAt > ex.updatedAt) {
        cmap.set(c.id, { ...c });
        diff.totalChanges++;
      }
    }
    out.tripComments[tid] = [...cmap.values()].sort((x, y) => y.createdAt - x.createdAt);
  }

  return { merged: out, diff };
}

export function applyMergedState(remoteRaw, pushAfter = true) {
  const { merged, diff } = mergeStates(state, remoteRaw);
  state = merged;
  const saved = saveLocal(pushAfter);
  return { diff, saved };
}

export function previewMerge(remoteRaw) {
  return mergeStates(state, remoteRaw).diff;
}

// --- Compact Base64URL Encoding for Zero-Backend Link Sync ---
function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64) {
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : '';
  const bin = atob(norm + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodeSyncPayload(s = state) {
  const compact = {
    v: 2,
    t: s.updatedAt,
    fh: Object.keys(s.favs.husband),
    fw: Object.keys(s.favs.wife),
    vi: Object.entries(s.visited)
      .filter(([, r]) => !r.deleted)
      .map(([id, r]) => [id, r.at || 0, r.again || '', r.memo || '', r.youtube || '', r.by || '']),
    ib: s.inbox
      .filter(i => !i.deleted)
      .slice(0, 30)
      .map(i => [i.id, i.title, i.region, i.link, i.memo, i.kind === 'trip' ? 1 : 0, i.by === 'wife' ? 1 : 0, i.createdAt, i.done ? 1 : 0]),
    ts: Object.fromEntries(Object.entries(s.tripStatus).map(([k, v]) => [k, [v.value, v.updatedAt]])),
    tc: Object.fromEntries(
      Object.entries(s.tripComments).map(([tid, list]) => [
        tid,
        list.filter(c => !c.deleted).slice(0, 20).map(c => [c.id, c.by, c.day, c.text, c.createdAt])
      ]).filter(([, arr]) => arr.length)
    )
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeSyncPayload(token) {
  try {
    const raw = JSON.parse(fromBase64Url(token));
    if (!raw || raw.v !== 2) return null;
    const out = emptyState();
    const now = Number(raw.t) || Date.now();
    out.updatedAt = now;
    if (Array.isArray(raw.fh)) for (const id of raw.fh) out.favs.husband[id] = now;
    if (Array.isArray(raw.fw)) for (const id of raw.fw) out.favs.wife[id] = now;
    if (Array.isArray(raw.vi)) {
      for (const row of raw.vi) {
        if (!Array.isArray(row) || !row[0]) continue;
        out.visited[row[0]] = {
          at: Number(row[1]) || now,
          updatedAt: now,
          deleted: false,
          again: row[2] || '',
          memo: row[3] || '',
          youtube: row[4] || '',
          by: row[5] || ''
        };
      }
    }
    if (Array.isArray(raw.ib)) {
      for (const row of raw.ib) {
        if (!Array.isArray(row) || !row[0]) continue;
        out.inbox.push({
          id: String(row[0]),
          title: String(row[1] || ''),
          region: String(row[2] || ''),
          link: String(row[3] || ''),
          memo: String(row[4] || ''),
          kind: row[5] ? 'trip' : 'drive',
          by: row[6] ? 'wife' : 'husband',
          createdAt: Number(row[7]) || now,
          updatedAt: now,
          done: Boolean(row[8]),
          deleted: false
        });
      }
    }
    if (raw.ts && typeof raw.ts === 'object') {
      for (const [k, v] of Object.entries(raw.ts)) {
        if (Array.isArray(v)) out.tripStatus[k] = { value: v[0], updatedAt: Number(v[1]) || now };
      }
    }
    if (raw.tc && typeof raw.tc === 'object') {
      for (const [tid, list] of Object.entries(raw.tc)) {
        if (!Array.isArray(list)) continue;
        out.tripComments[tid] = list.map(row => ({
          id: String(row[0]),
          by: row[1] || 'wife',
          day: String(row[2] || '전체'),
          text: String(row[3] || ''),
          createdAt: Number(row[4]) || now,
          updatedAt: now,
          deleted: false
        }));
      }
    }
    return out;
  } catch {
    return null;
  }
}

export function buildSyncURL(baseHref = location.origin + location.pathname) {
  const url = new URL(baseHref);
  url.searchParams.set('gsync', encodeSyncPayload(state));
  return url.href;
}

// --- Supabase Realtime Sync (Optional, Zero-Dependency) ---
let syncStatus = { mode: 'local', connected: false, lastSyncedAt: 0, error: '' };
let pushTimer = null;
let ws = null;
let hbTimer = null;
let reconnectTimer = null;
let rtRef = 1;

export function getSupabaseConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(SUPA_KEY) || 'null');
    if (saved?.url && saved?.anonKey) {
      return {
        url: String(saved.url).replace(/\/+$/, ''),
        anonKey: String(saved.anonKey).trim(),
        roomId: String(saved.roomId || 'samguri').trim() || 'samguri'
      };
    }
  } catch {}
  if (SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
    return {
      url: String(SUPABASE_CONFIG.url).replace(/\/+$/, ''),
      anonKey: String(SUPABASE_CONFIG.anonKey).trim(),
      roomId: String(SUPABASE_CONFIG.roomId || 'samguri').trim() || 'samguri'
    };
  }
  return null;
}

export function saveSupabaseConfig(cfg) {
  disconnectRealtime();
  if (!cfg || !cfg.url || !cfg.anonKey) {
    try { localStorage.removeItem(SUPA_KEY); } catch {}
    syncStatus = { mode: 'local', connected: false, lastSyncedAt: 0, error: '' };
    emit('sync');
    return;
  }
  const clean = {
    url: String(cfg.url).trim().replace(/\/+$/, ''),
    anonKey: String(cfg.anonKey).trim(),
    roomId: String(cfg.roomId || 'samguri').trim() || 'samguri'
  };
  try { localStorage.setItem(SUPA_KEY, JSON.stringify(clean)); } catch {}
  initSupabaseSync();
}

export function buildSupabaseInviteURL(baseHref = location.origin + location.pathname) {
  const cfg = getSupabaseConfig();
  if (!cfg) return '';
  const url = new URL(baseHref);
  url.searchParams.set('sb', toBase64Url(JSON.stringify({ u: cfg.url, k: cfg.anonKey, r: cfg.roomId })));
  return url.href;
}

export function decodeSupabaseInvite(token) {
  try {
    const raw = JSON.parse(fromBase64Url(token));
    if (raw?.u && raw?.k) return { url: String(raw.u), anonKey: String(raw.k), roomId: String(raw.r || 'samguri') };
  } catch {}
  return null;
}

export function getSyncStatus() {
  return { ...syncStatus };
}

function supabaseHeaders(cfg) {
  return {
    apikey: cfg.anonKey,
    Authorization: 'Bearer ' + cfg.anonKey,
    'Content-Type': 'application/json'
  };
}

export async function testSupabaseConnection(cfg) {
  const clean = {
    url: String(cfg.url || '').trim().replace(/\/+$/, ''),
    anonKey: String(cfg.anonKey || '').trim(),
    roomId: String(cfg.roomId || 'samguri').trim() || 'samguri'
  };
  if (!/^https:\/\/[a-z0-9.-]+/i.test(clean.url) || !clean.anonKey) {
    return { ok: false, message: 'Supabase URL과 Anon Key를 정확히 입력해 주세요.' };
  }
  try {
    const endpoint = `${clean.url}/rest/v1/guri_couple_state?room_id=eq.${encodeURIComponent(clean.roomId)}&select=room_id,updated_at`;
    const res = await fetch(endpoint, { headers: supabaseHeaders(clean) });
    if (res.ok) return { ok: true, message: '연결 성공! 이제 두 폰이 실시간으로 맞춰져요.' };
    if (res.status === 404 || res.status === 400) {
      return { ok: false, message: '테이블이 아직 없어요. 아래 SQL을 Supabase SQL Editor에서 먼저 실행해 주세요.' };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: 'Anon Key나 RLS 권한을 확인해 주세요.' };
    }
    return { ok: false, message: `연결 오류 (HTTP ${res.status})` };
  } catch {
    return { ok: false, message: '네트워크 연결을 확인해 주세요.' };
  }
}

export async function pullFromSupabase() {
  const cfg = getSupabaseConfig();
  if (!cfg) return false;
  try {
    const endpoint = `${cfg.url}/rest/v1/guri_couple_state?room_id=eq.${encodeURIComponent(cfg.roomId)}&select=payload,updated_at`;
    const res = await fetch(endpoint, { headers: supabaseHeaders(cfg) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const rows = await res.json();
    if (Array.isArray(rows) && rows.length && rows[0].payload) {
      const { merged, diff } = mergeStates(state, rows[0].payload);
      const localHadExtra = JSON.stringify(merged) !== JSON.stringify(normalizeState(rows[0].payload));
      if (diff.totalChanges > 0) {
        state = merged;
        saveLocal(false);
      }
      if (localHadExtra) await pushToSupabase();
    } else {
      await pushToSupabase();
    }
    syncStatus = { mode: 'supabase', connected: true, lastSyncedAt: Date.now(), error: '' };
    emit('sync');
    return true;
  } catch (err) {
    syncStatus = { mode: 'supabase', connected: false, lastSyncedAt: syncStatus.lastSyncedAt, error: String(err?.message || '동기화 대기 중') };
    emit('sync');
    return false;
  }
}

export async function pushToSupabase() {
  const cfg = getSupabaseConfig();
  if (!cfg) return false;
  try {
    const endpoint = `${cfg.url}/rest/v1/guri_couple_state?on_conflict=room_id`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { ...supabaseHeaders(cfg), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        room_id: cfg.roomId,
        payload: state,
        updated_at: new Date().toISOString()
      })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    syncStatus = { mode: 'supabase', connected: true, lastSyncedAt: Date.now(), error: '' };
    emit('sync');
    return true;
  } catch (err) {
    syncStatus = { mode: 'supabase', connected: false, lastSyncedAt: syncStatus.lastSyncedAt, error: String(err?.message || '전송 실패') };
    emit('sync');
    return false;
  }
}

function scheduleSupabasePush() {
  if (!getSupabaseConfig()) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { pushToSupabase(); }, 350);
}

function disconnectRealtime() {
  clearInterval(hbTimer);
  clearTimeout(reconnectTimer);
  if (ws) { try { ws.close(); } catch {} ws = null; }
}

function connectRealtime(cfg) {
  disconnectRealtime();
  try {
    const wsUrl = cfg.url.replace(/^http/i, 'ws') + `/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.anonKey)}&vsn=1.0.0`;
    ws = new WebSocket(wsUrl);
    const topic = `realtime:public:guri_couple_state:room_id=eq.${cfg.roomId}`;
    ws.onopen = () => {
      ws.send(JSON.stringify({
        topic,
        event: 'phx_join',
        payload: {
          config: {
            postgres_changes: [{ event: '*', schema: 'public', table: 'guri_couple_state', filter: `room_id=eq.${cfg.roomId}` }]
          }
        },
        ref: String(rtRef++)
      }));
      hbTimer = setInterval(() => {
        if (ws?.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(rtRef++) }));
        }
      }, 25000);
    };
    ws.onmessage = ev => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.event === 'postgres_changes' && msg.payload?.data?.record?.payload) {
          const remote = msg.payload.data.record.payload;
          const { merged, diff } = mergeStates(state, remote);
          if (diff.totalChanges > 0) {
            state = merged;
            saveLocal(false);
          }
          syncStatus = { mode: 'supabase', connected: true, lastSyncedAt: Date.now(), error: '' };
          emit('sync');
        }
      } catch {}
    };
    ws.onclose = () => {
      clearInterval(hbTimer);
      if (getSupabaseConfig()) {
        reconnectTimer = setTimeout(() => {
          const c = getSupabaseConfig();
          if (c && !document.hidden) connectRealtime(c);
        }, 5000);
      }
    };
  } catch {}
}

let initialized = false;
export function initSupabaseSync() {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    syncStatus = { mode: 'local', connected: false, lastSyncedAt: 0, error: '' };
    emit('sync');
    return;
  }
  syncStatus = { mode: 'supabase', connected: false, lastSyncedAt: 0, error: '' };
  emit('sync');
  pullFromSupabase();
  connectRealtime(cfg);
  if (!initialized && typeof document !== 'undefined' && typeof window !== 'undefined') {
    initialized = true;
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && getSupabaseConfig()) {
        pullFromSupabase();
        if (!ws || ws.readyState !== WebSocket.OPEN) connectRealtime(getSupabaseConfig());
      }
    });
    window.addEventListener('online', () => {
      if (getSupabaseConfig()) pullFromSupabase();
    });
    window.addEventListener('storage', e => {
      if (e.key === STATE_KEY || e.key === PROFILE_KEY) {
        state = loadState();
        emit('state');
      }
    });
  }
}

export function registerPWA(swRelativePath) {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(swRelativePath).catch(() => {});
    });
  }
}
