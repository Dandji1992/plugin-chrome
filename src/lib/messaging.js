// Abstractions de messaging vers l'onglet actif

/**
 * Envoie un message vers un onglet spécifique (content script).
 */
export async function sendToActiveTab(tabId, message) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, message, resolve);
  });
}


