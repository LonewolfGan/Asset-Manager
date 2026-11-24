# Password Generator Architecture & Cryptographic Research (2026)

## 1. Executive Summary

Le générateur de mot de passe d'EverydayTools fournit une génération 100% in-browser et cryptographiquement sécurisée pour les clés, passphrases et mots de passe aléatoires.
Ce document formalise les standards cryptographiques, les métriques d'entropie d'information (NIST SP 800-63B), la suppression des biais statistiques via l'échantillonnage par rejet (*rejection sampling*), ainsi que la décomposition architecturale modulaire conforme aux règles strictes du cockpit EverydayTools (< 300 LOC par module logique, < 200 LOC par moteur, < 250 LOC par hook d'état, et < 100 LOC par page).

---

## 2. Standards Cryptographiques & Source d'Aléas (CSPRNG)

### 2.1 Web Cryptography API (`crypto.getRandomValues`)
- **Norme** : W3C Web Cryptography API.
- **Principe** : Utilisation exclusive de `crypto.getRandomValues(new Uint32Array(n))`. L'utilisation de `Math.random()` est formellement bannie en raison de sa prévisibilité (générateurs xorshift128+ non cryptographiques sensibles aux attaques de reconstruction d'état).
- **Entropie Système** : Alimenté par le CSPRNG du système hôte (`/dev/urandom` sur Linux/macOS, `CryptGenRandom` / `BCryptGenRandom` sur Windows).

### 2.2 Rejection Sampling (Élimination du Biais de Modulo)
Lorsqu'un nombre aléatoire uint32 $X \in [0, 2^{32}-1]$ est réduit par modulo $N$ ($X \pmod N$), un biais statistique (*modulo bias*) apparaît dès que $2^{32}$ n'est pas un multiple exact de $N$.
Certains caractères ou mots du dictionnaire auraient alors une probabilité légèrement supérieure d'être choisis :
$$\Delta P = \frac{1}{2^{32}}$$
Pour éliminer rigoureusement ce biais, nous appliquons la méthode d'échantillonnage par rejet :
$$M = \lfloor 2^{32} / N \rfloor \times N$$
Tout entier $X \ge M$ est rejeté et redemandé au CSPRNG. Comme $N \le 256$ (pour les alphabets) ou $N \approx 250$ (pour les dictionnaires Diceware), le taux de rejet est inférieur à $10^{-7}$, garantissant une uniformité probabiliste parfaite sans surcoût CPU mesurable.

---

## 3. Évaluation de la Force & Modèles d'Entropie

### 3.1 Calcul d'Entropie Shannon (Bits)
Pour un mot de passe de longueur $L$ tiré uniformément sur un alphabet de taille $R$ :
$$H = L \times \log_2(R)$$
- Minuscules seules ($a-z$) : $R = 26 \implies 4.70$ bits/char.
- Minuscules + Majuscules ($a-zA-Z$) : $R = 52 \implies 5.70$ bits/char.
- Alphanumérique ($a-zA-Z0-9$) : $R = 62 \implies 5.95$ bits/char.
- Complet avec symboles standard : $R = 94 \implies 6.55$ bits/char.
- Sans caractères ambigus (`0O1lI|` etc.) : $R = 86 \implies 6.43$ bits/char.

Pour les passphrases Diceware avec dictionnaire de $W$ mots et longueur de $K$ mots :
$$H_{\text{passphrase}} = K \times \log_2(W) + H_{\text{number}}$$

### 3.2 Paliers de Sécurité (NIST SP 800-63B Guidelines)
- **Faible (< 40 bits)** : Vulnérable aux attaques en ligne automatisées ou tables de hachage triviales.
- **Moyen (40 - 64 bits)** : Résistant aux attaques en ligne avec limitation de débit, mais cassable hors-ligne avec GPU modéré.
- **Fort (65 - 89 bits)** : Standard d'or pour les comptes personnels courants et gestionnaires de mots de passe.
- **Exceptionnel (≥ 90 bits)** : Résistant aux attaques hors-ligne massives (fermes de GPU / ASICs hachant à $10^{11}$ tests/sec).

### 3.3 Modèle d'Estimation de Temps de Craquage
Deux scénarios réalistes sont calculés pour l'utilisateur :
1. **Offline Fast Attack (Hashcat / Fermes GPU)** : $10^{11}$ hashes/seconde (MD5 / NTLM rapide).
   $$T_{\text{offline}} = \frac{2^H}{2 \times 10^{11}} \text{ secondes}$$
2. **Online Throttled Attack** : 100 requêtes/seconde (avec protection rate-limiting).
   $$T_{\text{online}} = \frac{2^H}{2 \times 100} \text{ secondes}$$

---

## 4. Architecture & Décomposition SRP

```mermaid
graph TD
    A[Page: password-generator.tsx < 100 LOC] --> B[Hook: use-password-generator-state.ts < 250 LOC]
    B --> C[Engine: password-generator-engine.ts < 200 LOC]
    C --> D[Logic: password-generator-logic.ts < 300 LOC]
    D --> E[CSPRNG: crypto.getRandomValues]
    B --> F[Hook: use-password-history.ts]
    B --> G[Hook: use-password-speech.ts]
```

### Contrats et Limites
- **Contrat Moteur** : `ToolEngineContract<PasswordGeneratorEngineInput, PasswordGeneratorExecuteOptions, PasswordGeneratorResultData>`
- **Plafonds de sécurité & de performance** :
  - `MIN_PASSWORD_LENGTH = 4`
  - `MAX_PASSWORD_LENGTH = 128`
  - `MIN_PASSPHRASE_WORDS = 2`
  - `MAX_PASSPHRASE_WORDS = 20`
- **Politique 100% In-Browser & Zéro Télémétrie** : Aucun mot de passe ni passphrase n'est jamais envoyé au serveur ou enregistré dans des métriques analytiques.
