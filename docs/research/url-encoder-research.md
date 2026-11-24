# État de l'Art 2026 : Encodage, Décodage et Analyse d'URL In-Browser

## 1. Contexte & Spécifications Standards
L'encodage et le décodage d'URI reposent sur deux standards fondamentaux :
- **RFC 3986 (Uniform Resource Identifier: Generic Syntax)** : Définit les caractères non réservés (`A-Z`, `a-z`, `0-9`, `-`, `_`, `.`, `~`) et les caractères réservés nécessitant un échappement pourcentuel (`%XX`) selon leur contexte syntaxique.
- **WHATWG URL Standard & application/x-www-form-urlencoded** : Standard de soumission des formulaires web où les espaces sont encodés en `+` plutôt qu'en `%20`.

## 2. Modes d'Encodage & Différenciation Fonctionnelle
Trois modes d'encodage distincts sont pris en charge :
1. **Composant (`component`)** : Repose sur `encodeURIComponent()`. Échappe tous les délimiteurs d'URI (`:`, `/`, `?`, `#`, `&`, `=`). Indispensable pour sécuriser les valeurs injectées dans les query parameters ou segments de chemin.
2. **URL Complète (`full`)** : Repose sur `encodeURI()`. Préserve les délimiteurs structurels d'une URL tout en échappant les espaces et caractères Unicode non-ASCII.
3. **Formulaire (`form`)** : Basé sur le format `application/x-www-form-urlencoded`. Échappe les composants en substituant `%20` par `+`, conformément aux conventions de requêtes HTTP `POST` et formulaires classiques.

## 3. Robustesse, Erreurs & Sécurité
- **Gestion des Erreurs d'Échappement** : Les fonctions `decodeURI()` et `decodeURIComponent()` lèvent une exception native `URIError: URI malformed` en présence de séquences invalides (ex. `%ZZ`, séquence UTF-8 tronquée ou paires de substitution isolées / Lone Surrogates). Ces erreurs sont interceptées et assainies bilinguement (`cleanErrorMessage`) sans exposer de traces système.
- **Conversion Multiligne / Batch** : Traitement ligne par ligne résilient (`encodeUrlLines`, `decodeUrlLines`), préservant les lignes vides et continuant le traitement des lignes valides lors d'un décodage partiel.
- **Inspection Structurelle & Query Parameters** : Utilisation de l'API standard `URL` et `URLSearchParams` avec préfixe automatique `https://` pour l'analyse des URLs sans schéma explicite, et suppression chirurgicale de paramètres (`removeQueryParam`).

## 4. Plafonds Mémoire V8 & Stabilité Navigateur
- **Plafond Fichier (50 Mo)** : `MAX_URL_FILE_BYTES = 50 * 1024 * 1024`. Permet l'import de gros fichiers de logs, listes de sitemaps ou exports d'URLs sans saturation de la mémoire vive.
- **Plafond Texte (50M caractères)** : `MAX_URL_TEXT_CHARS = 50 * 1024 * 1024`. Empêche le gel du thread principal lors de collages massifs.

## 5. Architecture & Confidentialité
- **100% In-Browser** : Aucun octet n'est transmis sur le réseau.
- **Contrat Universel** : Implémentation stricte de `ToolEngineContract<UrlEngineInput, UrlExecuteOptions, UrlResultData>`.
- **Contrôle d'Exécution** : Support de `AbortSignal` et notification fine de progression `onProgress`.
