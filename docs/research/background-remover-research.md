# Recherche d'État de l'Art — Suppression d'Arrière-Plan par IA (2026)

## 1. Contexte & Enjeux
La suppression d'arrière-plan haute fidélité (AI Background Removal) repose sur la segmentation sémantique d'objets saillants (Salient Object Detection - SOD / Dichotomous Image Segmentation - DIS) combinée à un affinage alpha (alpha matting) pour capturer les détails sub-pixel (mèches de cheveux, fourrure, tissus translucides, reflets).

En 2026, l'architecture d'EverydayTools requiert une résilience hybride sans faille :
1. **Couche Primaire Serveur (Oracle Cloud VM)** : Daemon persistant en mémoire HTTP (port 5005) exécutant `rembg` 2.0+ sous Python 3.12 avec moteur ONNX Runtime (CPU multi-thread ou GPU).
2. **Couche de Résilience In-Browser (Client WASM)** : Bibliothèque `@imgly/background-removal` (1.7+) exécutée dans un WebWorker avec SIMD/WASM, éliminant tout blocage de l'interface en cas de coupure réseau ou indisponibilité du serveur.
3. **Contrat Universel Découplé** : Moteur `BackgroundRemoverEngine` conforme à `ToolEngineContract<File, BackgroundRemoverExecuteOptions, Blob>`, gérant l'arbitrage automatique, le cycle d'annulation `AbortSignal` et la progression granulaire.

---

## 2. Modèles Neuronaux & Benchmarks (2026)

| Modèle | Résolution Native | Poids (Mo) | Précision Bords (F-measure) | Vitesse Inférence (CPU) | Rôle dans EverydayTools |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **IS-Net (isnet-general-use)** | 1024×1024 | ~175 Mo | **96.8%** (DIS benchmark) | ~1.2s | **Modèle Serveur Primaire** |
| **U2-Net (u2net)** | 320×320 | ~170 Mo | 93.4% | ~0.9s | Fallback Serveur CLI |
| **U2-Netp (u2netp - mobile)** | 320×320 | ~4.7 Mo | 88.1% | ~0.3s | Détection rapide / basse mémoire |
| **@imgly/background-removal (WASM)** | 1024 / dynamic | Chunks ~40 Mo | 95.2% | ~2.5s (WASM SIMD) | **Résilience In-Browser** |

### Alpha Matting Post-Processing
Pour les bordures complexes (cheveux, pelages), le post-traitement génère un trimap morphologique (érosion + dilatation de 10px) puis calcule la translucidité alpha via fermeture bayésienne :
- `alpha_matting=True`
- `alpha_matting_foreground_threshold=240`
- `alpha_matting_background_threshold=20`
- `alpha_matting_erode_size=10`

---

## 3. Matrice de Contraintes & Sécurité
1. **Plafond de taille strict** : 20 Mo (`MAX_BACKGROUND_IMAGE_BYTES = 20 * 1024 * 1024`).
2. **MIMEs acceptés** : `image/jpeg`, `image/png`, `image/webp`.
3. **Assainissement strict des erreurs (Zero Leaks)** :
   - Neutralisation des traces d'infrastructure : `rembg`, `onnxruntime`, `u2net`, `isnet`, `python`, `Traceback`, chemins système `/tmp/`, `/home/`.
   - Messages d'erreur clairs et humains traduits en français et anglais.
4. **Compositing & Modes de fond** :
   - Transparent (`<base>_nobg.png`).
   - Fond uni ou dégradé CSS (`<base>_colored.png`).
   - Image de décor personnalisée (`<base>_custom_bg.png`).
