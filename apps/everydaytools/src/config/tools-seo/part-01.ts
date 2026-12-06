import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart01: ToolSeoEntry[] = [
  {
    internalSlug: "pdf-to-word",
    slugs: { en: "convert-pdf-to-word", fr: "convertir-pdf-en-word" },
    title: {
      en: `PDF to Word Converter - Free, Online, No Signup | ${SITE_CONFIG.name}`,
      fr: `Convertir PDF en Word - Gratuit, En Ligne, Sans Inscription | ${SITE_CONFIG.name}`,
    },
    h1: { en: "PDF to Word Converter", fr: "Convertisseur PDF en Word" },
    description: {
      en: "Convert PDF files to editable Word (DOCX) documents with high precision. Zero permanent storage, no account required, free forever.",
      fr: "Convertissez des fichiers PDF en documents Word (DOCX) modifiables directement dans votre navigateur. Sans téléchargement, sans compte, gratuit.",
    },
    keywords: {
      en: ["pdf to word converter", "convert pdf to docx online", "free pdf to word", "pdf to word without software", "pdf to docx free", "how to convert pdf to word"],
      fr: ["convertir pdf en word", "pdf en docx gratuit", "convertisseur pdf word en ligne", "transformer pdf en word", "pdf vers word sans logiciel", "convertir pdf en docx"],
    },
    relatedTools: ["pdf-compress", "pdf-to-text", "txt-to-docx", "pdf-merge", "word-to-pdf"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF file into the drop zone. Files up to 50 MB are supported." },
        { name: "Convert automatically", text: `${SITE_CONFIG.name} extracts all text and structure from your PDF using your browser. Nothing is sent to a server.` },
        { name: "Download your DOCX", text: "Click Convert. Your Word document downloads automatically as a .docx file, ready to edit in Microsoft Word or Google Docs." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier PDF. Les fichiers jusqu'à 50 Mo sont acceptés." },
        { name: "Conversion automatique", text: `${SITE_CONFIG.name} extrait tout le texte et la structure de votre PDF dans votre navigateur. Rien n'est envoyé à un serveur.` },
        { name: "Téléchargez le DOCX", text: "Cliquez sur Convertir. Votre document Word se télécharge automatiquement au format .docx, prêt à être modifié." },
      ],
    },
    about: {
      en: `Convert any PDF into an editable Word document in seconds, directly in your browser. Whether it's a contract, report, or scanned form, ${SITE_CONFIG.shortName} extracts the text and structure from your file and delivers a ready-to-edit .docx without sending anything to a server.\n\nThis tool works best on PDFs created digitally, from a word processor, printer driver, or design app. Complex layouts with multi-column text, embedded graphics, or unusual fonts may need a quick tidy-up in Word after conversion, but the text content will be faithfully extracted. No account, no upload, no waiting.`,
      fr: `Convertissez n'importe quel PDF en document Word modifiable en quelques secondes, directement dans votre navigateur. Contrat, rapport ou formulaire: ${SITE_CONFIG.shortName} extrait le texte et la structure de votre fichier et génère un .docx prêt à éditer, sans rien envoyer à un serveur.\n\nCet outil fonctionne mieux sur les PDF créés numériquement. Les mises en page complexes (texte multi-colonnes, images intégrées, polices inhabituelles) peuvent nécessiter une légère retouche dans Word après la conversion, mais le contenu textuel sera fidèlement extrait. Sans compte, sans envoi, sans attente.`
    },
    faqs: {
      en: [
        { q: "Will the Word document look exactly like the PDF?", a: "Text and basic paragraph structure are preserved accurately. However, complex layouts such as multi-column pages, precise positioning, decorative fonts, or embedded graphics may not transfer perfectly. This is a limitation of the PDF format itself: PDFs store visual positions, not document structure. A manual touch-up in Word is often needed." },
        { q: "Can I convert a password-protected PDF to Word?", a: `If the PDF has an owner password restricting editing but no user password, the conversion will work normally. If the PDF requires a password to open, you will need to unlock it first. Use the Unlock PDF tool on ${SITE_CONFIG.name}, then convert.` },
        { q: "What file size limit applies?", a: "The PDF to Word Converter accepts files up to 50 MB. Most PDFs are well under this limit. Very large PDFs with hundreds of high-resolution images may exceed the limit, in that case, use the Compress PDF tool to reduce the file size first." },
        { q: "Is PDF to Word Converter free?", a: `Yes. ${SITE_CONFIG.name} PDF to Word Converter is completely free to use with no usage limits, no account required, and no watermarks on the output. It will remain free forever.` },
      ],
      fr: [
        { q: "Comment convertir un PDF en Word gratuitement en ligne ?", a: `Téléversez votre fichier PDF dans le convertisseur PDF en Word d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil s'exécute entièrement dans votre navigateur, extrait le texte de chaque page et génère un fichier DOCX téléchargeable instantanément. Sans compte, sans paiement.` },
        { q: "La conversion se fait-elle dans le navigateur ou sur un serveur ?", a: "Toute la conversion a lieu dans votre navigateur en JavaScript. Votre fichier PDF n'est jamais envoyé à un serveur. Vos données restent privées et l'outil fonctionne même hors connexion après le premier chargement de la page." },
        { q: "Le document Word sera-t-il identique au PDF ?", a: "Le texte et la structure de base des paragraphes sont préservés fidèlement. Les mises en page complexes (colonnes multiples, positionnement précis, polices décoratives, images intégrées) peuvent ne pas être reproduites parfaitement. Une retouche manuelle dans Word est souvent nécessaire." },
        { q: "Puis-je convertir un PDF protégé par mot de passe en Word ?", a: `Si le PDF a un mot de passe propriétaire restreignant la modification mais pas de mot de passe d'ouverture, la conversion fonctionne normalement. Si le PDF nécessite un mot de passe pour s'ouvrir, utilisez d'abord l'outil Déverrouiller PDF d'${SITE_CONFIG.name}.` },
        { q: "Quelle est la taille maximale des fichiers ?", a: "Le convertisseur accepte les fichiers jusqu'à 50 Mo. La plupart des PDF sont bien en dessous de cette limite. Pour les PDF très volumineux, utilisez d'abord l'outil Compresser PDF." },
        { q: "Le convertisseur PDF en Word est-il gratuit ?", a: `Oui. Le convertisseur PDF en Word d'${SITE_CONFIG.name} est entièrement gratuit, sans limite d'utilisation, sans compte requis et sans filigrane sur le résultat. Il restera gratuit indéfiniment.` },
      ],
    },
  },
  {
    internalSlug: "pdf-to-text",
    slugs: { en: "convert-pdf-to-text", fr: "convertir-pdf-en-texte" },
    title: {
      en: `PDF to Text Converter - Free, Online, No Signup | ${SITE_CONFIG.name}`,
      fr: `Convertir PDF en Texte - Gratuit, En Ligne, Sans Inscription | ${SITE_CONFIG.name}`,
    },
    h1: { en: "PDF to Text Converter", fr: "Convertisseur PDF en Texte" },
    description: {
      en: "Extract all text from a PDF file with instant processing. Zero permanent storage, no account needed. Download as plain TXT, free forever.",
      fr: "Extrayez tout le texte d'un PDF directement avec un traitement instantané. Sans stockage permanent, sans compte. Téléchargez en TXT, gratuit.",
    },
    keywords: {
      en: ["pdf to text converter", "extract text from pdf", "pdf to txt online free", "convert pdf to text without software", "pdf text extraction", "pdf to plaintext"],
      fr: ["convertir pdf en texte", "extraire texte pdf", "pdf en txt gratuit", "extraction texte pdf", "pdf vers texte en ligne", "convertir pdf en txt"],
    },
    relatedTools: ["pdf-to-word", "pdf-to-html", "txt-to-pdf", "pdf-compress", "word-to-text"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF. Files up to 50 MB are supported." },
        { name: "Extract text automatically", text: "The tool reads every page in your browser and extracts all text content in reading order. Nothing is sent to a server." },
        { name: "Download as TXT", text: "Click Convert. A plain .txt file containing all extracted text downloads to your device." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier PDF. Jusqu'à 50 Mo." },
        { name: "Extraction automatique", text: "L'outil lit chaque page dans votre navigateur et extrait tout le contenu textuel dans l'ordre de lecture. Rien n'est envoyé à un serveur." },
        { name: "Téléchargez en TXT", text: "Cliquez sur Convertir. Un fichier .txt contenant tout le texte extrait se télécharge sur votre appareil." },
      ],
    },
    about: {
      en: `Need the text out of a PDF? ${SITE_CONFIG.shortName} pulls every word from your file and delivers a clean, plain text file ready to paste, search, edit, or import anywhere. The entire extraction runs in your browser (your file never touches a server.\n\nThis tool works best on PDFs created digitally) from a word processor, design app, or exported report. Pages scanned from paper are stored as images and do not contain a text layer, so nothing can be extracted from them. For scanned pages, use the OCR tool instead.`,
      fr: `Besoin d'extraire le texte d'un PDF ? ${SITE_CONFIG.shortName} extrait chaque mot de votre fichier et livre un texte brut propre (prêt à coller, rechercher, modifier ou importer. Tout le traitement s'effectue dans votre navigateur, votre fichier ne quitte jamais votre appareil.\n\nCet outil fonctionne mieux sur les PDF créés numériquement) depuis un traitement de texte, une application de conception ou un rapport exporté. Les pages numérisées sont stockées sous forme d'images et ne contiennent pas de couche de texte extractible. Pour ces cas, utilisez l'outil OCR.`
    },
    faqs: {
      en: [
    { q: "Does this tool work with scanned PDFs?", a: "No. Scanned PDFs contain images of pages rather than actual text data. PDF to Text extraction only works on PDFs that were created digitally (for example, exported from Word or generated by a printer driver). For scanned PDFs, you need an OCR tool." },
    { q: "Is the extracted text in the correct reading order?", a: "For most standard PDFs, yes. Text is extracted from each page in reading order. Complex layouts (such as multi-column documents, footnotes, or side-by-side tables) may have text from different columns interleaved. Manual cleanup may be needed for such documents." },
    { q: "Can I extract text from a specific page range?", a: "The current version extracts text from all pages. To extract from specific pages only, split your PDF first using the Split PDF tool, then run the text extraction on the resulting file." },
    { q: "What happens to my PDF after conversion?", a: `Nothing is stored or transmitted. The entire conversion runs in your browser's memory. Once you close the tab or navigate away, the file data is gone. ${SITE_CONFIG.name} never sees your documents.` },
    { q: "Is PDF to Text Converter free?", a: `Yes. ${SITE_CONFIG.name} PDF to Text Converter is completely free with no usage limits, no account needed, and no watermarks on the output. It will remain free.` },
      ],
      fr: [
        { q: "Comment extraire du texte d'un PDF gratuitement ?", a: `Téléversez votre PDF dans le convertisseur PDF en Texte d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil s'exécute dans votre navigateur, extrait le texte de chaque page et vous permet de télécharger un fichier TXT. Sans logiciel, sans compte.` },
    { q: "Cet outil fonctionne-t-il avec les PDF numérisés ?", a: "Non. Les PDF numérisés contiennent des images de pages plutôt que des données textuelles. L'extraction ne fonctionne que sur les PDF créés numériquement (exportés depuis Word, LaTeX, etc.). Pour les PDF numérisés, un outil OCR est nécessaire." },
    { q: "Le texte extrait respecte-t-il l'ordre de lecture ?", a: "Pour la plupart des PDF standards, oui. Le texte est extrait page par page dans l'ordre de lecture. Les mises en page complexes (documents multi-colonnes, notes de bas de page, tableaux côte à côte) peuvent donner un texte entremêlé nécessitant une correction manuelle." },
    { q: "Puis-je extraire le texte d'une plage de pages spécifique ?", a: "La version actuelle extrait le texte de toutes les pages. Pour n'extraire que certaines pages, divisez d'abord votre PDF avec l'outil Diviser PDF, puis lancez l'extraction sur le fichier résultant." },
    { q: "Que devient mon PDF après la conversion ?", a: `Rien n'est stocké ni transmis. Toute la conversion s'effectue dans la mémoire du navigateur. Une fois l'onglet fermé, les données du fichier disparaissent. ${SITE_CONFIG.name} ne voit jamais vos documents.` },
    { q: "Le convertisseur PDF en Texte est-il gratuit ?", a: `Oui. Le convertisseur PDF en Texte d'${SITE_CONFIG.name} est entièrement gratuit, sans limite d'utilisation, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "pdf-to-html",
    slugs: { en: "convert-pdf-to-html", fr: "convertir-pdf-en-html" },
    title: {
      en: `PDF to HTML Converter - Free, Online, No Signup | ${SITE_CONFIG.name}`,
      fr: `Convertir PDF en HTML - Gratuit, En Ligne, Sans Inscription | ${SITE_CONFIG.name}`,
    },
    h1: { en: "PDF to HTML Converter", fr: "Convertisseur PDF en HTML" },
    description: {
      en: "Convert PDF content to HTML markup in your browser. No upload, no account, free. Ideal for publishing PDF content on the web.",
      fr: "Convertissez le contenu d'un PDF en HTML dans votre navigateur. Sans envoi, sans compte, gratuit. Idéal pour publier un PDF sur le web.",
    },
    keywords: {
      en: ["pdf to html converter", "convert pdf to html online", "pdf to html free", "pdf to web page", "export pdf as html", "pdf html conversion"],
      fr: ["convertir pdf en html", "pdf en html gratuit", "convertisseur pdf html en ligne", "pdf vers html", "exporter pdf en html", "pdf to html"],
    },
    relatedTools: ["pdf-to-text", "pdf-to-word", "html-to-pdf", "html-to-markdown", "word-to-html"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF file. Files up to 50 MB are supported." },
        { name: "Convert to HTML", text: "The tool extracts text and structure from your PDF in the browser and wraps it in clean HTML markup." },
        { name: "Download the HTML file", text: "Click Convert. An .html file downloads, ready to open in a browser or paste into a CMS." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre PDF. Jusqu'à 50 Mo acceptés." },
        { name: "Conversion en HTML", text: "L'outil extrait le texte et la structure de votre PDF dans le navigateur et les encapsule en balises HTML propres." },
        { name: "Téléchargez le fichier HTML", text: "Cliquez sur Convertir. Un fichier .html se télécharge, prêt à être ouvert dans un navigateur ou collé dans un CMS." },
      ],
    },
    about: {
      en: `Turn your PDF into HTML you can publish directly on a website or CMS. ${SITE_CONFIG.shortName} extracts the text from each page and structures it as clean HTML (no ads, no tracking, and no file uploads to any server.\n\nThe output is a web-ready HTML file with basic structure preserved, optimised for readability rather than pixel-perfect layout replication. Heavily formatted documents, tables, or embedded images may not translate perfectly) a quick review of the HTML before publishing is always a good idea.`,
      fr: `Transformez votre PDF en HTML publiable sur n'importe quel site web ou CMS. ${SITE_CONFIG.shortName} extrait le texte de chaque page et le structure en HTML propre (sans publicité, sans suivi, sans envoi de fichier à un serveur.\n\nLe fichier HTML produit préserve la structure de base pour une bonne lisibilité, sans chercher à reproduire le rendu visuel exact du PDF. Les mises en page complexes, les tableaux et les images intégrées peuvent ne pas être reproduits parfaitement) une relecture rapide avant publication est conseillée.`
    },
    faqs: {
      en: [
    { q: "Does the HTML output include the PDF's visual layout?", a: "The converter preserves text structure and basic paragraphs. It does not reproduce complex visual layouts, multi-column designs, or precise positioning. The output is clean, functional HTML suitable for web publishing, which you can then style with your own CSS." },
    { q: "Can I edit the HTML after converting?", a: "Yes. The downloaded .html file is a standard plain-text file that you can open in any text editor or code editor and modify freely. You can add CSS classes, adjust the markup, or paste the content into a CMS editor." },
    { q: "Are images from the PDF included in the HTML output?", a: "No. The current converter extracts text content only. Images embedded in PDFs are not included in the HTML output. If you need to include images, you would need to extract them separately and reference them manually in the HTML." },
    { q: "What is PDF to HTML conversion used for?", a: "Common uses include publishing research papers or reports on websites, converting product documentation from PDF to web format, migrating PDF-based content into a CMS, and making PDF content searchable and accessible on the web." },
    { q: "Is PDF to HTML Converter free?", a: `Yes. ${SITE_CONFIG.name} PDF to HTML Converter is completely free, with no account required and no file watermarks. All processing happens in your browser.` },
      ],
      fr: [
        { q: "Comment convertir un PDF en HTML gratuitement en ligne ?", a: `Téléversez votre PDF dans le convertisseur PDF en HTML d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil analyse le PDF, extrait le texte en paragraphes HTML et vous permet de télécharger le fichier HTML, sans compte, sans filigrane.` },
    { q: "Le HTML de sortie reproduit-il la mise en page du PDF ?", a: "Le convertisseur préserve la structure du texte et les paragraphes de base. Il ne reproduit pas les mises en page visuelles complexes, les colonnes ou le positionnement précis. Le résultat est un HTML propre et stylable avec CSS." },
    { q: "Puis-je modifier le HTML après la conversion ?", a: "Oui. Le fichier .html téléchargé est un fichier texte standard que vous pouvez ouvrir dans n'importe quel éditeur de texte et modifier librement. Vous pouvez ajouter des classes CSS, ajuster le balisage ou coller le contenu dans un éditeur CMS." },
    { q: "Les images du PDF sont-elles incluses dans le HTML ?", a: "Non. Le convertisseur extrait uniquement le contenu textuel. Les images intégrées dans les PDF ne sont pas incluses dans la sortie HTML." },
    { q: "À quoi sert la conversion PDF en HTML ?", a: "Parmi les usages courants : publier des rapports ou articles sur des sites web, convertir de la documentation produit en format web, migrer du contenu PDF dans un CMS, et rendre le contenu PDF indexable et accessible sur le web." },
    { q: "Le convertisseur PDF en HTML est-il gratuit ?", a: `Oui. Le convertisseur PDF en HTML d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane. Tout le traitement se fait dans votre navigateur.` },
      ],
    },
  },
  {
    internalSlug: "pdf-to-epub",
    slugs: { en: "convert-pdf-to-epub", fr: "convertir-pdf-en-epub" },
    title: {
      en: `PDF to EPUB Converter - Free, Online, No Signup | ${SITE_CONFIG.name}`,
      fr: `Convertir PDF en EPUB - Gratuit, En Ligne, Sans Inscription | ${SITE_CONFIG.name}`,
    },
    h1: { en: "PDF to EPUB Converter", fr: "Convertisseur PDF en EPUB" },
    description: {
      en: "Convert PDF files to EPUB e-book format in your browser. No upload, no account, free. Read your PDFs on any e-reader or Kindle.",
      fr: "Convertissez des PDF en e-books EPUB dans votre navigateur. Sans envoi, sans compte, gratuit. Lisez vos PDF sur n'importe quelle liseuse.",
    },
    keywords: {
      en: ["pdf to epub converter", "convert pdf to epub online free", "pdf to epub free", "pdf to ebook converter", "pdf to kindle", "pdf epub conversion"],
      fr: ["convertir pdf en epub", "pdf en epub gratuit", "convertisseur pdf epub en ligne", "pdf vers liseuse", "pdf en ebook", "pdf to epub"],
    },
    relatedTools: ["pdf-to-word", "word-to-epub", "pdf-to-text", "markdown-to-pdf", "word-to-markdown"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF file. Files up to 50 MB are supported." },
        { name: "Extract and package", text: "The tool extracts text from each page in your browser and packages it as a standard EPUB e-book file." },
        { name: "Download the EPUB", text: "Click Convert. Your .epub file downloads and can be opened on any e-reader, Kindle (via calibre), or reading app." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre PDF. Jusqu'à 50 Mo acceptés." },
        { name: "Extraction et emballage", text: "L'outil extrait le texte de chaque page dans votre navigateur et prépare un fichier e-book EPUB." },
        { name: "Téléchargez l'EPUB", text: "Cliquez sur Convertir. Votre fichier .epub se télécharge et peut être ouvert sur n'importe quelle liseuse ou application de lecture." },
      ],
    },
    about: {
      en: "Transform any PDF into an EPUB e-book that looks great on any screen, from a phone to a dedicated e-reader. Unlike PDFs, which lock text into fixed pages, EPUB flows naturally to any font size and device width, making it far more comfortable to read. Everything happens in your browser, with no file ever sent to a server.\n\nEPUB 3 is supported by Kobo, Apple Books, Nook, and most reading apps. Kindle users on firmware 5.16.2.1 or later can open EPUB files natively. For older Kindles, a free tool like Calibre converts EPUB to MOBI in seconds.",
      fr: "Transformez n'importe quel PDF en e-book EPUB qui s'affiche parfaitement sur n'importe quel écran, du téléphone à la liseuse dédiée. Contrairement au PDF, qui fige le texte en pages fixes, l'EPUB s'adapte à n'importe quelle taille de police et largeur d'écran pour une lecture vraiment confortable. Tout se passe dans votre navigateur, aucun fichier n'est envoyé à un serveur.\n\nL'EPUB 3 est pris en charge par Kobo, Apple Books, Nook et la plupart des applications de lecture. Les utilisateurs Kindle avec le firmware 5.16.2.1 ou ultérieur peuvent l'ouvrir nativement. Pour les anciens Kindle, un outil gratuit comme Calibre convertit l'EPUB en MOBI en quelques secondes."
    },
    faqs: {
      en: [
    { q: "Can I read the converted EPUB on my Kindle?", a: "Yes. Kindle devices running firmware 5.16.2.1 or later support EPUB natively. For older Kindles, transfer the EPUB to your computer and use the free Calibre app to convert it to MOBI format, then side-load to your Kindle." },
    { q: "Will the PDF's formatting be preserved in the EPUB?", a: "Text content and paragraph structure are preserved. EPUB is a reflowable format, so fixed page layouts, precise typographic positioning, and multi-column designs from the original PDF are not replicated. The output prioritises readable text that adapts to any screen size." },
    { q: "What e-readers and apps support EPUB?", a: "EPUB is supported by Kobo, Nook, Apple Books, Google Play Books, Moon+ Reader, Lithium, Kindle (firmware 5.16.2.1+), and virtually all reading apps. It is the most widely supported e-book format outside of Amazon's ecosystem." },
    { q: "Can I convert an EPUB back to PDF?", a: `${SITE_CONFIG.name} does not currently have a dedicated EPUB to PDF converter. However, you can use the free Calibre desktop app to convert EPUB to PDF, or open the EPUB in Apple Books or another reader and print to PDF.` },
    { q: "Is PDF to EPUB Converter free?", a: `Yes. ${SITE_CONFIG.name} PDF to EPUB Converter is completely free, with no account required and no restrictions on use. All processing happens in your browser.` },
      ],
      fr: [
        { q: "Comment convertir un PDF en EPUB gratuitement en ligne ?", a: `Téléversez votre PDF dans le convertisseur PDF en EPUB d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil s'exécute dans votre navigateur, extrait le texte, l'empaquète en EPUB et vous permet de télécharger le fichier instantanément.` },
    { q: "Puis-je lire l'EPUB converti sur ma liseuse Kindle ?", a: "Oui. Les appareils Kindle avec le firmware 5.16.2.1 ou supérieur supportent l'EPUB nativement. Pour les anciens Kindle, utilisez l'application gratuite Calibre pour convertir l'EPUB en MOBI, puis chargez-le sur votre Kindle." },
    { q: "La mise en forme du PDF sera-t-elle conservée dans l'EPUB ?", a: "Le contenu textuel et la structure des paragraphes sont préservés. L'EPUB étant un format à flux dynamique, les mises en page fixes, le positionnement typographique précis et les designs multi-colonnes du PDF ne sont pas reproduits." },
    { q: "Quelles liseuses et applications supportent l'EPUB ?", a: "L'EPUB est supporté par Kobo, Nook, Apple Books, Google Play Books, Moon+ Reader, Lithium, Kindle (firmware 5.16.2.1+) et pratiquement toutes les applications de lecture." },
    { q: "Puis-je reconvertir un EPUB en PDF ?", a: `${SITE_CONFIG.name} n'a pas de convertisseur EPUB en PDF dédié pour le moment. Vous pouvez utiliser l'application de bureau gratuite Calibre pour convertir EPUB en PDF.` },
    { q: "Le convertisseur PDF en EPUB est-il gratuit ?", a: `Oui. Le convertisseur PDF en EPUB d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis. Tout le traitement se fait dans votre navigateur.` },
      ],
    },
  },
  {
    internalSlug: "pdf-compress",
    slugs: { en: "compress-pdf", fr: "compresser-pdf" },
    title: {
      en: `Compress PDF Online Free - No Signup | ${SITE_CONFIG.name}`,
      fr: `Compresser PDF en Ligne Gratuit - Sans Inscription | ${SITE_CONFIG.name}`,
    },
    h1: { en: "Compress PDF", fr: "Compresser un PDF" },
    description: {
      en: "Reduce PDF file size online for free with isolated ephemeral processing. Zero storage, no account required. Smaller PDFs in seconds.",
      fr: "Réduisez la taille d'un PDF en ligne et gratuitement avec un traitement éphémère sécurisé. Sans stockage, sans compte. PDFs plus légers en secondes.",
    },
    keywords: {
      en: ["compress pdf online free", "reduce pdf file size", "pdf compressor", "shrink pdf online", "make pdf smaller", "pdf size reducer"],
      fr: ["compresser pdf en ligne gratuit", "réduire taille pdf", "compresseur pdf", "réduire poids pdf", "alléger pdf en ligne", "diminuer taille pdf"],
    },
    relatedTools: ["pdf-to-word", "pdf-merge", "pdf-split", "pdf-rotate", "image-compress"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Click the upload area or drag your PDF. Files up to 50 MB are supported." },
        { name: "Compress in the browser", text: "The tool processes your PDF in the browser, removing redundant data and optimising the file size." },
        { name: "Download the compressed PDF", text: "Click Compress. Your smaller PDF downloads instantly, the same content, less space." },
      ],
      fr: [
        { name: "Téléversez votre PDF", text: "Cliquez sur la zone de dépôt ou faites glisser votre PDF. Jusqu'à 50 Mo acceptés." },
        { name: "Compression dans le navigateur", text: "L'outil retraite votre PDF dans le navigateur, supprimant les données redondantes et optimisant la taille du fichier." },
        { name: "Téléchargez le PDF compressé", text: "Cliquez sur Compresser. Votre PDF allégé se télécharge instantanément, même contenu, moins d'espace." },
      ],
    },
    about: {
      en: `Shrink a PDF that is too large for email, upload, or storage (without losing visual quality. ${SITE_CONFIG.shortName} reduces file size by cleaning up the internal structure of your PDF, entirely in your browser. No cloud service, no account, no size limit beyond 50 MB.\n\nResults depend on what is inside the PDF. Text-heavy documents typically see modest reductions; PDFs with many embedded images can shrink considerably. Compression targets internal redundancy) it does not degrade visible text or image quality.`,
      fr: `Réduisez la taille d'un PDF trop volumineux pour un envoi par e-mail, un téléversement ou un stockage (sans perte de qualité visible. ${SITE_CONFIG.shortName} nettoie la structure interne de votre PDF directement dans votre navigateur. Aucun service cloud, aucun compte, aucune limite de taille au-delà de 50 Mo.\n\nLe résultat dépend du contenu du PDF. Les documents essentiellement textuels voient généralement une réduction modeste ; les PDF avec de nombreuses images intégrées peuvent être considérablement allégés. La compression cible les redondances internes) elle ne dégrade pas la qualité du texte ou des images.`
    },
    faqs: {
      en: [
    { q: "How much will my PDF be compressed?", a: "Compression results vary by PDF content. PDFs with many images can be reduced significantly, sometimes by 50% or more. Text-heavy PDFs with clean structure may see smaller reductions (10–30%). PDFs already compressed at creation offer less room for further reduction." },
    { q: "Will compression reduce the visual quality of my PDF?", a: `${SITE_CONFIG.name} uses structure-level compression, which removes redundant data without degrading text or image quality. The compressed PDF should look identical to the original when printed or displayed.` },
    { q: "Can I compress a PDF without losing quality?", a: "Yes. The Compress PDF tool focuses on removing internal redundancies and reprocessing the file structure, not on re-encoding images at lower quality. Visual content is preserved. For even smaller files, desktop tools that reduce image resolution may be more aggressive." },
    { q: "What is the maximum file size I can compress?", a: "The tool accepts PDFs up to 50 MB. Very large PDFs may take a few extra seconds in the browser. If your PDF exceeds the limit, try splitting it into smaller sections first using the Split PDF tool, then compressing each part." },
    { q: "Is Compress PDF free?", a: `Yes. ${SITE_CONFIG.name} Compress PDF is completely free, no account required, no usage limits, and no watermarks on the output.` },
      ],
      fr: [
        { q: "Comment compresser un PDF gratuitement en ligne ?", a: `Téléversez votre PDF dans l'outil Compresser PDF d'${SITE_CONFIG.name} et cliquez sur Compresser. L'outil optimise la structure interne du PDF dans un espace éphémère sécurisé, sans compte, sans filigrane. Le fichier compressé se télécharge en quelques secondes.` },
    { q: "De combien mon PDF sera-t-il compressé ?", a: "Les résultats varient selon le contenu. Les PDF avec de nombreuses images peuvent être réduits de 50 % ou plus. Les PDF principalement textuels voient des réductions plus modestes (10–30 %). Les PDF déjà compressés à la création offrent moins de marge de compression." },
    { q: "La compression réduit-elle la qualité visuelle de mon PDF ?", a: `${SITE_CONFIG.name} utilise une compression structurelle qui supprime les données redondantes sans dégrader la qualité du texte ou des images. Le PDF compressé devrait être visuellement identique à l'original.` },
    { q: "Puis-je compresser un PDF sans perte de qualité ?", a: "Oui. L'outil se concentre sur la suppression des redondances internes et le retraitement de la structure du fichier, sans ré-encoder les images à une qualité inférieure. Le contenu visuel est préservé." },
    { q: "Quelle est la taille maximale des fichiers acceptés ?", a: "L'outil accepte les PDF jusqu'à 50 Mo. Les PDF très volumineux peuvent prendre quelques secondes supplémentaires. Si votre PDF dépasse la limite, divisez-le d'abord avec l'outil Diviser PDF." },
    { q: "Compresser PDF est-il gratuit ?", a: `Oui. L'outil Compresser PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis, sans limites d'utilisation et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "pdf-merge",
    slugs: { en: "merge-pdf", fr: "fusionner-pdf" },
    title: { en: `Merge PDF Files Online Free - No Signup | ${SITE_CONFIG.name}`, fr: `Fusionner des PDF en Ligne Gratuit - Sans Inscription | ${SITE_CONFIG.name}` },
    h1: { en: "Merge PDFs", fr: "Fusionner des PDFs" },
    description: { en: "Combine multiple PDF files into one document instantly in your browser. No upload, no account. Free PDF merger online.", fr: "Combinez plusieurs fichiers PDF en un seul document dans votre navigateur. Sans envoi, sans compte. Fusionneur PDF gratuit en ligne." },
    keywords: { en: ["merge pdf online free", "combine pdf files", "pdf merger", "join pdf files", "merge multiple pdfs", "pdf combiner free"], fr: ["fusionner pdf en ligne gratuit", "combiner fichiers pdf", "fusionneur pdf", "assembler pdf", "réunir plusieurs pdf", "pdf merger gratuit"] },
    relatedTools: ["pdf-split", "pdf-compress", "pdf-rotate", "reorder-pdf", "pdf-page-numbers"],
    howItWorks: {
      en: [
        { name: "Upload your PDFs", text: "Click the upload area or drag multiple PDF files. You can add up to 20 files at once." },
        { name: "Arrange the order", text: "Drag files in the list to set the order they will appear in the merged document." },
        { name: "Download the merged PDF", text: "Click Merge. A single combined PDF downloads to your device." },
      ],
      fr: [
        { name: "Téléversez vos PDFs", text: "Cliquez sur la zone de dépôt ou faites glisser plusieurs fichiers PDF. Jusqu'à 20 fichiers à la fois." },
        { name: "Arrangez l'ordre", text: "Faites glisser les fichiers dans la liste pour définir l'ordre dans le document fusionné." },
        { name: "Téléchargez le PDF fusionné", text: "Cliquez sur Fusionner. Un seul PDF combiné se télécharge sur votre appareil." },
      ],
    },
    about: {
      en: "Combine multiple PDF files into one clean, continuous document, right in your browser, with no file uploads and no account required. Drop your files in the order you want them, then download the merged result.\n\nMerging PDFs is useful for combining invoices, assembling reports from separate chapters, or creating a single PDF portfolio from multiple sources. The tool preserves the content and page structure of each input file exactly. Up to 20 files can be merged in one operation.",
      fr: "Combinez plusieurs fichiers PDF en un seul document continu, directement dans votre navigateur, sans envoi de fichier et sans compte requis. Déposez vos fichiers dans l'ordre souhaité, puis téléchargez le résultat fusionné.\n\nLa fusion de PDF est utile pour regrouper des factures, assembler des rapports à partir de chapitres séparés, ou créer un portfolio PDF unique à partir de plusieurs sources. L'outil préserve fidèlement le contenu et la structure de pages de chaque fichier. Jusqu'à 20 fichiers peuvent être fusionnés en une seule opération."
    },
    faqs: {
      en: [
    { q: "How many PDF files can I merge at once?", a: "You can merge up to 20 PDF files in a single operation. If you need to combine more, merge them in batches, merge the first group, download the result, then upload it again with the remaining files." },
    { q: "Can I change the order of pages when merging?", a: "Yes. Before clicking Merge, you can drag the files in the upload list to change their order. The merged PDF will contain the pages in the sequence you specify." },
    { q: "Will the merged PDF be larger than the individual files combined?", a: "The merged PDF will typically be approximately equal in size to the sum of the input files. A small overhead from the merged PDF's internal structure may add a few KB. Use the Compress PDF tool to reduce the size of the merged result." },
    { q: "Can I merge password-protected PDFs?", a: "PDFs protected with a user password (required to open) cannot be merged directly. Use the Unlock PDF tool first to remove the password, then merge. Owner-restricted PDFs may merge without issues." },
    { q: "Is Merge PDF free?", a: `Yes. ${SITE_CONFIG.name} Merge PDF is completely free, no account required, and no watermarks are added to the output.` },
      ],
      fr: [
        { q: "Comment fusionner des fichiers PDF en ligne gratuitement ?", a: `Téléversez vos fichiers PDF dans l'outil Fusionner PDFs d'${SITE_CONFIG.name}, arrangez-les dans l'ordre souhaité et cliquez sur Fusionner. Le PDF combiné se télécharge en quelques secondes, sans envoi serveur, sans compte.` },
    { q: "Combien de fichiers PDF puis-je fusionner à la fois ?", a: "Vous pouvez fusionner jusqu'à 20 fichiers PDF en une seule opération. Pour en combiner davantage, fusionnez par lots, fusionnez le premier groupe, téléchargez le résultat, puis téléversez-le avec les fichiers restants." },
    { q: "Puis-je changer l'ordre des pages lors de la fusion ?", a: "Oui. Avant de cliquer sur Fusionner, vous pouvez faire glisser les fichiers dans la liste pour changer leur ordre. Le PDF fusionné contiendra les pages dans la séquence que vous avez spécifiée." },
    { q: "Le PDF fusionné sera-t-il plus grand que les fichiers individuels ?", a: "Le PDF fusionné sera généralement approximativement égal en taille à la somme des fichiers d'entrée. Utilisez l'outil Compresser PDF pour réduire la taille du résultat fusionné." },
    { q: "Puis-je fusionner des PDF protégés par mot de passe ?", a: "Les PDF protégés par un mot de passe d'ouverture ne peuvent pas être fusionnés directement. Utilisez d'abord l'outil Déverrouiller PDF pour supprimer le mot de passe, puis fusionnez." },
    { q: "Fusionner PDF est-il gratuit ?", a: `Oui. L'outil Fusionner PDFs d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane ajouté.` },
      ],
    },
  },
];
