import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart02: ToolSeoEntry[] = [
  {
    internalSlug: "pdf-split",
    slugs: { en: "split-pdf", fr: "diviser-pdf" },
    title: { en: `Split PDF Online Free - No Signup | ${SITE_CONFIG.name}`, fr: `Diviser un PDF en Ligne Gratuit - Sans Inscription | ${SITE_CONFIG.name}` },
    h1: { en: "Split PDF", fr: "Diviser un PDF" },
    description: { en: "Split a PDF into individual pages or custom page ranges. Free, zero permanent storage, no account needed.", fr: "Divisez un PDF en pages individuelles ou en plages personnalisées. Gratuit, zéro stockage permanent, sans compte." },
    keywords: { en: ["split pdf online free", "split pdf into pages", "pdf splitter", "extract pages from pdf", "separate pdf pages", "cut pdf online free"], fr: ["diviser pdf en ligne gratuit", "séparer pages pdf", "diviseur pdf", "extraire pages pdf", "couper pdf en ligne", "fractionner pdf"] },
    relatedTools: ["pdf-merge", "pdf-compress", "pdf-rotate", "reorder-pdf", "pdf-page-numbers"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF. Files up to 50 MB are supported." },
        { name: "Select pages or ranges", text: "Choose to extract all pages individually, or specify a custom range like '1-3, 5, 8-10'." },
        { name: "Download the split files", text: "Click Split. Individual PDF files download as a ZIP archive." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre PDF. Jusqu'à 50 Mo acceptés." },
        { name: "Sélectionnez les pages", text: "Choisissez d'extraire toutes les pages individuellement ou spécifiez une plage personnalisée comme '1-3, 5, 8-10'." },
        { name: "Téléchargez les fichiers divisés", text: "Cliquez sur Diviser. Les fichiers PDF individuels se téléchargent dans une archive ZIP." },
      ],
    },
    about: {
      en: "Extract specific pages from a PDF or break a large document into individual pages, in seconds, right in your browser. No signup, no server, no wait. Drop your PDF, choose your split point, and download the pieces you need.\n\nThe tool supports splitting by individual pages or custom page ranges. Use it to pull a single chapter from a report, extract a form from a multi-page PDF, or separate a scanned booklet into individual sheets. Output files are packaged in a ZIP for convenient download.",
      fr: "Extrayez des pages précises d'un PDF ou découpez un document volumineux en pages individuelles, en quelques secondes, directement dans votre navigateur. Sans inscription, sans serveur, sans attente. Déposez votre PDF, choisissez votre découpe, et téléchargez les parties dont vous avez besoin.\n\nL'outil prend en charge la division par pages individuelles ou plages de pages personnalisées. Utilisez-le pour extraire un chapitre d'un rapport, récupérer un formulaire dans un PDF multi-pages, ou séparer un livret numérisé en feuilles individuelles. Les fichiers de sortie sont regroupés dans un ZIP."
    },
    faqs: {
      en: [
    { q: "Can I extract only specific pages from a PDF?", a: "Yes. Enter a custom page range in the range field (for example '1-3, 5, 8-10') before clicking Split. The tool will extract only those pages into separate PDF files." },
    { q: "What format are the split files delivered in?", a: "Split files are downloaded as a ZIP archive containing individual .pdf files. You can unzip this with any standard archive utility on Windows, macOS, or Linux." },
    { q: "Is there a page limit for splitting?", a: "The tool accepts PDFs up to 50 MB and can split PDFs with hundreds of pages. Processing time increases with larger files, but all processing happens in your browser." },
    { q: "Can I split a password-protected PDF?", a: "PDFs protected with a user (open) password cannot be processed. Remove the password first using the Unlock PDF tool, then split the unlocked version." },
    { q: "Is Split PDF free?", a: `Yes. ${SITE_CONFIG.name} Split PDF is completely free, with no account required and no watermarks on the output files.` },
      ],
      fr: [
        { q: "Comment diviser un PDF en pages séparées gratuitement en ligne ?", a: `Téléversez votre PDF dans l'outil Diviser PDF d'${SITE_CONFIG.name}, choisissez 'Toutes les pages' et cliquez sur Diviser. Une archive ZIP avec toutes les pages individuelles se télécharge, sans compte, sans envoi serveur.` },
    { q: "Puis-je extraire uniquement des pages spécifiques d'un PDF ?", a: "Oui. Entrez une plage de pages personnalisée dans le champ (par exemple '1-3, 5, 8-10') avant de cliquer sur Diviser. L'outil extraira uniquement ces pages en fichiers PDF séparés." },
    { q: "Dans quel format les fichiers divisés sont-ils livrés ?", a: "Les fichiers divisés sont téléchargés dans une archive ZIP contenant des fichiers .pdf individuels. Vous pouvez décompresser cette archive avec n'importe quel utilitaire standard." },
    { q: "Y a-t-il une limite de pages pour la division ?", a: "L'outil accepte les PDF jusqu'à 50 Mo et peut diviser des PDF de plusieurs centaines de pages. Le temps de traitement augmente avec les fichiers plus volumineux." },
    { q: "Puis-je diviser un PDF protégé par mot de passe ?", a: "Les PDF protégés par un mot de passe d'ouverture ne peuvent pas être traités. Supprimez d'abord le mot de passe avec l'outil Déverrouiller PDF, puis divisez la version déverrouillée." },
    { q: "Diviser PDF est-il gratuit ?", a: `Oui. L'outil Diviser PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane sur les fichiers de sortie.` },
      ],
    },
  },
  {
    internalSlug: "pdf-rotate",
    slugs: { en: "rotate-pdf", fr: "pivoter-pdf" },
    title: { en: `Rotate PDF Pages Online Free - No Signup | ${SITE_CONFIG.name}`, fr: `Pivoter Pages PDF en Ligne Gratuit - Sans Inscription | ${SITE_CONFIG.name}` },
    h1: { en: "Rotate PDF Pages", fr: "Pivoter les pages d'un PDF" },
    description: { en: "Rotate PDF pages 90, 180, or 270 degrees in your browser. Free, no upload, no account. Fix upside-down or sideways PDF pages instantly.", fr: "Faites pivoter les pages PDF de 90, 180 ou 270 degrés dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["rotate pdf online free", "rotate pdf pages", "pdf rotator", "fix upside down pdf", "turn pdf pages", "rotate pdf 90 degrees"], fr: ["pivoter pdf en ligne gratuit", "faire pivoter pages pdf", "rotation pdf", "redresser pdf", "corriger orientation pdf", "tourner pages pdf"] },
    relatedTools: ["pdf-merge", "pdf-split", "pdf-compress", "reorder-pdf", "pdf-page-numbers"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF file into the drop zone." },
        { name: "Choose rotation", text: "Select 90°, 180°, or 270° clockwise rotation, and whether to apply it to all pages or specific ones." },
        { name: "Download the rotated PDF", text: "Click Rotate. Your PDF with corrected page orientations downloads immediately." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier PDF." },
        { name: "Choisissez la rotation", text: "Sélectionnez 90°, 180° ou 270° dans le sens des aiguilles d'une montre, et si vous souhaitez appliquer la rotation à toutes les pages ou à des pages spécifiques." },
        { name: "Téléchargez le PDF pivoté", text: "Cliquez sur Pivoter. Votre PDF avec les orientations de pages corrigées se télécharge immédiatement." },
      ],
    },
    about: {
      en: "Fix sideways or upside-down pages in any PDF, instantly, in your browser. Rotate all pages at once, or select specific pages by number. The corrected PDF downloads immediately, with no quality loss and no server involved.\n\nRotation values of 90°, 180°, and 270° are all supported. The adjustment is applied directly to the page orientation metadata, so text remains fully searchable and the file size stays unchanged.",
      fr: "Corrigez les pages de travers ou à l'envers dans n'importe quel PDF (instantanément, dans votre navigateur. Faites pivoter toutes les pages à la fois, ou sélectionnez des pages spécifiques par numéro. Le PDF corrigé se télécharge immédiatement, sans perte de qualité et sans serveur.\n\nLes valeurs de rotation de 90°, 180° et 270° sont toutes prises en charge. L'ajustement est appliqué directement aux métadonnées d'orientation de la page) le texte reste entièrement sélectionnable et la taille du fichier est inchangée."
    },
    faqs: {
      en: [
    { q: "Can I rotate only specific pages in my PDF?", a: "Yes. You can specify individual page numbers or ranges to rotate only certain pages, leaving the rest unchanged. This is useful when only some pages have incorrect orientation in an otherwise correct document." },
    { q: "Will rotating a PDF reduce its quality?", a: "No. PDF rotation applies orientation metadata to pages, it does not re-render or re-encode the content. Text remains fully searchable and selectable, and image quality is unchanged." },
    { q: "Can I undo the rotation?", a: "The rotation is applied when you download the file. To undo, simply re-upload the rotated PDF and rotate it by the inverse amount (for example, if you rotated 90° clockwise, rotate 270° clockwise to reverse it)." },
    { q: "Why are my scanned PDF pages sideways?", a: "When scanning on a flatbed scanner, the document sometimes goes through at the wrong angle, resulting in portrait pages being saved as landscape. The Rotate PDF tool is designed to fix exactly this, upload the scanned PDF and rotate the affected pages." },
    { q: "Is Rotate PDF free?", a: `Yes. ${SITE_CONFIG.name} Rotate PDF is completely free, with no account required and no watermarks on the output.` },
      ],
      fr: [
        { q: "Comment faire pivoter des pages PDF gratuitement en ligne ?", a: `Téléversez votre PDF dans l'outil Pivoter PDF d'${SITE_CONFIG.name}, sélectionnez l'angle de rotation (90°, 180° ou 270°), choisissez toutes les pages ou des pages spécifiques, et cliquez sur Pivoter. Le PDF corrigé se télécharge en quelques secondes.` },
    { q: "Puis-je ne faire pivoter que des pages spécifiques ?", a: "Oui. Vous pouvez spécifier des numéros de page individuels ou des plages pour ne faire pivoter que certaines pages, en laissant les autres inchangées." },
    { q: "La rotation d'un PDF réduit-elle sa qualité ?", a: "Non. La rotation PDF applique des métadonnées d'orientation aux pages, elle ne re-rend pas le contenu. Le texte reste entièrement sélectionnable et la qualité des images est inchangée." },
    { q: "Puis-je annuler la rotation ?", a: "La rotation est appliquée lors du téléchargement du fichier. Pour l'annuler, retéléversez le PDF pivoté et faites-le pivoter du montant inverse." },
    { q: "Pourquoi les pages de mon PDF numérisé sont-elles de côté ?", a: "Lors de la numérisation sur un scanner à plat, le document passe parfois sous le mauvais angle. L'outil Pivoter PDF est conçu pour corriger exactement cela." },
    { q: "Pivoter PDF est-il gratuit ?", a: `Oui. L'outil Pivoter PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "pdf-unlock",
    slugs: { en: "unlock-pdf", fr: "deverrouiller-pdf" },
    title: { en: `Unlock PDF Online Free - Remove PDF Password | ${SITE_CONFIG.name}`, fr: `Déverrouiller PDF en Ligne Gratuit - Supprimer Mot de Passe PDF | ${SITE_CONFIG.name}` },
    h1: { en: "Unlock PDF", fr: "Déverrouiller un PDF" },
    description: { en: "Remove owner password restrictions from PDF files in your browser. Free, no upload, no account. Unlock PDFs for editing and copying.", fr: "Supprimez les restrictions de mot de passe propriétaire des PDF dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["unlock pdf online free", "remove pdf password", "pdf unlocker", "pdf password remover", "unlock pdf for editing", "remove pdf restrictions"], fr: ["déverrouiller pdf en ligne gratuit", "supprimer mot de passe pdf", "déverrouilleur pdf", "enlever protection pdf", "débloquer pdf", "pdf sans restriction"] },
    relatedTools: ["pdf-protect", "pdf-to-word", "pdf-compress", "metadata-cleaner", "checksum"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your locked PDF. The PDF must not require a password to open." },
        { name: "Remove restrictions", text: "The tool processes your PDF in the browser and removes the access restrictions." },
        { name: "Download the unlocked PDF", text: "Click Unlock. Your PDF without restrictions downloads immediately." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre PDF verrouillé. Le PDF ne doit pas nécessiter de mot de passe pour s'ouvrir." },
        { name: "Suppression des restrictions", text: "L'outil traite votre PDF dans le navigateur et supprime les restrictions d'accès." },
        { name: "Téléchargez le PDF déverrouillé", text: "Cliquez sur Déverrouiller. Votre PDF sans restrictions se télécharge immédiatement." },
      ],
    },
    about: {
      en: `Remove the password from a PDF so you can open, print, and copy it freely (without any software to install. ${SITE_CONFIG.shortName} handles the unlocking entirely in your browser, so your file never leaves your device.\n\nThis tool works on PDFs where you already know the password. It is designed to remove restrictions on files you legitimately own) such as PDFs you created yourself or received from a trusted sender.`,
      fr: `Supprimez le mot de passe d'un PDF pour l'ouvrir, l'imprimer et le copier librement (sans aucun logiciel à installer. ${SITE_CONFIG.shortName} gère le déverrouillage entièrement dans votre navigateur, votre fichier ne quitte jamais votre appareil.\n\nCet outil fonctionne sur les PDF dont vous connaissez déjà le mot de passe. Il est conçu pour lever les restrictions sur des fichiers que vous possédez légitimement) tels que des PDF que vous avez créés vous-même ou reçus d'un expéditeur de confiance.`
    },
    faqs: {
      en: [
    { q: "What is the difference between a user password and an owner password?", a: "A user password (open password) is required to open and view the PDF, you must know it to access the content. An owner password restricts what viewers can do with an already-opened PDF (editing, copying, printing). The Unlock PDF tool removes owner restrictions only." },
    { q: "Can this tool bypass a password-protected PDF I can't open?", a: "No. If the PDF requires a password to open (user password), this tool cannot bypass it. You must know the correct password. The tool only removes owner-level restrictions from PDFs that open without a password." },
    { q: "Is it legal to unlock a PDF?", a: "It depends on the context. Unlocking a PDF you own, created yourself, or have explicit permission to modify is generally legal. Bypassing restrictions on copyrighted material you are not authorised to copy may violate copyright law and the PDF creator's terms. Use this tool responsibly." },
    { q: "Will unlocking affect the content of my PDF?", a: "No. Unlocking only removes the access restrictions. The visual content, text, images, and file structure are unchanged." },
    { q: "Is Unlock PDF free?", a: `Yes. ${SITE_CONFIG.name} Unlock PDF is completely free, with no account required and no watermarks on the output.` },
      ],
      fr: [
        { q: "Comment supprimer un mot de passe PDF gratuitement en ligne ?", a: `Téléversez votre PDF dans l'outil Déverrouiller PDF d'${SITE_CONFIG.name}. Si le PDF a des restrictions propriétaires (mais pas de mot de passe d'ouverture), cliquez sur Déverrouiller et le PDF sans restrictions se télécharge. Sans compte, sans envoi serveur.` },
    { q: "Quelle est la différence entre un mot de passe utilisateur et un mot de passe propriétaire ?", a: "Un mot de passe utilisateur est requis pour ouvrir et visualiser le PDF. Un mot de passe propriétaire restreint ce que les lecteurs peuvent faire avec un PDF déjà ouvert (édition, copie, impression). L'outil Déverrouiller PDF supprime uniquement les restrictions propriétaires." },
    { q: "Cet outil peut-il contourner un PDF protégé que je ne peux pas ouvrir ?", a: "Non. Si le PDF nécessite un mot de passe pour s'ouvrir (mot de passe utilisateur), cet outil ne peut pas le contourner. Vous devez connaître le mot de passe correct." },
    { q: "Est-il légal de déverrouiller un PDF ?", a: "Cela dépend du contexte. Déverrouiller un PDF que vous possédez, que vous avez créé vous-même ou pour lequel vous avez une autorisation explicite est généralement légal. Utilisez cet outil de manière responsable." },
    { q: "Le déverrouillage affectera-t-il le contenu de mon PDF ?", a: "Non. Le déverrouillage ne supprime que les restrictions d'accès. Le contenu visuel, le texte, les images et la structure du fichier sont inchangés." },
    { q: "Déverrouiller PDF est-il gratuit ?", a: `Oui. L'outil Déverrouiller PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "pdf-protect",
    slugs: { en: "protect-pdf", fr: "proteger-pdf" },
    title: { en: `Protect PDF with Password - Free, Online | ${SITE_CONFIG.name}`, fr: `Protéger PDF par Mot de Passe - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Protect PDF with Password", fr: "Protéger un PDF par Mot de Passe" },
    description: { en: "Add password protection to a PDF in your browser. No upload, no account, free. Secure your PDF files instantly.", fr: "Ajoutez une protection par mot de passe à un PDF dans votre navigateur. Sans envoi, sans compte, gratuit. Sécurisez vos PDF instantanément." },
    keywords: { en: ["protect pdf with password", "add password to pdf", "pdf password protection", "encrypt pdf online free", "lock pdf online", "secure pdf free"], fr: ["protéger pdf mot de passe", "ajouter mot de passe pdf", "chiffrer pdf en ligne", "sécuriser pdf gratuit", "verrouiller pdf en ligne", "protection pdf"] },
    relatedTools: ["pdf-unlock", "pdf-to-word", "metadata-cleaner", "checksum", "ai-text-scrubber"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF into the drop zone." },
        { name: "Set a password", text: "Enter the password you want to use to protect the PDF. Use a strong, memorable password." },
        { name: "Download the protected PDF", text: "Click Protect. Your password-protected PDF downloads immediately." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre PDF." },
        { name: "Définissez un mot de passe", text: "Entrez le mot de passe que vous souhaitez utiliser pour protéger le PDF. Utilisez un mot de passe fort et mémorable." },
        { name: "Téléchargez le PDF protégé", text: "Cliquez sur Protéger. Votre PDF protégé par mot de passe se télécharge immédiatement." },
      ],
    },
    about: {
      en: `Add a password to any PDF to control who can open it, print it, or copy its content (directly in your browser, with no file ever sent to a server. Your document and your password stay completely private.\n\nTwo layers of protection are available: an owner password restricts editing and printing, while a user password requires anyone opening the file to enter a passphrase. Use strong, unique passwords for sensitive documents) ${SITE_CONFIG.shortName} does not store or recover passwords.`,
      fr: `Ajoutez un mot de passe à n'importe quel PDF pour contrôler qui peut l'ouvrir, l'imprimer ou en copier le contenu, directement dans votre navigateur, sans aucun fichier envoyé à un serveur. Votre document et votre mot de passe restent entièrement privés.\n\nDeux niveaux de protection sont disponibles : un mot de passe propriétaire restreint la modification et l'impression, tandis qu'un mot de passe utilisateur oblige quiconque ouvrant le fichier à saisir une phrase secrète. ${SITE_CONFIG.shortName} ne stocke ni ne récupère les mots de passe.`
    },
    faqs: {
      en: [
    { q: "What encryption strength is used?", a: "The tool uses AES-256 encryption, which is the highest encryption level supported by the PDF 2.0 specification and is considered secure for protecting sensitive documents. AES-256 is the same standard used by governments and financial institutions." },
    { q: "Can I open the protected PDF on any device?", a: "Yes. Any standard PDF reader (Adobe Acrobat, Preview on macOS, Foxit, and built-in browser PDF viewers) supports password-protected PDFs with AES-256. You will be prompted to enter the password before the file opens." },
    { q: "What if I forget the password?", a: `If you forget the password, there is no recovery mechanism through ${SITE_CONFIG.name}, we never store your password. You would need a dedicated PDF password recovery tool, which typically uses brute-force methods and is not guaranteed to work for strong passwords.` },
    { q: "Does protecting a PDF add visible watermarks or restrictions?", a: "No. The Protect PDF tool adds password-only encryption. It does not add owner restrictions such as editing or printing locks unless you explicitly set them. It also adds no visible watermarks to your document." },
    { q: "Is Protect PDF free?", a: `Yes. ${SITE_CONFIG.name} Protect PDF is completely free, with no account required and no usage limits.` },
      ],
      fr: [
        { q: "Comment ajouter un mot de passe à un PDF gratuitement en ligne ?", a: `Téléversez votre PDF dans l'outil Protéger PDF d'${SITE_CONFIG.name}, entrez le mot de passe souhaité et cliquez sur Protéger. Le PDF chiffré se télécharge immédiatement, sans envoi serveur, sans compte.` },
    { q: "Quelle force de chiffrement est utilisée ?", a: "L'outil utilise le chiffrement AES-256, qui est le niveau de chiffrement le plus élevé supporté par la spécification PDF 2.0. AES-256 est la norme utilisée par les gouvernements et les institutions financières." },
    { q: "Puis-je ouvrir le PDF protégé sur n'importe quel appareil ?", a: "Oui. Tout lecteur PDF standard (Adobe Acrobat, Aperçu sur macOS, Foxit, navigateurs web) supporte les PDF protégés par mot de passe avec AES-256. Vous serez invité à saisir le mot de passe avant que le fichier s'ouvre." },
    { q: "Que se passe-t-il si j'oublie le mot de passe ?", a: `Si vous oubliez le mot de passe, il n'y a pas de mécanisme de récupération via ${SITE_CONFIG.name}, nous ne stockons jamais votre mot de passe. Il faudrait utiliser un outil de récupération de mot de passe PDF dédié.` },
    { q: "La protection d'un PDF ajoute-t-elle des filigranes visibles ?", a: "Non. L'outil Protéger PDF ajoute uniquement un chiffrement par mot de passe. Il n'ajoute pas de filigranes visibles à votre document." },
    { q: "Protéger PDF est-il gratuit ?", a: `Oui. L'outil Protéger PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans limites d'utilisation.` },
      ],
    },
  },
  {
    internalSlug: "pdf-page-numbers",
    slugs: { en: "add-page-numbers-pdf", fr: "ajouter-numeros-page-pdf" },
    title: { en: `Add Page Numbers to PDF - Free, Online | ${SITE_CONFIG.name}`, fr: `Ajouter Numéros de Page PDF - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Add Page Numbers to PDF", fr: "Ajouter des Numéros de Page à un PDF" },
    description: { en: "Add page numbers to every page of your PDF in your browser. Free, no upload, no account. Choose position, font, and starting number.", fr: "Ajoutez des numéros de page à chaque page de votre PDF dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["add page numbers to pdf", "pdf page numbering", "number pdf pages online free", "insert page numbers pdf", "pdf header footer numbers", "paginate pdf"], fr: ["ajouter numéros de page pdf", "numérotation pages pdf", "numéroter pdf en ligne gratuit", "insérer numéros page pdf", "paginer pdf", "pagination pdf"] },
    relatedTools: ["pdf-watermark", "pdf-merge", "pdf-rotate", "pdf-protect", "pdf-compress"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF into the drop zone." },
        { name: "Configure numbering", text: "Choose the position (bottom center, bottom right, etc.), the font size, and the starting page number." },
        { name: "Download the numbered PDF", text: "Click Add Page Numbers. Your PDF with page numbers downloads immediately." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre PDF." },
        { name: "Configurez la numérotation", text: "Choisissez la position (bas centre, bas droite, etc.), la taille de police et le numéro de page de départ." },
        { name: "Téléchargez le PDF numéroté", text: "Cliquez sur Ajouter des numéros de page. Votre PDF avec numéros de page se télécharge immédiatement." },
      ],
    },
    about: {
      en: "Add clean, professional page numbers to any PDF (choosing your own position, starting number, and font size. Everything runs in your browser, so your document never leaves your device.\n\nPage numbers are embedded directly into the PDF as text, which means they appear in print and are fully searchable. Choose from bottom center, bottom right, bottom left, or top center placement. Set the starting number to any value) useful when a document begins at page 5 after a cover and table of contents.",
      fr: "Ajoutez des numéros de page clairs et professionnels à n'importe quel PDF (en choisissant la position, le numéro de départ et la taille de police. Tout s'exécute dans votre navigateur, votre document ne quitte jamais votre appareil.\n\nLes numéros de page sont intégrés directement dans le PDF en tant que texte) ils apparaissent à l'impression et sont entièrement sélectionnables. Choisissez parmi les positions bas centre, bas droite, bas gauche ou haut centre. Définissez le numéro de départ à n'importe quelle valeur, utile lorsqu'un document commence à la page 5 après une couverture et une table des matières."
    },
    faqs: {
      en: [
    { q: "Can I start page numbering from a number other than 1?", a: "Yes. The starting number field lets you specify any starting value. This is useful when your document is part of a larger work and you need page numbers to continue from where a previous section left off." },
    { q: "What positions are available for page numbers?", a: "The tool supports bottom center, bottom right, bottom left, and top center positions. These cover the most common use cases for academic papers, reports, and formal documents." },
    { q: "Will page numbers be added to all pages including the cover?", a: "By default, numbers are added to all pages. If you want to exclude the first page (a common requirement for title pages), split the PDF first using Split PDF, add numbers to the body pages, then merge back with Merge PDF." },
    { q: "Can I remove page numbers added by this tool?", a: `Numbers added by this tool are embedded as PDF text objects. They can be removed in Adobe Acrobat using the 'Edit PDF' mode, but not through ${SITE_CONFIG.name} directly.` },
    { q: "Is Add Page Numbers to PDF free?", a: `Yes. ${SITE_CONFIG.name} Add Page Numbers is completely free, with no account required and no watermarks.` },
      ],
      fr: [
        { q: "Comment ajouter des numéros de page à un PDF gratuitement en ligne ?", a: `Téléversez votre PDF dans l'outil d'${SITE_CONFIG.name}, sélectionnez la position et le numéro de départ, et cliquez sur Ajouter des numéros de page. Votre PDF numéroté se télécharge instantanément.` },
    { q: "Puis-je commencer la numérotation à partir d'un numéro autre que 1 ?", a: "Oui. Le champ numéro de départ vous permet de spécifier n'importe quelle valeur de départ. Utile quand votre document fait partie d'un ouvrage plus grand et que vous devez continuer la numérotation." },
    { q: "Quelles positions sont disponibles pour les numéros de page ?", a: "L'outil supporte le bas centre, bas droite, bas gauche et haut centre. Ces positions couvrent les cas d'usage les plus courants pour les articles académiques, rapports et documents formels." },
    { q: "Les numéros de page seront-ils ajoutés à toutes les pages y compris la couverture ?", a: "Par défaut, les numéros sont ajoutés à toutes les pages. Pour exclure la première page, divisez d'abord le PDF, ajoutez des numéros aux pages intérieures, puis fusionnez." },
    { q: "Puis-je supprimer les numéros de page ajoutés par cet outil ?", a: "Les numéros ajoutés sont intégrés comme objets texte PDF. Ils peuvent être supprimés dans Adobe Acrobat en mode 'Modifier PDF'." },
    { q: "Ajouter des numéros de page est-il gratuit ?", a: `Oui. L'outil Ajouter des numéros de page d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "pdf-watermark",
    slugs: { en: "watermark-pdf", fr: "filigraner-pdf" },
    title: { en: `Add Watermark to PDF - Free, Online | ${SITE_CONFIG.name}`, fr: `Ajouter Filigrane PDF - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Watermark PDF", fr: "Ajouter un Filigrane à un PDF" },
    description: { en: "Add a custom text watermark to every page of your PDF in your browser. Free, no upload, no account. Mark drafts or confidential documents.", fr: "Ajoutez un filigrane texte personnalisé à chaque page de votre PDF dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["add watermark to pdf", "pdf watermark online free", "watermark pdf text", "stamp pdf confidential", "pdf draft watermark", "text watermark pdf"], fr: ["ajouter filigrane pdf", "filigrane pdf en ligne gratuit", "filigrane texte pdf", "tamponnage pdf confidentiel", "pdf brouillon filigrane", "watermark pdf"] },
    relatedTools: ["pdf-page-numbers", "pdf-protect", "pdf-compress", "watermark-image", "pdf-merge"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF into the drop zone." },
        { name: "Configure the watermark", text: "Enter the watermark text, choose the opacity, angle, and font size." },
        { name: "Download the watermarked PDF", text: "Click Add Watermark. Your PDF with the watermark on every page downloads immediately." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre PDF." },
        { name: "Configurez le filigrane", text: "Entrez le texte du filigrane, choisissez l'opacité, l'angle et la taille de police." },
        { name: "Téléchargez le PDF filigrané", text: "Cliquez sur Ajouter un filigrane. Votre PDF avec le filigrane sur chaque page se télécharge immédiatement." },
      ],
    },
    about: {
      en: "Stamp any text (a company name, CONFIDENTIAL, DRAFT, or a copyright notice) as a watermark across every page of your PDF. Set the opacity, angle, and color to match your needs. Everything happens in your browser, with no server and no account.\n\nThe watermark is applied as a text overlay on each page, clearly visible but not obscuring the content beneath it. Ideal for internal document review, draft distribution, or identifying sensitive materials before sharing.",
      fr: "Apposez n'importe quel texte (un nom d'entreprise, CONFIDENTIEL, BROUILLON ou une mention de droits d'auteur) en filigrane sur chaque page de votre PDF. Réglez l'opacité, l'angle et la couleur selon vos besoins. Tout se passe dans votre navigateur, sans serveur et sans compte.\n\nLe filigrane est appliqué comme une superposition de texte sur chaque page, clairement visible mais sans masquer le contenu sous-jacent. Idéal pour la révision interne de documents, la distribution de brouillons ou l'identification de documents sensibles avant partage."
    },
    faqs: {
      en: [
    { q: "Can I choose the position and size of the watermark?", a: "You can set the font size and rotation angle. The watermark is centered on each page by default, which is the standard position for document watermarks. Full custom positioning (top, bottom, corner) is not currently supported." },
    { q: "Is the watermark visible on every page?", a: "Yes. The tool applies the watermark to every page of the document. If you want to watermark only specific pages, split the PDF first, watermark those pages, then merge back." },
    { q: "Can the watermark be removed by the recipient?", a: "Text watermarks are embedded directly in the PDF and visible in all viewers. They can be removed using a professional PDF editor such as Adobe Acrobat Pro. For documents requiring tamper-proof watermarks, consider additional access controls." },
    { q: "What opacity should I use for a 'DRAFT' watermark?", a: "An opacity of 20–30% is typical for a subtle background watermark. For a more prominent notice, 40–50% is readable without obscuring the underlying content too much. Avoid opacity above 60% as it can make the document difficult to read." },
    { q: "Is Watermark PDF free?", a: `Yes. ${SITE_CONFIG.name} Watermark PDF is completely free, with no account required and no additional watermarks from ${SITE_CONFIG.name} itself.` },
      ],
      fr: [
        { q: "Comment ajouter un filigrane à un PDF gratuitement en ligne ?", a: `Téléversez votre PDF dans l'outil Filigrane PDF d'${SITE_CONFIG.name}, tapez votre texte de filigrane (ex. 'CONFIDENTIEL'), définissez l'opacité et l'angle, et cliquez sur Ajouter un filigrane. Le PDF filigrané se télécharge instantanément.` },
    { q: "Puis-je choisir la position et la taille du filigrane ?", a: "Vous pouvez définir la taille de police et l'angle de rotation. Le filigrane est centré sur chaque page par défaut, ce qui est la position standard pour les filigranes de documents." },
    { q: "Le filigrane est-il visible sur chaque page ?", a: "Oui. L'outil applique le filigrane à chaque page du document. Pour ne filigraner que des pages spécifiques, divisez d'abord le PDF, filigranez ces pages, puis fusionnez." },
    { q: "Le filigrane peut-il être supprimé par le destinataire ?", a: "Les filigranes texte sont intégrés directement dans le PDF et visibles dans tous les lecteurs. Ils peuvent être supprimés avec un éditeur PDF professionnel comme Adobe Acrobat Pro." },
    { q: "Quelle opacité utiliser pour un filigrane 'BROUILLON' ?", a: "Une opacité de 20 à 30 % est typique pour un filigrane subtil en arrière-plan. Pour un avis plus visible, 40 à 50 % est lisible sans trop masquer le contenu sous-jacent." },
    { q: "Filigrane PDF est-il gratuit ?", a: `Oui. L'outil Filigrane PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane supplémentaire d'${SITE_CONFIG.name}.` },
      ],
    },
  },
  {
    internalSlug: "word-to-text",
    slugs: { en: "convert-word-to-text", fr: "convertir-word-en-texte" },
    title: { en: `Word to Text Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir Word en Texte - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Word to Text Converter", fr: "Convertisseur Word en Texte" },
    description: { en: "Extract plain text from Word (DOCX) files in your browser. Free, no upload, no account. Download as TXT instantly.", fr: "Extrayez le texte brut de fichiers Word (DOCX) dans votre navigateur. Gratuit, sans envoi, sans compte. Téléchargez en TXT instantanément." },
    keywords: { en: ["word to text converter", "extract text from docx", "docx to txt online free", "convert word to plain text", "word to txt", "docx text extraction"], fr: ["convertir word en texte", "extraire texte docx", "word en txt gratuit", "word vers texte brut", "docx to txt", "extraction texte word"] },
    relatedTools: ["pdf-to-text", "word-to-html", "txt-to-docx", "word-to-pdf", "word-to-markdown"],
    howItWorks: {
      en: [
        { name: "Upload your DOCX", text: "Click the upload area or drag your Word file. .docx format is supported." },
        { name: "Extract text", text: "The tool reads your Word document in the browser and extracts all text content." },
        { name: "Download as TXT", text: "Click Convert. A plain .txt file downloads to your device." },
      ],
      fr: [
        { name: "Téléversez votre DOCX", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier Word. Le format .docx est supporté." },
        { name: "Extraction du texte", text: "L'outil analyse votre document Word dans le navigateur et en extrait tout le texte." },
        { name: "Téléchargez en TXT", text: "Cliquez sur Convertir. Un fichier .txt brut se télécharge sur votre appareil." },
      ],
    },
    about: {
      en: `Strip a Word document down to pure, clean text, removing all formatting, styles, and layout in one step. ${SITE_CONFIG.shortName} does this directly in your browser, so your DOCX file never touches a server.\n\nUseful for copying content into a CMS, stripping formatting before pasting into another document, or extracting text for analysis. The output is a plain TXT file with the full text content of your document, with line breaks and paragraph structure preserved.`,
      fr: `Réduisez un document Word à du texte pur et propre, en supprimant toute mise en forme, style et mise en page en une seule étape. ${SITE_CONFIG.shortName} effectue cette opération directement dans votre navigateur, votre fichier DOCX ne touche jamais un serveur.\n\nUtile pour copier du contenu dans un CMS, nettoyer la mise en forme avant de coller dans un autre document, ou extraire du texte à des fins d'analyse. Le résultat est un fichier TXT brut avec tout le contenu textuel de votre document, sauts de ligne et structure des paragraphes préservés.`
    },
    faqs: {
      en: [
    { q: "Does the converter support .doc files as well as .docx?", a: "The converter supports the modern .docx format (Word 2007 and later). Older .doc files from Word 97–2003 are not supported. To convert a .doc file, open it in Microsoft Word or LibreOffice and save it as .docx first." },
    { q: "Will the formatting be preserved in the text output?", a: "No. The Word to Text output is plain text with paragraph breaks only. Font styles, bold, italic, tables, images, and page layout are stripped. This is by design, plain text has no concept of formatting." },
    { q: "Are images in the Word document included in the output?", a: "No. Images are binary objects embedded in the DOCX and cannot be represented in plain text. Only text content from paragraphs, headings, and text boxes is extracted." },
    { q: "What is the maximum file size?", a: "The converter accepts DOCX files up to 50 MB. Most Word documents are well under this limit unless they contain many embedded images." },
    { q: "Is Word to Text Converter free?", a: `Yes. ${SITE_CONFIG.name} Word to Text Converter is completely free, with no account required and no usage limits.` },
      ],
      fr: [
        { q: "Comment extraire du texte d'un document Word gratuitement ?", a: `Téléversez votre fichier DOCX dans le convertisseur Word en Texte d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil analyse votre document Word dans le navigateur pour en extraire tout le texte.` },
    { q: "Le convertisseur supporte-t-il les fichiers .doc ainsi que .docx ?", a: "Le convertisseur supporte le format moderne .docx (Word 2007 et ultérieur). Les anciens fichiers .doc de Word 97–2003 ne sont pas supportés. Pour convertir un fichier .doc, ouvrez-le dans Word ou LibreOffice et enregistrez-le en .docx." },
    { q: "La mise en forme sera-t-elle préservée dans la sortie texte ?", a: "Non. La sortie est du texte brut avec uniquement des sauts de paragraphe. Les styles de police, les tableaux, les images et la mise en page sont supprimés." },
    { q: "Les images du document Word sont-elles incluses dans la sortie ?", a: "Non. Les images sont des objets binaires intégrés dans le DOCX et ne peuvent pas être représentées en texte brut." },
    { q: "Quelle est la taille maximale des fichiers ?", a: "Le convertisseur accepte les fichiers DOCX jusqu'à 50 Mo." },
    { q: "Le convertisseur Word en Texte est-il gratuit ?", a: `Oui. Le convertisseur Word en Texte d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans limites d'utilisation.` },
      ],
    },
  },
];
