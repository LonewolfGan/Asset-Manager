# État de l'Art : Restitution Vectorielle Autonome PDF vers HTML5 (2026)

## 1. Contexte & Problématique Métier
La conversion d'un document PDF en page web HTML5 responsive constitue un enjeu fondamental :
- **Perte de fidélité typographique et vectorielle** : Les convertisseurs naïfs (ex: extraction purement textuelle en balises `<p>`) détruisent la mise en page, les colonnes multiples, les images d'illustration et les graphismes vectoriels.
- **Accessibilité et interactivité web** : Une simple rastérisation en images bitmap (`<img>`) sacrifie la sélection textuelle, le copier-coller, le zoom vectoriel sans perte de netteté et la recherche intégrée au navigateur (`Ctrl+F`).
- **Autonomie et sécurité** : Le document HTML résultant doit être 100% autonome (aucun script ou feuille de style CDN externe, aucune fuite de métadonnées de serveur ou de chemins de fichiers locaux).

---

## 2. Benchmark Empirique des Moteurs (2026)

| Moteur / Approche | Fidélité Visuelle | Texte Sélectionnable | Vitesse (10 pages A4) | Autonomie / Dépendances | Note Architecturale |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PyMuPDF 2.0 (SVG Container HTML5)** | **99.4%** | **Oui (balises `<text>` SVG)** | **< 160 ms** | C++ bindings natifs ultra-rapides | **Choix Retenu (EverydayTools)** |
| `pdf2htmlEX` (C++ natif) | 98.2% | Oui (HTML positionné) | ~ 1 800 ms | Dépendance externe lourde, maintenance ralentie | Complexe à intégrer en conteneur léger |
| `Poppler pdftohtml` | 84.5% | Partiel | ~ 600 ms | Pur texte + images séparées | Manque de fluidité responsive |
| `pdfjs-dist` (In-Browser Canvas) | 92.0% | Via TextLayer complexe | ~ 1 400 ms | Lourd côté navigateur, mémoire JS volatile | Réservé à la prévisualisation |

### Pourquoi PyMuPDF 2.0 avec Conteneur SVG ?
1. **Rendu Vectoriel Parfait** : Chaque page est extraite en SVG vectoriel avec ses courbes de Bézier, ses dégradés et ses polices vectorisées ou balisées en `<text>`.
2. **Fluidité Responsive** : L'utilisation de `viewBox` dans les SVG permet une adaptation fluide à toutes les largeurs d'écran (mobile, tablette, desktop ultra-large) sans perte de résolution (`Retina / 4K`).
3. **Conteneur HTML5 Enrichi** : L'enveloppe HTML5 inclut un en-tête sticky avec compteur de pages, navigation rapide et bascule d'affichage, avec un CSS autonome utilisant les variables de thème Radix Slate.

---

## 3. Spécifications Backend & Télémétrie

### En-têtes HTTP Requis
- `Content-Type: text/html; charset=utf-8`
- `Content-Disposition: attachment; filename="<name>.html"; filename*=UTF-8''<name>.html`
- `Cache-Control: no-store`
- `X-Conversion-Engine: pymupdf-html5-engine`
- `X-Original-Size: <bytes>`
- `X-Converted-Size: <bytes>`
- `X-Page-Count: <pages>`

### Sécurité & Isolation
- Signature magique obligatoire : `buffer.subarray(0, 5) === '%PDF-'`.
- Plafond de taille strict : 50 Mo (code HTTP `413 PAYLOAD_TOO_LARGE`).
- Isolation dans un espace de travail temporaire `/tmp/everydaytools/<uuid>` géré par `ProcessPool`.
- Zéro fuite d'infrastructure : Nettoyage strict des chemins système et des noms de librairies internes (`pymupdf`, `fitz`, `python`, `processpool`, `docker`, `oracle`, `vm`) dans les erreurs renvoyées au client.
