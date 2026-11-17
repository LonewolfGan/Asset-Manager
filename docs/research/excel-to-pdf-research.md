# Recherche d'État de l'Art : Conversion Excel vers PDF (2026)

## 1. Contexte & Enjeux Techniques
La conversion de feuilles de calcul (Microsoft Excel `.xlsx`, `.xls`, OpenDocument `.ods`, `.csv`) en documents PDF est un besoin fréquent en milieu professionnel (rapports financiers, inventaires, plannings, factures).
Contrairement aux documents texte (Word) dont le flux est continu et reflowable, les tableurs présentent une structure en grille à deux dimensions (lignes et colonnes) avec :
- Des largeurs variables de colonnes et cellules fusionnées (*merged cells*).
- Des classeurs multi-feuilles (*multi-sheet workbooks*).
- Des formules, graphiques vectoriels et mises en forme conditionnelles.
- Des risques de troncature horizontale lors de l'impression sur format A4/Letter standard.

## 2. Benchmark des Moteurs de Conversion

| Moteur | Environnement | Rendu Visuel | Fusion de Cellules & Graphiques | Multi-feuilles / Filtrage | Performance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **LibreOffice Calc Headless (`soffice`)** | Serveur Linux (`ProcessPool`) | **100% Fidèle (Vectoriel)** |  Préservé (couleurs, bordures, polices) |  Sélection de feuille via isolation temporaire | ~800ms à 1.5s |
| **SheetJS (xlsx) + PDFKit** | Node.js / In-Browser | Basique (tableau texte brut) |  Partiel (perte de styles complexes) |  Natif | ~200ms |
| **Puppeteer / Chromium Headless** | Serveur (lourd) | Élevé via HTML intermédiaire |  Mise en page web complexe |  Via DOM | ~2.5s (très gourmand en mémoire) |

### Choix Architectural
- **Moteur Principal** : LibreOffice Calc headless avec filtre `calc_pdf_Export` sous `ProcessPool`.
  Pour respecter le choix de feuille (*sheet selection*), si l'utilisateur sélectionne une feuille spécifique, le handler extrait cette feuille dans un classeur temporaire via `xlsx` avant la conversion LibreOffice, garantissant un PDF centré sur la feuille demandée.
- **Moteur Fallback** : SheetJS + PDFKit en mode paysage A4 vectoriel si LibreOffice rencontre une erreur inattendue.

## 3. Matrice de Sécurité & Robustesse
- Rejet immédiat des fichiers vides ou corrompus (< 100 octets).
- Isolation totale dans `/tmp/everydaytools/<uuid>` avec éviction automatique.
- Headers HTTP RFC 5987 pour les noms de fichiers contenant des accents ou espaces.
- Support du mode JSON (`Accept: application/json`) pour intégration API et métadonnées (nombre de feuilles, noms des feuilles).
