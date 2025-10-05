// Récupération + parsing HTML Larousse, normalisation du modèle
import { sanitizeHtmlFragment } from "./sanitize.js";

const BASE_URL = "https://www.larousse.fr/dictionnaires/francais/";

/**
 * Récupère et parse la définition Larousse pour un terme donné.
 * Retourne un objet normalisé: { headword, pronunciation?, senses: [{label?, text}], sourceUrl }
 */
export async function fetchDefinition(term) {
  const url = BASE_URL + encodeURIComponent(term);
  const response = await fetch(url, { credentials: "omit" });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const html = await response.text();

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  // Tentative de repérage des blocs définition typiques sur Larousse
  // Sélecteurs prudents pour éviter la casse si structure change
  const headword = doc.querySelector("h2.AdresseDefinition")?.textContent?.trim()
    || doc.querySelector(".AdresseDefinition")?.textContent?.trim()
    || term;

  const pronunciation = doc.querySelector(".Phonetique, .Prononciation")?.textContent?.trim() || undefined;

  const definitionNodes = doc.querySelectorAll(
    ".Definitions .DivisionDefinition, .Definitions .ListeDefinition > li, .Definitions .Definition, .BlocDefinition, .EncartDefinition li"
  );

  const senses = [];
  for (const node of definitionNodes) {
    const label = node.querySelector(".CategorieGrammaticale, .Categorie, .Catgram")?.textContent?.trim() || undefined;
    // Retire scripts/styles et nettoie
    node.querySelectorAll("script, style").forEach((n) => n.remove());
    const textContent = node.textContent?.replace(/\s+/g, " ").trim() || "";
    if (textContent) {
      senses.push({ label, text: sanitizeHtmlFragment(textContent) });
    }
    if (senses.length >= 5) break; // limite pour performance
  }

  return {
    headword,
    pronunciation,
    senses,
    sourceUrl: url,
  };
}


