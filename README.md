## Extension Chrome MV3 — Définition Larousse au clic droit

Référence dictionnaire: [`https://www.larousse.fr/dictionnaires/francais-monolingue`](https://www.larousse.fr/dictionnaires/francais-monolingue)

### Objectif
- **But**: Afficher rapidement la définition Larousse d’un mot sélectionné sur une page web via clic droit.
- **Contexte**: Manifest V3, exécution légère, respect de la vie privée, UX simple et non intrusive.

### Cahier des charges
- **Fonctionnalités principales**
  - **Clic droit → « Définition Larousse »**: sur un texte sélectionné, récupérer et afficher la définition.
  - **Affichage in‑page**: panneau/tooltip flottant près de la sélection; fermable via bouton ou `Esc`.
  - **Historique local (optionnel)**: conserver les dernières recherches (limité, ex. 20).
  - **Langue**: Français par défaut.

- **Contraintes techniques (MV3)**
  - **Service worker**: gère le menu contextuel et les requêtes réseau (contourner CORS si nécessaire).
  - **Content script**: insertion du panneau UI, réception et rendu des définitions.
  - **Permissions**: `contextMenus`, `scripting`, `activeTab`, `storage`, `host_permissions` pour `https://www.larousse.fr/*`.
  - **Performances**: UI légère (<30KB), requêtes limitées, parsing HTML minimal.
  - **Résilience**: états « aucune définition », « plusieurs sens », « erreur réseau ».

- **Exigences UX**
  - **Discrétion**: panneau compact, thème clair/sombre auto (prefers-color-scheme).
  - **Accessibilité**: focus trap, navigation clavier, contrastes AA.
  - **Fermeture**: clic dehors, bouton dédié, touche `Esc`.

- **Sécurité & conformité**
  - **Permissions minimales**: uniquement ce qui est nécessaire.
  - **Pas de collecte**: aucune donnée envoyée à des tiers.
  - **Respect source**: citation « Larousse » dans le panneau avec lien source.

### Architecture et structure
```
plugin-crom/
  manifest.json
  src/
    background/
      serviceWorker.js            # Service worker MV3 (menu + fetch + orchestration)
    content/
      contentScript.js            # Injection et gestion du panneau
      panel.html                  # Conteneur UI du panneau
      panel.css                   # Styles du panneau (thème clair/sombre)
      panel.js                    # Logique d’affichage/fermeture
    lib/
      fetchDefinition.js          # Récupération + parsing HTML Larousse
      sanitize.js                 # Nettoyage/sécurisation HTML extrait
      messaging.js                # Abstractions postMessage/Runtime
    options/
      options.html                # (optionnel) préférences (ex. historique on/off)
      options.js
    popup/
      popup.html                  # (optionnel) consultation rapide de l’historique
      popup.js
  assets/
    icons/
      icon16.png
      icon48.png
      icon128.png
  README.md
  LICENSE (optionnel)
```

### Composants et rôles
- **`manifest.json`**: Déclare MV3, permissions, scripts, ressources.
- **`serviceWorker.js`**:
  - Crée l’entrée `contextMenus` à l’installation.
  - Écoute `onClicked` → récupère `selectionText` → normalise → appelle `fetchDefinition`.
  - Envoie la définition au `contentScript` via messaging.
- **`contentScript.js`**:
  - Injecte/affiche `panel.html` avec contenu renvoyé.
  - Gère focus/fermeture, position près de la sélection.
- **`fetchDefinition.js`**:
  - Fait `fetch` sur Larousse (via service worker), parse l’HTML, extrait définitions/synonymes clés.
  - Retourne un modèle normalisé: `{ headword, pronunciation?, senses: [{label?, text}], sourceUrl }`.

### Permissions (proposées)
- **`permissions`**: `contextMenus`, `activeTab`, `scripting`, `storage`.
- **`host_permissions`**: `https://www.larousse.fr/*`.

### Flux principal
1. Utilisateur sélectionne un mot → clic droit → « Définition Larousse ».
2. Service worker reçoit l’événement, lit `selectionText`, déclenche la recherche.
3. `fetchDefinition` charge la page pertinente Larousse, parse l’HTML, normalise les données.
4. Envoi via messaging au `contentScript`.
5. `contentScript` affiche le panneau avec la définition + lien « Voir sur Larousse ».

### Gestion des cas particuliers
- **Pas de sélection**: informer l’utilisateur (« Sélectionnez un mot. »).
- **Pas de résultat**: message « Aucune définition trouvée » + lien de recherche Larousse.
- **Multiples sens**: afficher les 2–3 premiers, bouton « Afficher plus » (si nécessaire).
- **Erreurs réseau**: message « Réseau indisponible » avec option réessayer.

### Stratégie de récupération/parse
- **Point d’entrée**: page mot Larousse. Exemple: `https://www.larousse.fr/dictionnaires/francais/<mot>`.
- **CORS**: effectuer `fetch` côté service worker avec `host_permissions`.
- **Parsing**: via DOMParser ou sélection `querySelector` sur blocs définition; supprimer scripts/styles; sanitization.
- **Citation**: afficher « Source: Larousse » avec lien cliquable vers l’article.

### Performances
- **Mise en cache courte**: cache en mémoire (service worker) 2–5 minutes par mot.
- **Déduplication**: normaliser (minuscules, accents) pour éviter doublons.
- **Poids UI**: CSS/JS minimaux, pas de framework.

### Qualité & tests
- **Tests manuels**: cas simples, mots composés, accents, pluriels.
- **Pages variées**: sites avec CSP stricte, pages longues.
- **Accessibilité**: navigation clavier, rôle ARIA pour le panneau.

### Plan de livraison
- **Dev**: JS natif, sans bundler pour simplicité.
- **Packaging**: `chrome://extensions` → Mode développeur → Charger l’extension non empaquetée.
- **Store (ultérieur)**: ajouter descriptions, captures, politique de confidentialité.

### Roadmap (optionnelle)
- **Traductions UI** via `/_locales`.
- **Raccourci clavier** pour ouvrir/fermer le panneau.
- **Mode « épingler »** le panneau.

### Références
- Larousse (Dictionnaire de français): [`https://www.larousse.fr/dictionnaires/francais-monolingue`](https://www.larousse.fr/dictionnaires/francais-monolingue)


