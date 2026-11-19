# Recherche d'État de l'Art : Conversion HTML vers PDF (2026)

## 1. Contexte & Problématique
La conversion de documents et extraits HTML vers un format PDF imprimable et partageable est un cas d'usage fondamental (factures, rapports web, articles, tickets, dashboards).
Les approches naïves (ex: wkhtmltopdf obsolète avec moteur WebKit 2012, impression navigateur basique sans graphismes) souffrent de limitations critiques :
- Perte des couleurs et images d'arrière-plan (désactivées par défaut dans le profil d'impression navigateur standard).
- Absence de règles `@page` dynamiques (coupures brutales au milieu de blocs ou de tableaux).
- Dégradation du rendu Flexbox et CSS Grid moderne.
- Vulnérabilités d'exécution de scripts ou SSRF sur des moteurs non sandboxés.

## 2. Benchmark Comparatif des Moteurs (2026)

| Moteur | Fidélité CSS (Grid/Flex) | Print Backgrounds | Vitesse | Gestion @page & Marges | Isolation / Sécurité | Résilience Fallback |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Gotenberg 8 (Chromium)** | **100% (Chrome 128+)** | **Excellente (`printBackground: true`)** | Rapide (< 350ms) | Complète (CSS Paged Media) | Sandbox Docker isolée | Nécessite un fallback |
| **PDFKit (Node.js)** | Partielle (HTML simple) | Émulation basique | Ultra-rapide (< 50ms) | Fixe | 100% in-process | Idéal en Fallback chaud |
| **wkhtmltopdf (Déprécié)** | Faible (WebKit obsolète) | Mauvaise | Lente | Partielle | Failles connues | Non recommandé |
| **WeasyPrint (Python)** | Bonne (CSS Paged Media) | Moyenne | Moyenne | Complète | Process externe | Dépendances cairo lourdes |

## 3. Architecture Retenue pour EverydayTools
1. **Moteur Primaire : Gotenberg Chromium 8**
   - Rendu Chromium moderne avec support complet de Flexbox, CSS Grid, polices web Google Fonts, SVG et balises HTML5.
   - Forçage de l'impression des fonds via CSS `@media print { * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } }`.
   - Paramétrage dynamique de `@page { size: ${paperSize} ${orientation}; margin: ${marginCss}; }`.
2. **Moteur Secondaire : PDFKit (`htmlToPdfBuffer`)**
   - Fallback automatique et sans latence si Gotenberg est éteint ou renvoie une erreur.
3. **Sécurité & Assainissement**
   - Plafond strict de charge utile à **2 Mo** (2 000 000 octets).
   - Filtrage des balises `<script>` pour empêcher l'exécution de code arbitraire.
   - En-têtes conformes RFC 5987 / RFC 6266 pour les noms de fichiers contenant des caractères non-ASCII.

## 4. Matrice des Options de Mise en Page

| Option | Valeurs Possibles | Défaut | Impact Rendu |
| :--- | :--- | :---: | :--- |
| **Format Papier** | `A4` (210×297mm), `Letter` (8.5×11in) | `A4` | Définit la taille physique de la page |
| **Orientation** | `portrait`, `landscape` | `portrait` | Disposition verticale ou horizontale |
| **Marges** | `compact` (10mm), `normal` (20mm), `wide` (30mm), `none` (0mm) | `normal` | Espacement extérieur de page (support full-bleed) |
| **Arrière-plans** | `true`, `false` | `true` | Imprime les couleurs et reflets CSS (`printBackground`) |
