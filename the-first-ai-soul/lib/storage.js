// localStorage helpers. Only call these on the client (inside effects / handlers).
export const STORAGE_KEYS = {
  lang: "lang",
  activated: "soul_activated",
  activatedSouls: "activated_souls",
  chatDate: "chat_date",
  chatCount: "chat_count",
  auraHistory: "aura_history",
};

export const FREE_DAILY_LIMIT = 100;
export const ACTIVATION_CODE = "AURA-2026";

function safeGet(key) {
  try { return window.localStorage.getItem(key); } catch (e) { return null; }
}
function safeSet(key, value) {
  try { window.localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
}

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function loadLang() {
  const v = safeGet(STORAGE_KEYS.lang);
  return v === "ar" ? "ar" : "en";
}
export function saveLang(lang) { safeSet(STORAGE_KEYS.lang, lang); }

export function loadActivated() { return safeGet(STORAGE_KEYS.activated) === "true"; }
export function saveActivated(v) { safeSet(STORAGE_KEYS.activated, v ? "true" : "false"); }

export function loadAuraMessages() {
  try {
    const parsed = JSON.parse(safeGet(STORAGE_KEYS.auraHistory) || "[]");
    return Array.isArray(parsed) ? parsed.slice(-100) : [];
  } catch (e) {
    return [];
  }
}

export function saveAuraMessages(messages) {
  if (Array.isArray(messages)) {
    safeSet(STORAGE_KEYS.auraHistory, JSON.stringify(messages.slice(-100)));
  }
}

// Daily quota: if chat_date != today, reset chat_count to 0 and update chat_date.
export function loadChatCount() {
  const today = todayISO();
  if (safeGet(STORAGE_KEYS.chatDate) !== today) {
    safeSet(STORAGE_KEYS.chatDate, today);
    safeSet(STORAGE_KEYS.chatCount, "0");
    return 0;
  }
  const n = parseInt(safeGet(STORAGE_KEYS.chatCount) || "0", 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, FREE_DAILY_LIMIT) : 0;
}

export function incrementChatCount() {
  const next = Math.min(loadChatCount() + 1, FREE_DAILY_LIMIT);
  safeSet(STORAGE_KEYS.chatDate, todayISO());
  safeSet(STORAGE_KEYS.chatCount, String(next));
  return next;
}

export function resetDemoData() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.activated);
    window.localStorage.removeItem(STORAGE_KEYS.activatedSouls);
    window.localStorage.removeItem(STORAGE_KEYS.chatDate);
    window.localStorage.removeItem(STORAGE_KEYS.chatCount);
    window.localStorage.removeItem(STORAGE_KEYS.auraHistory);
  } catch (e) { /* ignore */ }
}


// Independent activation state for each Soul.
// This is local UI state only, not proof of NFT ownership.
export function loadActivatedSoulIds() {
  try {
    const parsed = JSON.parse(safeGet(STORAGE_KEYS.activatedSouls) || "[]");
    const ids = Array.isArray(parsed)
      ? parsed.filter((id) => typeof id === "string")
      : [];
    if (loadActivated() && !ids.includes("aura")) ids.push("aura");
    return [...new Set(ids)];
  } catch (e) {
    return loadActivated() ? ["aura"] : [];
  }
}

export function isSoulActivated(id) {
  return loadActivatedSoulIds().includes(id);
}

export function saveSoulActivated(id, active) {
  if (typeof id !== "string" || !id) return;
  const ids = loadActivatedSoulIds().filter((item) => item !== id);
  if (active) ids.push(id);
  safeSet(STORAGE_KEYS.activatedSouls, JSON.stringify(ids));
  if (id === "aura") saveActivated(active);
}
