// Cloud Firestore Anti-Loss Save Engine (Standard Edition Web SDK v11 Modular CDN)
// Project: rental-life-by-oneilverse | Collection: martabak_telor_saves/{syncId}
// - Zero-friction automatic cloud backup + cross-device restore via 128-bit Kode Cloud (MTK-...)
// - Graceful offline fallback: localStorage NEVER blocks, Cloud syncs automatically when online!
// - Also supports offline Base64 export/import backup code (MTK1:...) like The Driver!

const SYNC_ID_KEY = 'martabak_cloud_sync_id_v1';
const LAST_CLOUD_SYNC_KEY = 'martabak_cloud_last_sync_v1';
const COLLECTION_NAME = 'martabak_telor_saves';
const APP_TAG = 'martabak-telor-kaki-lima';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAIjDzsKm3UxsAzzWSBqTcIWvRc62E862s',
  authDomain: 'rental-life-by-oneilverse.firebaseapp.com',
  projectId: 'rental-life-by-oneilverse',
  storageBucket: 'rental-life-by-oneilverse.firebasestorage.app',
  messagingSenderId: '498035402023',
  appId: '1:498035402023:web:6c862c8d7465d4a0eab502'
};

function isValidSyncId(id) {
  return typeof id === 'string' && /^MTK-[A-Za-z0-9_-]{12,44}$/.test(id.trim());
}

function generateSyncId() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(26);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let raw = '';
  for (let i = 0; i < bytes.length; i++) raw += alphabet[bytes[i] % alphabet.length];
  return `MTK-${raw.slice(0, 6)}-${raw.slice(6, 12)}-${raw.slice(12, 18)}-${raw.slice(18, 26)}`;
}

export class CloudSaveManager {
  constructor() {
    this.syncId = this._loadOrCreateSyncId();
    this.db = null;
    this.fs = null; // Firestore modular functions { doc, getDoc, setDoc, serverTimestamp }
    this.status = 'connecting'; // connecting | connected | syncing | offline | error
    this.lastSyncMs = Number(this._safeGet(LAST_CLOUD_SYNC_KEY) || 0) || 0;
    this.lastError = '';
    this._debounceTimer = null;
    this._inFlight = false;
    this._pendingPayload = null;
    this._listeners = new Set();
    this._initPromise = null;
  }

  _safeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  _safeSet(key, val) {
    try { localStorage.setItem(key, String(val)); } catch { /* ignore */ }
  }

  _loadOrCreateSyncId() {
    const existing = this._safeGet(SYNC_ID_KEY);
    if (isValidSyncId(existing)) return existing.trim();
    const fresh = generateSyncId();
    this._safeSet(SYNC_ID_KEY, fresh);
    return fresh;
  }

