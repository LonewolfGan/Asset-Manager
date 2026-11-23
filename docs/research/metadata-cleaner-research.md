# État de l'Art 2026 : Nettoyage de Métadonnées (Metadata Cleaner)

## 1. Contexte & Enjeux de Sécurité et Vie Privée

Les fichiers multimédias et documents bureautiques stockent fréquemment des métadonnées invisibles à l'affichage direct mais porteuses de risques critiques d'atteinte à la vie privée :
- **Géolocalisation précise (GPS)** : Latitude, longitude, altitude et horodatage GPS (tags EXIF `GPSLatitude`, `GPSLongitude`, etc.) révélant le domicile, lieu de travail ou déplacements.
- **Identifiants matériels & réglages** : Modèle d'appareil, numéro de série du capteur (`BodySerialNumber`, `LensSerialNumber`), constructeur, version du firmware.
- **Empreintes logicielles & d'auteur** : Noms d'utilisateurs système, logiciels d'édition (Photoshop, GIMP, Preview), profils d'impression et d'exportation.
- **Documents PDF & Flux XMP** : Titre, Auteur, Sujet, Créateur, Producteur, et surtout les flux XML XMP imbriqués dans le catalogue PDF (`/Root /Metadata`) qui conservent l'historique des modifications, les UUIDs de documents (`xmpMM:DocumentID`, `xmpMM:InstanceID`), et les polices utilisées.

Nettoyer ces métadonnées de manière exhaustive et fiable requiert une stratégie qui préserve la qualité du contenu visuel ou textuel sans laisser de résidus cachés.

---

## 2. Formats & Standards de Métadonnées

| Format | Structures de Métadonnées | Risques Principaux | Stratégie de Nettoyage Recommandée |
| :--- | :--- | :--- | :--- |
| **JPEG** | Segment APP1 (EXIF, XMP), APP2 (ICC), APP13 (IPTC / Photoshop IRBs) | GPS, numéro de série d'appareil, date originale, vignettes EXIF | 1. Si orientation == 1 : suppression sans ré-encodage via `piexif.remove()` (0% de perte visuelle).<br>2. Si rotation nécessaire : normalisation Sharp avec sRGB et mozjpeg. |
| **PNG** | Chunks textuels (`tEXt`, `zTXt`, `iTXt`), `eXIf`, `cHRM`, `gAMA` | Auteur, horodatage logiciel, commentaires cachés | Ré-encodage avec Sharp (exclusion des chunks métadonnées, profil sRGB). |
| **WebP** | Chunks RIFF `EXIF`, `XMP `, `ICCP` | GPS, date, historique logiciel | Ré-encodage propre sans chunks accessoires. |
| **TIFF** | Répertoires IFD0, IFD1, balises EXIF, balises GPS | Coordonnées GPS, appareil, logiciels d'analyse | Normalisation IFD, strip tags. |
| **PDF** | Dictionnaire Info (`/Info`), Catalogue `/Metadata` (flux XMP), annotations, flux de page | Noms d'auteurs, chemins d'accès fichiers d'origine, dates de modification | Réécriture du dictionnaire Info + purge du flux `/Metadata` dans le catalogue + linéarisation via `qpdf`. |

---

## 3. Architecture Hybride & Couche de Résilience

Pour garantir une expérience utilisateur instantanée et une résilience totale, l'outil #64 s'appuie sur une double couche :

```mermaid
flowchart TD
    FileIn["Fichier Source (JPEG, PNG, WebP, TIFF, PDF)"] --> Validation{"Validation (50MB, MIME)"}
    Validation -->|Invalide| Err["Erreur Assainie (Zéro Leak)"]
    Validation -->|Valide| Inspect["Inspection Live (inspectFileMetadata)"]
    Inspect --> Engine["MetadataCleanerEngine"]
    
    Engine --> Primary{"Serveur Dédié Disponible ?"}
    
    Primary -->|Oui : POST /metadata/clean| ServerCleaning["Traitement Serveur Haute Performance"]
    ServerCleaning --> ServerJPEG["JPEG: piexif.remove() Lossless ou Sharp sRGB"]
    ServerCleaning --> ServerPNG["PNG/WebP/TIFF: Sharp Strip Metadata"]
    ServerCleaning --> ServerPDF["PDF: pdf-lib Info+XMP Purge + QPDF Linearize"]
    
    Primary -->|Non / Hors-ligne / Erreur Réseau| ClientFallback["Résilience In-Browser"]
    ClientFallback --> ClientImage["Image: Rasterisation Canvas 2D pure (JPEG/PNG/WebP)"]
    ClientFallback --> ClientPDF["PDF: pdf-lib in-browser Page Copy + Info Blanking"]
    
    ServerJPEG --> ResultBlob["Blob Anonymisé"]
    ServerPNG --> ResultBlob
    ServerPDF --> ResultBlob
    ClientImage --> ResultBlob
    ClientPDF --> ResultBlob
```

### 3.1 Avantages du Traitement Serveur Primaire
1. **Zéro perte sur JPEG** : `piexif.remove()` retire les segments APP1 sans décompresser les blocs DCT (Discrete Cosine Transform), évitant tout artefact de génération ou de ré-échantillonnage de couleur.
2. **Nettoyage XMP PDF approfondi** : Suppression du flux de métadonnées `/Metadata` du catalogue PDF (`pdfDoc.catalog.delete(PDFName.of("Metadata"))`) en complément du dictionnaire Info standard, puis linéarisation QPDF (`qpdf --linearize`) pour optimiser la structure binaire.

### 3.2 Avantages de la Résilience In-Browser
1. **Fonctionnement hors-ligne garanti** : En cas de coupure réseau ou indisponibilité momentanée du serveur, le client bascule automatiquement sur Canvas 2D pour les images et `pdf-lib` pour les PDF.
2. **Confidentialité absolue en local** : Permet aux utilisateurs en mode strict ou hors-ligne de purger leurs documents sans aucun transit réseau.

---

## 4. Assainissement des Erreurs & Sécurité

Pour respecter les Hard-Gates d'EverydayTools :
- **Zéro fuite d'infrastructure** : Interdiction absolue de laisser fuiter des noms de bibliothèques (`Sharp`, `piexifjs`, `pdf-lib`, `qpdf`, `libvips`, `C++`) ou des chemins d'accès filesystem (`/tmp/everydaytools/`, `/home/...`).
- **Messages bilingues normalisés** :
  - *FR* : "Fichier non supporté", "Fichier trop volumineux (maximum 50 Mo)", "Échec du nettoyage des métadonnées".
  - *EN* : "Unsupported file type", "File too large (maximum 50 MB)", "Failed to clean metadata".
