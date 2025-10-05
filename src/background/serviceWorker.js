// Service worker MV3: menu contextuel, fetch Larousse, cache mémoire, messaging

import { fetchDefinition } from "../lib/fetchDefinition.js";
import { sendToActiveTab } from "../lib/messaging.js";

// Cache mémoire simple (mot normalisé -> { data, expiresAt })
const memoryCache = new Map();
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes

// Normalise un terme (minuscules, trim)
function normalizeTerm(term) {
  return (term || "").normalize("NFC").trim().toLowerCase();
}

// Récupère depuis cache si valide
function getFromCache(term) {
  const entry = memoryCache.get(term);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(term);
    return null;
  }
  return entry.data;
}

// Met en cache
function setInCache(term, data) {
  memoryCache.set(term, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

// Crée l'entrée de menu contextuel à l'installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "larousse-definition",
    title: "Définition Larousse",
    contexts: ["selection"],
  });
});

// Gestion du clic sur menu contextuel
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "larousse-definition" || !tab || !tab.id) return;

  const raw = info.selectionText || "";
  const term = normalizeTerm(raw);

  if (!term) {
    await sendToActiveTab(tab.id, {
      type: "larousse:result",
      status: "empty-selection",
      message: "Sélectionnez un mot.",
    });
    return;
  }

  // Envoi d'un état loading
  await sendToActiveTab(tab.id, {
    type: "larousse:result",
    status: "loading",
    term,
  });

  try {
    const cached = getFromCache(term);
    if (cached) {
      await sendToActiveTab(tab.id, {
        type: "larousse:result",
        status: "ok",
        payload: cached,
      });
      return;
    }

    const data = await fetchDefinition(term);
    if (!data || !data.senses || data.senses.length === 0) {
      await sendToActiveTab(tab.id, {
        type: "larousse:result",
        status: "no-result",
        term,
        sourceUrl: data && data.sourceUrl,
      });
      return;
    }

    setInCache(term, data);
    await sendToActiveTab(tab.id, {
      type: "larousse:result",
      status: "ok",
      payload: data,
    });
  } catch (err) {
    await sendToActiveTab(tab.id, {
      type: "larousse:result",
      status: "error",
      error: String(err && err.message ? err.message : err),
    });
  }
});