  onStatusChange(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _emit() {
    for (const fn of this._listeners) {
      try { fn(this.getStatusInfo()); } catch { /* ignore */ }
    }
  }

  getStatusInfo() {
    return {
      syncId: this.syncId,
      status: this.status,
      lastSyncMs: this.lastSyncMs,
      lastError: this.lastError,
      projectId: FIREBASE_CONFIG.projectId
    };
  }

  async init() {
    if (this.db) return true;
    if (this._initPromise) return this._initPromise;
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      this.status = 'offline';
      this._emit();
      return false;
    }

    this._initPromise = (async () => {
      try {
        const [{ initializeApp, getApps, getApp }, fsMod] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js')
        ]);
        const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
        this.db = fsMod.getFirestore(app);
        this.fs = fsMod;
        this.status = 'connected';
        this.lastError = '';
        this._emit();
        return true;
      } catch (err) {
        this.status = 'offline';
        this.lastError = err?.message || 'Tidak dapat memuat Firebase SDK';
        this._emit();
        return false;
      }
    })();
    return this._initPromise;
  }

  _buildSummary(saveObj) {
    const allowedModes = ['home', 'playing', 'prep', 'eod'];
    const rawMode = saveObj?.sessionSnapshot?.mode || 'home';
    const mode = allowedModes.includes(rawMode) ? rawMode : 'home';
    const rawRating = Number(saveObj?.rating ?? 4.7);
    const rating = Number(Math.max(0, Math.min(5, Number.isFinite(rawRating) ? rawRating : 4.7)).toFixed(2));
    return {
      cash: Math.round(Number(saveObj?.cash) || 0),
      dana: Math.round(Number(saveObj?.dana) || 0),
      city: String(saveObj?.geo?.district || saveObj?.geo?.city || 'Jakarta').slice(0, 80),
      rating,
      totalServed: Math.max(0, Math.round(Number(saveObj?.totalServed) || 0)),
      mode
    };
  }

  scheduleSave(saveObj, immediate = false) {
    if (!saveObj || typeof saveObj !== 'object') return;
    this._pendingPayload = saveObj;
    if (immediate) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
      this.pushNow(saveObj);
      return;
    }
    if (this._debounceTimer) return;
    this._debounceTimer = setTimeout(() => {
      this._debounceTimer = null;
      if (this._pendingPayload) {
        const snap = this._pendingPayload;
        this._pendingPayload = null;
        this.pushNow(snap);
      }
    }, 6500);
  }

  async pushNow(saveObj) {
    if (!saveObj || typeof saveObj !== 'object') return { ok: false, reason: 'Data save kosong' };
    if (this._inFlight) {
      this._pendingPayload = saveObj;
      return { ok: false, reason: 'Sedang sinkronisasi...' };
    }
    const ready = await this.init();
    if (!ready || !this.db || !this.fs) {
      return { ok: false, reason: 'Offline — tersimpan aman di perangkat' };
    }
    let payloadJson = '';
    try {
      payloadJson = JSON.stringify(saveObj);
    } catch {
      return { ok: false, reason: 'Gagal serialisasi save' };
    }
    if (payloadJson.length > 175000) {
      // Trim non-essential transient reviews/history if ever huge
      const slim = { ...saveObj, reviews: Array.isArray(saveObj.reviews) ? saveObj.reviews.slice(0, 10) : [] };
      payloadJson = JSON.stringify(slim);
    }

    this._inFlight = true;
    this.status = 'syncing';
    this._emit();
    try {
      const ref = this.fs.doc(this.db, COLLECTION_NAME, this.syncId);
      const nowMs = Date.now();
      await this.fs.setDoc(ref, {
        app: APP_TAG,
        schemaVersion: 31,
        syncId: this.syncId,
        updatedAtMs: nowMs,
        updatedAt: this.fs.serverTimestamp(),
        payloadJson,
        summary: this._buildSummary(saveObj)
      });
      this.lastSyncMs = nowMs;
      this._safeSet(LAST_CLOUD_SYNC_KEY, nowMs);
      this.status = 'connected';
      this.lastError = '';
      this._emit();
      return { ok: true, updatedAtMs: nowMs, syncId: this.syncId };
    } catch (err) {
      this.status = 'error';
      this.lastError = err?.code || err?.message || 'Gagal simpan ke Firestore';
      this._emit();
      return { ok: false, reason: this.lastError };
    } finally {
      this._inFlight = false;
      if (this._pendingPayload) {
        const next = this._pendingPayload;
        this._pendingPayload = null;
        setTimeout(() => this.pushNow(next), 1500);
      }
    }
  }

  async pullFromCloud(targetSyncId = null) {
    const id = (targetSyncId || this.syncId || '').trim().toUpperCase();
    if (!isValidSyncId(id)) {
      return { ok: false, reason: 'Format Kode Cloud tidak valid (harus diawali MTK-...)' };
    }
    const ready = await this.init();
    if (!ready || !this.db || !this.fs) {
      return { ok: false, reason: 'Tidak tersambung internet / Firestore' };
    }
    this.status = 'syncing';
    this._emit();
    try {
      const ref = this.fs.doc(this.db, COLLECTION_NAME, id);
      const snap = await this.fs.getDoc(ref);
      if (!snap.exists()) {
        this.status = 'connected';
        this._emit();
        return { ok: false, notFound: true, reason: `Belum ada data di Cloud untuk kode ${id}` };
      }
      const data = snap.data();
      if (!data || typeof data.payloadJson !== 'string') {
        this.status = 'connected';
        this._emit();
        return { ok: false, reason: 'Format dokumen Cloud tidak valid' };
      }
      const parsed = JSON.parse(data.payloadJson);
      if (!parsed || typeof parsed !== 'object' || !Number.isFinite(Number(parsed.cash))) {
        this.status = 'connected';
        this._emit();
        return { ok: false, reason: 'Data save Cloud rusak' };
      }
      // Switch active syncId when user explicitly restores another code!
      if (targetSyncId && id !== this.syncId) {
        this.syncId = id;
        this._safeSet(SYNC_ID_KEY, id);
      }
      this.lastSyncMs = Number(data.updatedAtMs) || Date.now();
      this._safeSet(LAST_CLOUD_SYNC_KEY, this.lastSyncMs);
      this.status = 'connected';
      this.lastError = '';
      this._emit();
      return { ok: true, save: parsed, updatedAtMs: this.lastSyncMs, summary: data.summary || null, syncId: id };
    } catch (err) {
      this.status = 'error';
      this.lastError = err?.code || err?.message || 'Gagal mengambil data Cloud';
      this._emit();
      return { ok: false, reason: this.lastError };
    }
  }

  // Offline Base64 backup code (like The Driver's KK1:...) as extra belt-and-suspenders protection!
  exportOfflineCode(saveObj) {
    try {
      const str = JSON.stringify({ app: APP_TAG, v: 31, syncId: this.syncId, data: saveObj });
      return 'MTK1:' + btoa(unescape(encodeURIComponent(str)));
    } catch {
      return null;
    }
  }

  importOfflineCode(rawText) {
    try {
      const raw = String(rawText || '').trim();
      if (!raw) return { ok: false, reason: 'Kode backup kosong' };
      const jsonStr = raw.startsWith('MTK1:')
        ? decodeURIComponent(escape(atob(raw.slice(5).trim())))
        : raw;
      const obj = JSON.parse(jsonStr);
      const save = obj?.data && Number.isFinite(Number(obj.data.cash)) ? obj.data : (Number.isFinite(Number(obj?.cash)) ? obj : null);
      if (!save) return { ok: false, reason: 'Bukan kode backup Martabak Telor yang valid' };
      if (obj?.syncId && isValidSyncId(obj.syncId)) {
        this.syncId = obj.syncId;
        this._safeSet(SYNC_ID_KEY, this.syncId);
      }
      return { ok: true, save };
    } catch {
      return { ok: false, reason: 'Kode backup rusak atau tidak valid' };
    }
  }
}

export const cloudSave = new CloudSaveManager();
