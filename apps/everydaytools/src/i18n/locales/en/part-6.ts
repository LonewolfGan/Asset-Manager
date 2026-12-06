import type { TranslationsPart6 } from '../../types/part-6';

export const enPart6: TranslationsPart6 = {
  checksum: {
    verifyPlaceholder: "Paste expected hash to verify (e.g. SHA-256)...",
    matchSuccess: "Hash matches!",
    matchMismatch: "Hash does not match expected value",
    copyHash: "Copy checksum",
    checkAnother: "Verify another file",
    verifyTitle: "Verify Integrity against Expected Hash",
    statusMilestone1: "Reading file into memory buffer…",
    statusMilestone2: "Computing cryptographic SHA digests…",
    statusMilestone3: "Verifying binary checksum output…",
    statusMilestone4: "Checksums calculated successfully!",
    featureMultiAlgo: "4 Hash Algorithms",
    featureMultiAlgoDesc: "Computes SHA-1, SHA-256, SHA-384, and SHA-512 simultaneously in browser.",
    featureVerification: "Instant Verification",
    featureVerificationDesc: "Compare against publisher hashes to ensure download integrity.",
    featurePrivate: "100% In-Browser",
    featurePrivateDesc: "Calculated entirely using the native Web Cryptography API without uploads.",
    honestClientNote: "This tool computes hashes locally in browser memory using the native Web Cryptography API with zero server persistence.",
  },
};
