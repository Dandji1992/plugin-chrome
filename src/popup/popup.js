// Popup: consultation rapide de l'historique (optionnel)

/**
 * Charge et affiche jusqu'à 20 entrées d'historique.
 */
async function loadHistory() {
  const { historyEnabled = false, history = [] } = await chrome.storage.local.get([
    "historyEnabled",
    "history",
  ]);
  const container = document.getElementById("history");
  container.innerHTML = "";
  if (!historyEnabled) {
    container.innerHTML = `<li>L'historique est désactivé.</li>`;
    return;
  }
  for (const item of history.slice(0, 20)) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = item.sourceUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = item.headword || item.term;
    li.appendChild(a);
    container.appendChild(li);
  }
}

loadHistory();


