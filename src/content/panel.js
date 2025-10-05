// Logique d'affichage/fermeture du panneau autonome (si utilisé directement)
// Note: le contentScript gère déjà injection et rendu; ce fichier est optionnel.

export function openPanel() {
  const root = document.getElementById("larousse-panel");
  if (root) root.style.display = "block";
}

export function closePanel() {
  const root = document.getElementById("larousse-panel");
  if (root) root.style.display = "none";
}


