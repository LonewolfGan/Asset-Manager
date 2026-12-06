import type { TranslationsPart6 } from '../../types/part-6';

export const frPart6: TranslationsPart6 = {
  checksum: {
    verifyPlaceholder: "Collez le hachage attendu pour vérification (ex. SHA-256)...",
    matchSuccess: "Le hachage correspond !",
    matchMismatch: "Le hachage ne correspond pas à la valeur attendue",
    copyHash: "Copier la somme de contrôle",
    checkAnother: "Vérifier un autre fichier",
    verifyTitle: "Vérifier l'intégrité par rapport au hachage attendu",
    statusMilestone1: "Lecture du fichier dans le tampon mémoire…",
    statusMilestone2: "Calcul des empreintes cryptographiques SHA…",
    statusMilestone3: "Vérification des sommes binaires…",
    statusMilestone4: "Sommes de contrôle calculées avec succès !",
    featureMultiAlgo: "4 algorithmes de hachage",
    featureMultiAlgoDesc: "Calcule simultanément SHA-1, SHA-256, SHA-384 et SHA-512 dans le navigateur.",
    featureVerification: "Vérification instantanée",
    featureVerificationDesc: "Comparez avec le hachage de l'éditeur pour garantir l'intégrité du fichier.",
    featurePrivate: "100% dans le navigateur",
    featurePrivateDesc: "Calculé entièrement avec l'API Web Cryptography native sans aucun téléversement.",
    honestClientNote: "Cet outil fonctionne entièrement dans votre navigateur via l'API Web Cryptography. Aucun fichier n'est téléversé.",
  },
};
