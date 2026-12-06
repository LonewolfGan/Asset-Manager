import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart05: ToolSeoEntry[] = [
  {
    internalSlug: "image-to-pdf",
    slugs: { en: "convert-image-to-pdf", fr: "convertir-image-en-pdf" },
    title: { en: `Image to PDF Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir Image en PDF - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Image to PDF Converter", fr: "Convertisseur Image en PDF" },
    description: { en: "Convert one or more images to a single PDF in your browser. Free, no upload, no account. PNG, JPEG, WEBP all supported.", fr: "Convertissez une ou plusieurs images en un seul PDF dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["image to pdf converter", "convert image to pdf online free", "jpg to pdf", "png to pdf free", "multiple images to pdf", "photos to pdf"], fr: ["convertir image en pdf", "image en pdf gratuit", "jpg en pdf", "png en pdf gratuit", "plusieurs images en pdf", "photos en pdf en ligne"] },
    relatedTools: ["pdf-to-image", "image-compress", "pdf-merge", "image-converter", "jpg-to-pdf"],
    howItWorks: {
      en: [
        { name: "Upload your images", text: "Click the upload area or drag one or more images. PNG, JPEG, and WEBP are supported." },
        { name: "Arrange and convert", text: "Arrange the images in the order they should appear in the PDF, then click Convert." },
        { name: "Download the PDF", text: "Your PDF with all images as pages downloads immediately." },
      ],
      fr: [
        { name: "Téléversez vos images", text: "Cliquez sur la zone de dépôt ou faites glisser une ou plusieurs images. PNG, JPEG et WEBP sont supportés." },
        { name: "Arrangez et convertissez", text: "Arrangez les images dans l'ordre où elles doivent apparaître dans le PDF, puis cliquez sur Convertir." },
        { name: "Téléchargez le PDF", text: "Votre PDF avec toutes les images en pages se télécharge immédiatement." },
      ],
    },
    about: {
      en: "Convert one or more images into a single, professional PDF document in seconds. Drag and drop your photos, reorder them as needed, and download the result, all without uploading a single file to a server.\n\nThis tool is ideal for creating digital portfolios, assembling scanned documents, or sharing a collection of photos in a universally readable format. The entire process runs in your browser, keeping your images private and secure.",
      fr: "Convertissez une ou plusieurs images en un seul document PDF professionnel en quelques secondes. Glissez-déposez vos photos, réorganisez-les selon vos besoins et téléchargez le résultat, le tout sans envoyer aucun fichier à un serveur.\n\nCet outil est idéal pour créer des portfolios numériques, assembler des documents numérisés ou partager une collection de photos dans un format universel. Tout le processus s'exécute dans votre navigateur, garantissant la sécurité de vos images."
    },
    faqs: {
      en: [
    { q: "Can I put multiple images into one PDF?", a: "Yes. You can upload multiple images at once and they will all be included as separate pages in a single PDF. The page order corresponds to the order of images in the upload list." },
    { q: "What image formats are supported?", a: "PNG, JPEG/JPG, and WEBP images can be converted to PDF. For HEIC photos from iPhone, use the HEIC to JPG converter first, then convert the JPEG to PDF." },
    { q: "Will the image quality be preserved in the PDF?", a: "Yes. Images are embedded in the PDF at their original resolution. No re-encoding or quality reduction is applied during the conversion." },
    { q: "Can I set the page orientation and size?", a: "The PDF pages are sized to match the image dimensions, portrait images create portrait pages, landscape images create landscape pages. Custom page size selection is not currently supported." },
    { q: "Is Image to PDF Converter free?", a: `Yes. ${SITE_CONFIG.name} Image to PDF Converter is completely free, with no account required and no watermarks.` },
      ],
      fr: [
        { q: "Comment convertir des images en PDF gratuitement ?", a: `Téléversez vos images dans le convertisseur Image en PDF d'${SITE_CONFIG.name}, arrangez-les dans l'ordre souhaité et cliquez sur Convertir. Un PDF avec chaque image sur sa propre page se télécharge instantanément.` },
    { q: "Puis-je mettre plusieurs images dans un seul PDF ?", a: "Oui. Vous pouvez téléverser plusieurs images à la fois et elles seront toutes incluses comme pages séparées dans un seul PDF." },
    { q: "Quels formats d'image sont supportés ?", a: "Les images PNG, JPEG/JPG et WEBP peuvent être converties en PDF. Pour les photos HEIC iPhone, utilisez d'abord le convertisseur HEIC en JPG." },
    { q: "La qualité de l'image sera-t-elle préservée dans le PDF ?", a: "Oui. Les images sont intégrées dans le PDF à leur résolution originale. Aucun ré-encodage ou réduction de qualité n'est appliqué." },
    { q: "Puis-je définir l'orientation et la taille de la page ?", a: "Les pages PDF sont dimensionnées pour correspondre aux dimensions de l'image. La sélection d'une taille de page personnalisée n'est pas actuellement supportée." },
    { q: "Le convertisseur Image en PDF est-il gratuit ?", a: `Oui. Le convertisseur Image en PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "pdf-to-image",
    slugs: { en: "convert-pdf-to-image", fr: "convertir-pdf-en-image" },
    title: { en: `PDF to Image Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir PDF en Image - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "PDF to Image Converter", fr: "Convertisseur PDF en Image" },
    description: { en: "Export PDF pages as PNG or JPEG images in your browser. Free, no upload, no account. Convert each PDF page to a high-quality image.", fr: "Exportez des pages PDF en images PNG ou JPEG dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["pdf to image converter", "convert pdf to png online free", "pdf to jpg free", "pdf page to image", "export pdf as image", "pdf to jpeg converter"], fr: ["convertir pdf en image", "pdf en png gratuit", "pdf en jpg en ligne", "page pdf en image", "exporter pdf en image", "pdf to jpeg"] },
    relatedTools: ["image-to-pdf", "image-converter", "pdf-to-text", "pdf-compress", "image-compress"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF file." },
        { name: "Select output format and quality", text: "Choose PNG (lossless) or JPEG (smaller files), and set the rendering resolution." },
        { name: "Download the images", text: "Click Convert. Each page downloads as a separate image file, or all together in a ZIP archive." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier PDF." },
        { name: "Sélectionnez le format et la qualité", text: "Choisissez PNG (sans perte) ou JPEG (fichiers plus petits), et définissez la résolution de rendu." },
        { name: "Téléchargez les images", text: "Cliquez sur Convertir. Chaque page se télécharge comme un fichier image séparé, ou tous ensemble dans une archive ZIP." },
      ],
    },
    about: {
      en: `Turn any PDF page into a high-quality image file. Whether you need a JPEG for a presentation or a PNG for a design project, ${SITE_CONFIG.shortName} extracts pages directly in your browser.\n\nSelect specific pages or convert the entire document at once. The tool handles the conversion locally on your device, ensuring your documents never touch a server. Download your images individually or as a single ZIP archive for convenience.`,
      fr: `Transformez n'importe quelle page PDF en un fichier image de haute qualité. Que vous ayez besoin d'un JPEG pour une présentation ou d'un PNG pour un projet créatif, ${SITE_CONFIG.shortName} extrait les pages directement dans votre navigateur.\n\nSélectionnez des pages précises ou convertissez tout le document. L'outil gère la conversion localement sur votre appareil, garantissant que vos documents ne touchent jamais un serveur. Téléchargez vos images individuellement ou dans un seul ZIP.`
    },
    faqs: {
      en: [
    { q: "Which is better for PDF to image: PNG or JPEG?", a: "Use PNG for presentations, screenshots, or content with text that must be sharp, it is lossless. Use JPEG for photographic PDFs where smaller file size is a priority. JPEG is typically 60–70% smaller than PNG for the same image." },
    { q: "What resolution should I use for converting PDF to image?", a: "For screen display and web use, 96–150 DPI is sufficient. For printing, use 300 DPI. For high-resolution digital archiving, 600 DPI. Higher DPI produces sharper images but much larger files." },
    { q: "Can I convert only specific pages?", a: "The tool currently converts all pages. To convert only specific pages, use the Split PDF tool first to extract those pages, then run the PDF to Image conversion on the resulting file." },
    { q: "What is the maximum PDF size that can be converted?", a: "The tool accepts PDFs up to 50 MB. Processing time increases with the number of pages and the selected resolution. Very large PDFs at high resolution may take a minute or more in the browser." },
    { q: "Is PDF to Image Converter free?", a: `Yes. ${SITE_CONFIG.name} PDF to Image Converter is completely free, with no account required and no watermarks.` },
      ],
      fr: [
        { q: "Comment convertir des pages PDF en images gratuitement en ligne ?", a: `Téléversez votre PDF dans le convertisseur PDF en Image d'${SITE_CONFIG.name}, sélectionnez PNG ou JPEG, choisissez une résolution et cliquez sur Convertir. Chaque page se télécharge comme image séparée.` },
    { q: "Qu'est-ce qui est mieux pour PDF en image : PNG ou JPEG ?", a: "Utilisez PNG pour les présentations ou le contenu avec du texte qui doit être net, il est sans perte. Utilisez JPEG pour les PDF photographiques où la taille de fichier plus petite est une priorité." },
    { q: "Quelle résolution utiliser pour convertir un PDF en image ?", a: "Pour l'affichage sur écran, 96–150 DPI est suffisant. Pour l'impression, utilisez 300 DPI. Pour l'archivage numérique haute résolution, 600 DPI." },
    { q: "Puis-je convertir uniquement des pages spécifiques ?", a: "L'outil convertit actuellement toutes les pages. Pour convertir uniquement des pages spécifiques, utilisez d'abord l'outil Diviser PDF." },
    { q: "Quelle est la taille maximale de PDF pouvant être convertie ?", a: "L'outil accepte les PDF jusqu'à 50 Mo." },
    { q: "Le convertisseur PDF en Image est-il gratuit ?", a: `Oui. Le convertisseur PDF en Image d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "background-remover",
    slugs: { en: "remove-image-background", fr: "supprimer-fond-image" },
    title: { en: `Remove Image Background Free - AI, Online | ${SITE_CONFIG.name}`, fr: `Supprimer Fond Image Gratuit - IA, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Background Remover", fr: "Supprimer le Fond d'une Image" },
    description: { en: "Remove image backgrounds using high-precision neural AI. Free, zero storage, no account required. Get a transparent PNG in seconds.", fr: "Supprimez les fonds d'images avec une IA neuronale haute précision. Gratuit, zéro stockage, sans compte. PNG transparent en quelques secondes." },
    keywords: { en: ["remove image background free", "background remover online", "remove background from photo", "transparent background free", "ai background removal", "remove bg free"], fr: ["supprimer fond image gratuit", "supprimer arrière-plan photo", "fond transparent gratuit", "suppression fond ia", "enlever fond image en ligne", "remove background gratuit"] },
    relatedTools: ["image-converter", "image-crop", "metadata-cleaner", "image-compress", "watermark-image"],
    howItWorks: {
      en: [
        { name: "Upload your image", text: "Click the upload area or drag a PNG or JPEG photo. The subject can be a person, product, or object." },
        { name: "AI removes the background", text: "The neural AI model isolates the foreground subject in an isolated ephemeral workspace." },
        { name: "Download the PNG", text: "Click Remove Background. A PNG with a transparent background downloads, ready for compositing or web use." },
      ],
      fr: [
        { name: "Téléversez votre image", text: "Cliquez sur la zone de dépôt ou faites glisser une photo PNG ou JPEG. Le sujet peut être une personne, un produit ou un objet." },
        { name: "L'IA supprime le fond", text: "Le modèle IA isole le sujet dans un espace de travail éphémère sécurisé et purgé." },
        { name: "Téléchargez le PNG", text: "Cliquez sur Supprimer le fond. Un PNG avec un fond transparent se télécharge, prêt pour la composition ou l'utilisation web." },
      ],
    },
    about: {
      en: "Remove backgrounds from your photos instantly using neural network contour detection. Get a clean cutout with a transparent background, perfect for product photos, profile pictures, or creative projects.\n\nYour images are processed securely in an isolated ephemeral workspace with zero permanent storage. Once the background is removed, download your new PNG file immediately, no account, no subscription, and no hidden fees.",
      fr: "Supprimez instantanément l'arrière-plan de vos photos grâce à une détection neuronale intelligente des contours. Obtenez un détourage propre avec un fond transparent, parfait pour vos photos de produits ou de profil.\n\nVos images sont traitées dans un espace de travail éphémère sécurisé avec zéro stockage permanent. Une fois l'arrière-plan supprimé, téléchargez votre nouveau fichier PNG immédiatement, sans compte, sans abonnement et sans frais cachés."
    },
    faqs: {
      en: [
    { q: "Is the background removal done by AI?", a: "Yes. The tool uses a neural segmentation model (rembg ONNX) running in an isolated ephemeral sandbox. Zero permanent storage, and all temp data is purged immediately." },
    { q: "What types of images work best?", a: "The AI works best with images that have a clear foreground subject (person, product, animal, logo) against a distinct background. High contrast between subject and background improves results. Very busy backgrounds or subjects with fine transparent elements (e.g., glass, thin smoke) may require manual cleanup." },
    { q: "Why does the tool take a few seconds to load?", a: "The AI model (approximately 30–50 MB) is downloaded on the first use. Subsequent uses are faster because the model is cached in the browser. The inference itself typically takes 2–10 seconds depending on image size and device speed." },
    { q: "What format is the output?", a: "The output is always a PNG with a transparent alpha channel. PNG is the only format that supports transparency at full quality. To use the result on a website or app, reference the PNG directly or convert it to WEBP format (which also supports transparency) using the Image Converter." },
    { q: "Is Background Remover free?", a: `Yes. ${SITE_CONFIG.name} Background Remover is completely free, with no account required, no usage limits, and no watermarks on the output.` },
      ],
      fr: [
        { q: "Comment supprimer un fond d'une image gratuitement ?", a: `Téléversez votre image dans l'outil Supprimer le Fond d'${SITE_CONFIG.name} et cliquez sur Supprimer le fond. Le modèle IA s'exécute dans votre navigateur et produit un PNG transparent qui se télécharge sur votre appareil.` },
    { q: "La suppression du fond est-elle effectuée par IA ?", a: "Oui. L'outil utilise un modèle de segmentation neuronale (rembg ONNX) exécuté dans un bac à sable éphémère sécurisé, sans aucun stockage permanent." },
    { q: "Quels types d'images fonctionnent le mieux ?", a: "L'IA fonctionne mieux avec des images ayant un sujet au premier plan clair (personne, produit, animal, logo) sur un fond distinct. Les fonds très chargés peuvent nécessiter un nettoyage manuel." },
    { q: "Pourquoi l'outil prend-il quelques secondes à charger ?", a: "Le modèle IA (environ 30–50 Mo) est téléchargé lors de la première utilisation. Les utilisations suivantes sont plus rapides car le modèle est mis en cache dans le navigateur." },
    { q: "Quel format est la sortie ?", a: "La sortie est toujours un PNG avec un canal alpha transparent. PNG est le seul format qui supporte la transparence en pleine qualité." },
    { q: "Supprimer le Fond est-il gratuit ?", a: `Oui. L'outil Supprimer le Fond d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis, sans limites d'utilisation et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "metadata-cleaner",
    slugs: { en: "clean-file-metadata", fr: "nettoyer-metadonnees-fichier" },
    title: { en: `Metadata Cleaner - Strip EXIF & Document Metadata | ${SITE_CONFIG.name}`, fr: `Nettoyeur de Métadonnées - Supprimer EXIF | ${SITE_CONFIG.name}` },
    h1: { en: "Metadata Cleaner", fr: "Nettoyeur de Métadonnées" },
    description: { en: "Strip EXIF, XMP, and document metadata from photos and PDFs in your browser. Free, no upload, no account. Remove GPS, camera data, and author info.", fr: "Supprimez les métadonnées EXIF, XMP et de document des photos et PDF dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["metadata cleaner", "remove exif data from photo", "strip exif online free", "remove gps from photo", "pdf metadata remover", "clean image metadata free"], fr: ["nettoyeur métadonnées", "supprimer données exif photo", "supprimer exif en ligne gratuit", "enlever gps photo", "supprimer métadonnées pdf", "nettoyer métadonnées image"] },
    relatedTools: ["ai-text-scrubber", "pdf-protect", "background-remover", "checksum", "pdf-unlock"],
    howItWorks: {
      en: [
        { name: "Upload your file", text: "Click the upload area or drag a JPEG, PNG, or PDF file." },
        { name: "Strip metadata", text: "The tool reads the file in your browser, removes all metadata (EXIF, XMP, IPTC, GPS coordinates, document properties), and writes a clean version." },
        { name: "Download the clean file", text: "Click Clean. Your file without metadata downloads immediately." },
      ],
      fr: [
        { name: "Téléversez votre fichier", text: "Cliquez sur la zone de dépôt ou faites glisser un fichier JPEG, PNG ou PDF." },
        { name: "Suppression des métadonnées", text: "L'outil lit le fichier dans votre navigateur, supprime toutes les métadonnées (EXIF, XMP, IPTC, coordonnées GPS, propriétés du document) et écrit une version propre." },
        { name: "Téléchargez le fichier propre", text: "Cliquez sur Nettoyer. Votre fichier sans métadonnées se télécharge immédiatement." },
      ],
    },
    about: {
      en: `Protect your privacy by removing hidden metadata from your photos and documents before sharing them online. ${SITE_CONFIG.shortName} strips GPS coordinates, camera settings, and personal identifiers from JPEGs and PDFs directly in your browser.\n\nYour files stay on your device throughout the entire process. Simply drop your files, click Clean, and download the privacy-protected versions. It's the easiest way to ensure you're not accidentally sharing more information than you intended.`,
      fr: `Protégez votre vie privée en supprimant les métadonnées cachées de vos photos et documents avant de les partager. ${SITE_CONFIG.shortName} retire les coordonnées GPS, les réglages de l'appareil et les identifiants personnels des fichiers JPEG et PDF directement dans votre navigateur.\n\nVos fichiers restent sur votre appareil pendant tout le processus. Déposez vos fichiers, cliquez sur Nettoyer et téléchargez les versions protégées. C'est le moyen le plus simple de ne pas partager d'informations sensibles par accident.`
    },
    faqs: {
      en: [
    { q: "What metadata is removed?", a: "For JPEG images: EXIF (camera model, date, GPS coordinates, orientation, shutter speed, ISO, etc.), IPTC (copyright, caption, keywords), and XMP data. For PDFs: author, title, creator application, creation date, modification date, and keywords." },
    { q: "Will removing EXIF data change the visual appearance of my photo?", a: "No. EXIF data is stored in a separate section of the JPEG file, separate from the image pixel data. Removing it has no effect on the colours, sharpness, or any visual aspect of the image." },
    { q: "Can location data really be extracted from my photos?", a: "Yes. JPEG photos taken on a smartphone typically include GPS coordinates in the EXIF data, accurate to within a few metres. Anyone who receives the photo and checks the metadata can see the exact location where it was taken. The Metadata Cleaner removes this data before you share." },
    { q: "Does PDF metadata contain personal information?", a: "Yes. PDFs created in Microsoft Word or Adobe Acrobat often embed the author's name (from the Windows username), the company name (from Office settings), the creation date, and the application used to create it. The Metadata Cleaner removes all of this from the PDF." },
    { q: "Is Metadata Cleaner free?", a: `Yes. ${SITE_CONFIG.name} Metadata Cleaner is completely free, with no account required and no usage limits.` },
      ],
      fr: [
        { q: "Comment supprimer les données EXIF d'une photo gratuitement ?", a: `Téléversez votre JPEG, PNG ou PDF dans le Nettoyeur de Métadonnées d'${SITE_CONFIG.name} et cliquez sur Nettoyer. L'outil supprime toutes les métadonnées EXIF, XMP, IPTC et GPS dans votre navigateur.` },
    { q: "Quelles métadonnées sont supprimées ?", a: "Pour les images JPEG : EXIF (modèle d'appareil, date, coordonnées GPS, orientation, etc.), IPTC et XMP. Pour les PDF : auteur, titre, application de création, date de création, date de modification et mots-clés." },
    { q: "La suppression des données EXIF modifiera-t-elle l'apparence visuelle de ma photo ?", a: "Non. Les données EXIF sont stockées dans une section séparée du fichier JPEG, indépendante des données de pixels. Leur suppression n'a aucun effet sur les couleurs, la netteté ou tout aspect visuel de l'image." },
    { q: "Les données de localisation peuvent-elles vraiment être extraites de mes photos ?", a: "Oui. Les photos JPEG prises sur un smartphone incluent généralement des coordonnées GPS dans les données EXIF, précises à quelques mètres près. Le Nettoyeur de Métadonnées supprime ces données avant que vous partagiez." },
    { q: "Les métadonnées PDF contiennent-elles des informations personnelles ?", a: "Oui. Les PDF créés dans Word ou Adobe Acrobat intègrent souvent le nom de l'auteur, le nom de l'entreprise, la date de création et l'application utilisée pour le créer." },
    { q: "Le Nettoyeur de Métadonnées est-il gratuit ?", a: `Oui. Le Nettoyeur de Métadonnées d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans limites d'utilisation.` },
      ],
    },
  },
  {
    internalSlug: "ai-text-scrubber",
    slugs: { en: "remove-ai-text-watermarks", fr: "supprimer-filigranes-texte-ia" },
    title: { en: `AI Text Scrubber - Remove AI Detection Patterns | ${SITE_CONFIG.name}`, fr: `Nettoyeur de Texte IA - Supprimer Filigranes IA | ${SITE_CONFIG.name}` },
    h1: { en: "AI Text Scrubber", fr: "Nettoyeur de Texte IA" },
    description: { en: "Remove invisible characters and AI-detection watermarks from text in your browser. Free, no upload, no account. Clean AI text watermarks.", fr: "Supprimez les caractères invisibles et filigranes de détection IA du texte dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["ai text watermark remover", "remove invisible characters from text", "ai detection remover", "clean ai generated text", "unicode zero width character remover", "ai watermark scrubber"], fr: ["supprimer filigrane texte ia", "enlever caractères invisibles texte", "nettoyeur détection ia", "nettoyer texte généré ia", "supprimer caractères zéro largeur", "scrubber texte ia"] },
    relatedTools: ["metadata-cleaner", "pdf-to-text", "txt-to-pdf", "checksum", "pdf-protect"],
    howItWorks: {
      en: [
        { name: "Paste or upload your text", text: "Paste text directly or upload a .txt file containing the text to clean." },
        { name: "Scrub hidden characters", text: "The tool scans for and removes zero-width characters, invisible Unicode codepoints, and other text-level AI watermarking patterns." },
        { name: "Download the clean text", text: "Click Scrub. Your cleaned text downloads as a .txt file or can be copied directly." },
      ],
      fr: [
        { name: "Collez ou téléversez votre texte", text: "Collez du texte directement ou téléversez un fichier .txt contenant le texte à nettoyer." },
        { name: "Suppression des caractères cachés", text: "L'outil scanne et supprime les caractères de largeur nulle, les points de code Unicode invisibles et autres modèles de filigranage de texte IA." },
        { name: "Téléchargez le texte propre", text: "Cliquez sur Nettoyer. Votre texte nettoyé se télécharge en fichier .txt ou peut être copié directement." },
      ],
    },
    about: {
      en: `Sanitize your text by removing sensitive information like names, emails, and phone numbers before sharing it with AI tools or other services. ${SITE_CONFIG.shortName} identifies and redacts personal data directly in your browser.\n\nAll text sanitization executes entirely client-side in your browser memory, ensuring your data remains completely private. Copy and paste your content, review the suggested redactions, and get a clean version ready for safe use. Ideal for developers and writers who need to protect confidentiality while using public AI models.`,
      fr: `Sécurisez vos textes en supprimant les informations sensibles comme les noms, e-mails et numéros de téléphone avant de les partager avec des outils d'IA. ${SITE_CONFIG.shortName} identifie et masque les données personnelles directement dans votre navigateur.\n\nTout le nettoyage de texte s'exécute en mémoire locale dans votre navigateur, garantissant une confidentialité totale. Copiez votre contenu, vérifiez les masquages suggérés et récupérez une version propre. Idéal pour protéger la confidentialité tout en utilisant des modèles d'IA publics.`
    },
    faqs: {
      en: [
    { q: "What are zero-width characters and why are they a problem?", a: "Zero-width characters are Unicode codepoints that take up no space and are invisible when rendered. They can be inserted between visible characters without changing the displayed text. They cause problems in code (syntax errors), databases (unexpected string lengths), and can be used as AI-generation fingerprints." },
    { q: "Does AI watermarking in text actually exist?", a: "Text-level watermarking via statistical token selection and semantic patterns is used in some commercial AI systems. Zero-width character insertion is a simpler technique that some platforms use. Whether a specific piece of text is watermarked depends on which system generated it and the configuration used." },
    { q: "Will scrubbing the text change its visible content?", a: "No. Only invisible codepoints and zero-width characters are removed. All visible characters, punctuation, spaces, and line breaks are preserved." },
    { q: "Can this tool bypass AI detection tools like Turnitin or GPTZero?", a: "The tool removes hidden character-level watermarks. AI detection tools like GPTZero primarily analyse writing style and statistical patterns in the visible text, which this tool does not change. It cannot guarantee that text will pass AI-content detectors." },
    { q: "Is AI Text Scrubber free?", a: `Yes. ${SITE_CONFIG.name} AI Text Scrubber is completely free, with no account required.` },
      ],
      fr: [
        { q: "Comment supprimer les filigranes IA du texte ?", a: `Collez votre texte ou téléversez un fichier .txt dans le Nettoyeur de Texte IA d'${SITE_CONFIG.name} et cliquez sur Nettoyer. L'outil scanne et supprime les caractères de largeur nulle et autres modèles de détection IA.` },
    { q: "Que sont les caractères de largeur nulle et pourquoi posent-ils problème ?", a: "Les caractères de largeur nulle sont des points de code Unicode qui ne prennent pas de place et sont invisibles. Ils peuvent être insérés entre des caractères visibles sans changer le texte affiché. Ils causent des problèmes dans le code et les bases de données." },
    { q: "Le filigranage IA dans le texte existe-t-il vraiment ?", a: "Le filigranage au niveau du texte via la sélection statistique de jetons et des modèles sémantiques est utilisé dans certains systèmes IA commerciaux. L'insertion de caractères de largeur nulle est une technique plus simple." },
    { q: "Le nettoyage changera-t-il le contenu visible du texte ?", a: "Non. Seuls les points de code invisibles et les caractères de largeur nulle sont supprimés. Tous les caractères visibles, la ponctuation, les espaces et les sauts de ligne sont préservés." },
    { q: "Cet outil peut-il contourner des outils de détection IA comme GPTZero ?", a: "L'outil supprime les filigranes au niveau des caractères cachés. Les outils de détection IA comme GPTZero analysent principalement le style d'écriture et les modèles statistiques dans le texte visible, ce que cet outil ne modifie pas." },
    { q: "Le Nettoyeur de Texte IA est-il gratuit ?", a: `Oui. Le Nettoyeur de Texte IA d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "password-generator",
    slugs: { en: "password-generator", fr: "generateur-mot-de-passe" },
    title: { en: `Password Generator - Secure, Free, No Signup | ${SITE_CONFIG.name}`, fr: `Générateur de Mot de Passe - Sécurisé, Gratuit | ${SITE_CONFIG.name}` },
    h1: { en: "Password Generator", fr: "Générateur de Mot de Passe" },
    description: { en: "Generate cryptographically secure passwords with entropy display. Free, no signup. Customise length, symbols, and character sets in your browser.", fr: "Générez des mots de passe cryptographiquement sécurisés avec affichage d'entropie. Gratuit, sans inscription. Personnalisez longueur et caractères." },
    keywords: { en: ["password generator", "secure password generator", "random password generator", "strong password creator", "cryptographic password generator", "free password generator"], fr: ["générateur mot de passe", "générateur mot de passe sécurisé", "créer mot de passe aléatoire", "générateur mot de passe fort", "mot de passe cryptographique", "générateur mot de passe gratuit"] },
    relatedTools: ["pdf-protect", "metadata-cleaner", "checksum", "unit-converter"],
    howItWorks: {
      en: [
        { name: "Configure your options", text: "Choose the password length (4–128 characters), and toggle character sets: uppercase, lowercase, numbers, and symbols." },
        { name: "Generate instantly", text: "The generator uses crypto.getRandomValues() (the browser's cryptographically secure random number generator) to produce the password." },
        { name: "Copy and use", text: "Click the copy button to copy the password to your clipboard. The entropy in bits is displayed alongside." },
      ],
      fr: [
        { name: "Configurez vos options", text: "Choisissez la longueur du mot de passe (4–128 caractères) et activez les jeux de caractères : majuscules, minuscules, chiffres et symboles." },
        { name: "Génération instantanée", text: "Le générateur utilise crypto.getRandomValues() (le générateur de nombres aléatoires cryptographiquement sécurisé du navigateur) pour produire le mot de passe." },
        { name: "Copiez et utilisez", text: "Cliquez sur le bouton de copie pour copier le mot de passe dans votre presse-papiers. L'entropie en bits est affichée à côté." },
      ],
    },
    about: {
      en: "Create strong, secure, and unique passwords instantly to protect your online accounts. Customize your password length and choose which character types to include, uppercase, lowercase, numbers, and symbols.\n\nThe generation happens entirely in your browser, so your new password is never transmitted over the internet or stored on a server. Use it to generate random strings for API keys, WiFi passwords, or any service that requires high security.",
      fr: "Créez instantanément des mots de passe forts, sécurisés et uniques pour protéger vos comptes en ligne. Personnalisez la longueur et choisissez les types de caractères à inclure : majuscules, minuscules, chiffres et symboles.\n\nLa génération se fait entièrement dans votre navigateur : votre nouveau mot de passe n'est jamais transmis sur Internet ni stocké sur un serveur. Utilisez-le pour vos clés API, mots de passe WiFi ou tout service nécessitant une sécurité maximale."
    },
    faqs: {
      en: [
    { q: "How long should a password be?", a: "A minimum of 16 characters is recommended for general accounts. For high-security accounts (banking, email, password manager master password), use 24 characters or more. The entropy display shows how many bits of randomness the password has, aim for 80+ bits." },
    { q: "What is password entropy?", a: "Entropy is a measure of how unpredictable a password is, expressed in bits. Each additional bit doubles the number of possible combinations. A 20-character password with uppercase, lowercase, numbers, and symbols has approximately 130 bits of entropy, effectively impossible to brute-force with current technology." },
    { q: "Is the generated password stored anywhere?", a: `No. The password is generated entirely in your browser's memory using crypto.getRandomValues(). It is never transmitted to any server. ${SITE_CONFIG.name} has no access to the passwords generated by this tool.` },
    { q: "What character sets should I include?", a: "For maximum security, include all four character types: uppercase (A–Z), lowercase (a–z), numbers (0–9), and symbols (!@#$%^&* etc.). If a site disallows certain characters, disable only the specific types that are blocked." },
    { q: "Is the Password Generator free?", a: `Yes. ${SITE_CONFIG.name} Password Generator is completely free, with no account required and no usage limits.` },
      ],
      fr: [
        { q: "Comment générer un mot de passe sécurisé gratuitement ?", a: `Allez dans le Générateur de Mot de Passe d'${SITE_CONFIG.name}, définissez votre longueur et options de caractères préférées, et cliquez sur Générer. L'outil utilise crypto.getRandomValues() pour produire le mot de passe instantanément.` },
    { q: "Quelle longueur doit avoir un mot de passe ?", a: "Un minimum de 16 caractères est recommandé pour les comptes généraux. Pour les comptes hautement sécurisés, utilisez 24 caractères ou plus. L'affichage d'entropie montre combien de bits d'aléatoire le mot de passe possède." },
    { q: "Qu'est-ce que l'entropie d'un mot de passe ?", a: "L'entropie est une mesure de l'imprévisibilité d'un mot de passe, exprimée en bits. Chaque bit supplémentaire double le nombre de combinaisons possibles." },
    { q: "Le mot de passe généré est-il stocké quelque part ?", a: "Non. Le mot de passe est généré entièrement dans la mémoire de votre navigateur avec crypto.getRandomValues(). Il n'est jamais transmis à un serveur." },
    { q: "Quels jeux de caractères inclure ?", a: "Pour une sécurité maximale, incluez les quatre types de caractères : majuscules (A–Z), minuscules (a–z), chiffres (0–9) et symboles." },
    { q: "Le Générateur de Mot de Passe est-il gratuit ?", a: `Oui. Le Générateur de Mot de Passe d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans limites d'utilisation.` },
      ],
    },
  },
  {
    internalSlug: "unit-converter",
    slugs: { en: "unit-converter", fr: "convertisseur-unites" },
    title: { en: `Unit Converter - Free, Online, 200+ Units | ${SITE_CONFIG.name}`, fr: `Convertisseur d'Unités - Gratuit, En Ligne, 200+ Unités | ${SITE_CONFIG.name}` },
    h1: { en: "Unit Converter", fr: "Convertisseur d'Unités" },
    description: { en: "Convert between 200+ units across 13 measurement categories in your browser. Free, no account. Length, weight, temperature, volume, and more.", fr: "Convertissez entre 200+ unités dans 13 catégories dans votre navigateur. Gratuit, sans compte. Longueur, poids, température, volume et plus." },
    keywords: { en: ["unit converter online free", "measurement converter", "metric to imperial converter", "length converter", "weight converter online", "temperature converter"], fr: ["convertisseur d'unités en ligne gratuit", "convertisseur de mesures", "convertisseur métrique impérial", "convertisseur de longueur", "convertisseur de poids", "convertisseur de température"] },
    relatedTools: ["currency-converter", "password-generator", "qr-code-generator"],
    howItWorks: {
      en: [
        { name: "Select a category", text: "Choose from 13 categories: length, weight, temperature, volume, area, speed, time, digital storage, energy, pressure, power, angle, or frequency." },
        { name: "Enter the value and unit", text: "Type the value in any unit in the category. All equivalent values in other units update instantly." },
        { name: "Read the result", text: "All conversions are shown simultaneously, so you can compare units at a glance." },
      ],
      fr: [
        { name: "Sélectionnez une catégorie", text: "Choisissez parmi 13 catégories : longueur, poids, température, volume, superficie, vitesse, temps, stockage numérique, énergie, pression, puissance, angle ou fréquence." },
        { name: "Entrez la valeur et l'unité", text: "Tapez la valeur dans n'importe quelle unité de la catégorie. Toutes les valeurs équivalentes dans les autres unités se mettent à jour instantanément." },
        { name: "Lisez le résultat", text: "Toutes les conversions sont affichées simultanément, vous permettant de comparer les unités en un coup d'œil." },
      ],
    },
    about: {
      en: `Convert measurements between hundreds of different units across length, weight, temperature, volume, and more. ${SITE_CONFIG.shortName} provides a comprehensive and easy-to-use interface for all your conversion needs, running entirely in your browser.\n\nSee all equivalent values simultaneously as you type, making it easy to compare different units at a glance. No data is sent to a server, and the tool works instantly for any conversion, from metric to imperial and beyond.`,
      fr: `Convertissez des mesures entre des centaines d'unités : longueur, poids, température, volume et plus encore. ${SITE_CONFIG.shortName} offre une interface complète et simple pour tous vos besoins, fonctionnant entièrement dans votre navigateur.\n\nVisualisez toutes les valeurs équivalentes en temps réel pour comparer les unités en un coup d'œil. Aucune donnée n'est envoyée à un serveur, et l'outil fonctionne instantanément pour toutes vos conversions, du métrique à l'impérial.`
    },
    faqs: {
      en: [
    { q: "What unit categories are supported?", a: "13 categories: length, mass/weight, temperature, volume, area, speed, time, digital storage, energy, pressure, power, angle, and frequency. Over 200 individual units are available across these categories." },
    { q: "How accurate are the conversions?", a: "Conversions use the standard SI definitions and internationally accepted conversion factors. All calculations are performed at full JavaScript floating-point precision (64-bit IEEE 754). For practical purposes, results are accurate to at least 10 significant figures." },
    { q: "Can I convert between metric and imperial units?", a: "Yes. The converter supports both metric (SI) and imperial/US customary units for all applicable categories. For example, in length: metres, kilometres, centimetres, millimetres (metric) alongside feet, inches, yards, miles, and nautical miles (imperial)." },
    { q: "Does the tool support temperature conversion including Kelvin?", a: "Yes. The temperature category supports Celsius, Fahrenheit, Kelvin, and Rankine. Temperature conversions use the exact conversion formulas (not simple multiplication) to handle the offset between scales correctly." },
    { q: "Is the Unit Converter free?", a: `Yes. ${SITE_CONFIG.name} Unit Converter is completely free, with no account required.` },
      ],
      fr: [
        { q: "Comment convertir des unités en ligne gratuitement ?", a: `Allez dans le Convertisseur d'Unités d'${SITE_CONFIG.name}, sélectionnez la catégorie de mesure, entrez une valeur dans n'importe quelle unité et toutes les valeurs équivalentes apparaissent instantanément.` },
    { q: "Quelles catégories d'unités sont supportées ?", a: "13 catégories : longueur, masse/poids, température, volume, superficie, vitesse, temps, stockage numérique, énergie, pression, puissance, angle et fréquence. Plus de 200 unités individuelles sont disponibles." },
    { q: "Quelle est la précision des conversions ?", a: "Les conversions utilisent les définitions SI standard et les facteurs de conversion internationalement acceptés. Tous les calculs sont effectués à pleine précision en virgule flottante JavaScript." },
    { q: "Puis-je convertir entre unités métriques et impériales ?", a: "Oui. Le convertisseur supporte les unités métriques (SI) et impériales/américaines pour toutes les catégories applicables." },
    { q: "L'outil supporte-t-il la conversion de température incluant Kelvin ?", a: "Oui. La catégorie température supporte Celsius, Fahrenheit, Kelvin et Rankine. Les conversions de température utilisent les formules de conversion exactes pour gérer correctement le décalage entre les échelles." },
    { q: "Le Convertisseur d'Unités est-il gratuit ?", a: `Oui. Le Convertisseur d'Unités d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
];
