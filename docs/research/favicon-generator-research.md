# Recherche d'Architecture & État de l'Art 2026 — Tool #62 `favicon-generator`

## 1. Contexte & Spécifications Métier
L'outil **`favicon-generator`** transforme n'importe quelle image source (PNG, JPEG, WebP, AVIF, SVG) en une suite complète et normalisée de favicons et icônes d'application web prête pour la production, conforme aux standards W3C, Apple iOS, Google Chrome PWA et Microsoft Edge.

### Exigences Architecturales
1. **Contrat Universel Moteur** : Conforme à `ToolEngineContract<File, FaviconGeneratorExecuteOptions, Blob>`.
2. **Exécution Dual-Layer Hybride** :
   - *Couche Primaire (Serveur Dédié)* : Endpoint Express 5 `POST /api/tools/favicon-generate` propulsé par Sharp (libvips 0.34) avec génération multi-tailles, empaquetage ZIP streaming via `fflate` et conteneur binaire `favicon.ico` multi-résolutions.
   - *Couche de Résilience (In-Browser Offline)* : Moteur Canvas 2D client (`renderCompositedCanvas`) combiné à `JSZip` et au packager binaire ICO (`buildClientIco`) pour une autonomie totale sans dépendance serveur.
3. **Plafonds & Formats Supportés** :
   - Poids maximal d'entrée : 25 Mo (`MAX_FAVICON_IMAGE_BYTES`).
   - Types MIME acceptés : `image/png`, `image/jpeg`, `image/webp`, `image/svg+xml`, `image/avif` (`ACCEPTED_FAVICON_MIMES`).
4. **Assainissement & Sécurité** :
   - Zéro fuite d'infrastructure Sharp, libvips, C++, chemins de fichiers système ou mémoire interne.
   - Révocation systématique de tous les Object URLs (`URL.revokeObjectURL`).

---

## 2. Spécifications Standards & Matrice des Résolutions (2026)

| Fichier / Asset | Résolution | Format & Compression | Cible Système & Usage |
| :--- | :--- | :--- | :--- |
| `favicon.ico` | 16x16, 32x32, 48x48 | ICO conteneur binaire multi-image PNG | Navigateurs desktop (onglets, favoris), rétrocompatibilité |
| `favicon-16x16.png` | 16x16 | PNG 32-bit RGBA | Onglets de navigateur légers, barres d'outils |
| `favicon-32x32.png` | 32x32 | PNG 32-bit RGBA | Écrans Retina / HiDPI desktop, gestionnaires de signets |
| `favicon-48x48.png` | 48x48 | PNG 32-bit RGBA | Résultats de recherche Google Search, raccourcis Windows |
| `apple-touch-icon.png` | 180x180 | PNG 32-bit RGBA | iOS Safari (écran d'accueil iPhone / iPad, signets Apple) |
| `android-chrome-192x192.png` | 192x192 | PNG 32-bit RGBA | Android Chrome, PWA Home Screen, invite d'installation |
| `android-chrome-512x512.png` | 512x512 | PNG 32-bit RGBA | Splash screen PWA Android, Google Play Store Web App |
| `site.webmanifest` | N/A | JSON UTF-8 | Manifeste PWA W3C standardisé |
| `favicon-snippet.html` | N/A | HTML UTF-8 | Balises `<link>` pour injection directe dans le `<head>` |

---

## 3. Géométrie Vectorielle, Formes & Padding

### 3.1 Rendu des Formes & Rayons de Courbure
- **Square** : Bords vifs orthogonaux (`radius = 0`).
- **Rounded** : Rayon proportionnel doux $R = \text{size} \times 0.18$.
- **Squircle** : Superellipse de Lamé d'ordre $n=4$ ou coin continu lissé Apple iOS :
  $$\left|\frac{2x - w}{w}\right|^4 + \left|\frac{2y - h}{h}\right|^4 \le 1$$
- **Circle** : Disque parfait $R = \frac{\text{size}}{2}$.

### 3.2 Gestion du Padding & Fond
- Le padding $P \in [0\%, 40\%]$ est calculé sur la dimension intérieure de chaque cible :
  $$\text{contentSize} = \text{targetSize} \times (1 - 2P)$$
- Le fond est soit transparent (`alpha = 0`), soit teinté par une couleur hexadécimale arbitraire `#ffffff`, `#000000`, etc., appliqué avant le clipping de la forme géométrique.

---

## 4. Protocole d'Exécution & Fallback

```mermaid
flowchart TD
    FileIn["Fichier Source (File: PNG/SVG/JPG/WebP/AVIF)"] --> Validation["Validation (Taille <= 25Mo, MIME whitelist)"]
    Validation --> Options["Options (padding, bgColor, shape)"]
    Options --> TryServer{"Appel Serveur POST /api/tools/favicon-generate"}
    TryServer -->|Succès 200 OK| ServerZip["ZIP Package (Sharp + png2ico + fflate)"]
    TryServer -->|Erreur 5xx / Réseau| FallbackClient["Fallback In-Browser (Canvas 2D + JSZip + buildClientIco)"]
    FallbackClient --> ClientZip["ZIP Package Client"]
    ServerZip --> OutBlob["Blob (application/zip)"]
    ClientZip --> OutBlob
    OutBlob --> UI["useToolWorkflow (Téléchargement & Scène Awwwards)"]
```
