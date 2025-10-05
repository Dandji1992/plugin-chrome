// Options simples: activer/désactiver l'historique local

/**
 * Initialise les options à l'ouverture.
 */
async function init() {
  const { historyEnabled = false } = await chrome.storage.sync.get(["historyEnabled"]);
  const checkbox = document.getElementById("opt-history");
  checkbox.checked = !!historyEnabled;

  checkbox.addEventListener("change", async () => {
    await chrome.storage.sync.set({ historyEnabled: checkbox.checked });
  });
}

init();


