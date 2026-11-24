# Recherche d'Architecture — Tool #72 : Unit Converter (2026)

## 1. Contexte & Standards Métrologiques (BIPM / NIST)
Le convertisseur d'unités EverydayTools repose sur les définitions exactes du Système International d'Unités (SI, 9e édition BIPM, mise à jour 2019) et les facteurs de conversion conventionnels du NIST Special Publication 811 :
- **Conversion linéaire directe** : $V_{target} = V_{source} \times \frac{K_{source}}{K_{target}}$ pour les grandeurs conservatives (longueur, masse, surface, volume, pression, temps, énergie, puissance, données informatiques, angles, fréquence).
- **Conversion affine** : $V_{target} = f_{affine}(V_{source})$ pour les échelles à décalage d'origine (température Celsius, Fahrenheit, Kelvin, Rankine). Ex : $T_K = T_{°C} + 273.15$, $T_{°F} = T_{°C} \times \frac{9}{5} + 32$.
- **Consommation de carburant** : Inversion proportionnelle ($L/100km \leftrightarrow MPG$) $V_{MPG} = \frac{235.214583}{V_{L/100km}}$.

## 2. Précision Numérique & Résolution d'Ambigüité Locale
1. **Désambiguïsation des séparateurs de décimales et de milliers** :
   - Français / Européen : virgule décimale (`12,5`), espace insécable ou normal pour les milliers (`1 000` ou `1\u00A0000`).
   - Anglo-saxon : point décimal (`12.5`), virgule pour les milliers (`1,000`).
   - L'algorithme détecte les patterns de milliers (`1,000` -> `1000`) et normalise les virgules isolées en points décimaux sans tronquer les grands nombres.
2. **Gestion des ordres de grandeur extrêmes** :
   - Notation scientifique automatique (`toExponential(5)`) en dessous de $10^{-6}$ et au-delà de $10^6$ (ex: années-lumière en millimètres, nanomètres en kilomètres).
   - Arrondi optique sans traînée de zéros à 6 décimales significatives pour les valeurs intermédiaires.

## 3. Architecture Moteur In-Browser & Contrat Universel
- **Zero-Latency In-Browser Engine** : Calculs mathématiques 100% locaux sans appel réseau API, garantissant une confidentialité totale et une réactivité instantanée à la frappe (< 1 ms).
- **Contrat Universel `ToolEngineContract`** :
  - `UnitConverterEngineInput` : `{ value, sourceUnitId, targetUnitId, categoryId?, locale? }`
  - `UnitConverterExecuteOptions` : `{ isFr?, signal?, onProgress? }`
  - `UnitConverterResultData` : `{ convertedValue, numericValue, formulaExplanation, sourceDef, targetDef, directRate }`
- **Validation Robuste & Anti-Crash** : Détection des entrées non numériques (`—`), validation des unités existantes dans `units.config.ts`, et messages d'erreur nettoyés via `cleanErrorMessage`.
