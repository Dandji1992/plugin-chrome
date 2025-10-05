// Nettoyage/sécurisation simple pour fragments texte/HTML minimal

/**
 * Supprime caractères de contrôle et échappe les chevrons.
 * Conçu pour de courts extraits de définition.
 */
export function sanitizeHtmlFragment(input) {
  const safe = String(input)
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\s+/g, " ")
    .trim();
  return safe;
}


