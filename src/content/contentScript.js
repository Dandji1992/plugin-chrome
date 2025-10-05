// Content script: injection et gestion du panneau UI, écoute des messages

import { sanitizeHtmlFragment } from "../lib/sanitize.js";

const PANEL_ID = "larousse-panel";
let root;

// Crée le panneau s'il n'existe pas
function ensurePanel() {
  root = document.getElementById(PANEL_ID);
  if (root) return root;

  root = document.createElement("div");
  root.id = PANEL_ID;
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.tabIndex = -1;

  // Structure minimale, stylée via panel.css
  root.innerHTML = `
    <div class="larousse-panel__container">
      <div class="larousse-panel__header">
        <span class="larousse-panel__title">Larousse</span>
        <button class="larousse-panel__close" aria-label="Fermer">×</button>
      </div>
      <div class="larousse-panel__body" id="larousse-panel-body"></div>
      <div class="larousse-panel__footer">
        <a class="larousse-panel__source" target="_blank" rel="noopener noreferrer">Voir sur Larousse</a>
      </div>
    </div>
  `;

  document.documentElement.appendChild(root);

  // Fermer au clic sur close ou à l'extérieur
  root.addEventListener("click", (e) => {
    const isClose = e.target.closest(".larousse-panel__close");
    const isOutside = e.target === root;
    if (isClose || isOutside) hidePanel();
  });

  // Fermeture via Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hidePanel();
  });

  return root;
}

function showPanel() {
  ensurePanel();
  root.style.display = "block";
  // Focus pour accessibilité
  root.focus({ preventScroll: true });
}

function hidePanel() {
  if (!root) return;
  root.style.display = "none";
}

function setPositionNearSelection() {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  if (!rect) return;
  const top = Math.max(10, rect.top + window.scrollY + rect.height + 6);
  const left = Math.max(10, rect.left + window.scrollX);
  root.style.top = `${top}px`;
  root.style.left = `${left}px`;
}

function renderLoading(term) {
  const body = root.querySelector("#larousse-panel-body");
  body.textContent = term ? `Recherche de « ${sanitizeHtmlFragment(term)} »…` : "Recherche…";
  const src = root.querySelector(".larousse-panel__source");
  src.style.visibility = "hidden";
}

function renderNoResult(term, sourceUrl) {
  const body = root.querySelector("#larousse-panel-body");
  body.textContent = term ? `Aucune définition trouvée pour « ${sanitizeHtmlFragment(term)} »` : "Aucune définition trouvée";
  const src = root.querySelector(".larousse-panel__source");
  if (sourceUrl) {
    src.href = sourceUrl;
    src.style.visibility = "visible";
  } else {
    src.style.visibility = "hidden";
  }
}

function renderError(message) {
  const body = root.querySelector("#larousse-panel-body");
  body.textContent = message || "Réseau indisponible";
  const src = root.querySelector(".larousse-panel__source");
  src.style.visibility = "hidden";
}

function renderData(payload) {
  const body = root.querySelector("#larousse-panel-body");
  const { headword, pronunciation, senses, sourceUrl } = payload;
  let html = "";
  html += `<div class="larousse-panel__headword">${sanitizeHtmlFragment(headword)}</div>`;
  if (pronunciation) {
    html += `<div class="larousse-panel__pron">${sanitizeHtmlFragment(pronunciation)}</div>`;
  }
  if (Array.isArray(senses) && senses.length) {
    html += `<ol class="larousse-panel__senses">`;
    for (const s of senses.slice(0, 3)) {
      const label = s.label ? `<span class="larousse-panel__sense-label">${sanitizeHtmlFragment(s.label)}: </span>` : "";
      html += `<li>${label}${sanitizeHtmlFragment(s.text)}</li>`;
    }
    html += `</ol>`;
  }
  body.innerHTML = html;
  const src = root.querySelector(".larousse-panel__source");
  if (sourceUrl) {
    src.href = sourceUrl;
    src.textContent = "Voir sur Larousse";
    src.style.visibility = "visible";
  } else {
    src.style.visibility = "hidden";
  }
}

chrome.runtime.onMessage.addListener((msg) => {
  if (!msg || msg.type !== "larousse:result") return;
  showPanel();
  setPositionNearSelection();

  if (msg.status === "loading") {
    renderLoading(msg.term);
    return;
  }
  if (msg.status === "empty-selection") {
    renderNoResult("");
    return;
  }
  if (msg.status === "no-result") {
    renderNoResult(msg.term, msg.sourceUrl);
    return;
  }
  if (msg.status === "error") {
    renderError(msg.error);
    return;
  }
  if (msg.status === "ok" && msg.payload) {
    renderData(msg.payload);
  }
});


