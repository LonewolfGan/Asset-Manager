import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart20: ToolSeoEntry[] = [
  {
    internalSlug: "pptx-to-pdf",
    slugs: { en: "convert-powerpoint-to-pdf", fr: "convertir-powerpoint-en-pdf" },
    title: { en: `PowerPoint to PDF Converter - Free Online PPTX to PDF | ${SITE_CONFIG.name}`, fr: `Convertir PowerPoint en PDF - PPTX vers PDF Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "PowerPoint to PDF Converter", fr: "Convertisseur PowerPoint en PDF" },
    description: { en: "Convert PowerPoint presentations (.pptx) to PDF. Each slide becomes a PDF page (shareable, printable, and viewable without PowerPoint.", fr: "Convertissez des présentations PowerPoint (.pptx) en PDF. Chaque diapositive devient une page PDF) partageable et imprimable." },
    keywords: {
      en: ["powerpoint to pdf", "convert pptx to pdf online", "pptx pdf free", "presentation to pdf", "slides to pdf converter"],
      fr: ["powerpoint en pdf", "convertir pptx en pdf gratuit", "présentation en pdf", "diapositives en pdf"],
    },
    relatedTools: ["pptx-to-images", "pdf-compress", "pdf-merge", "pdf-to-pptx", "reorder-pdf"],
    howItWorks: {
      en: [
        { name: "Upload your PPTX file", text: "Drop a .pptx file. Each slide is rendered and queued for PDF output." },
        { name: "Each slide becomes a page", text: "Slides are rendered in order as PDF pages, preserving layout, fonts, and images." },
        { name: "Download the PDF", text: "Your PDF downloads immediately, ready to share, print, or archive." },
      ],
      fr: [
        { name: "Chargez votre fichier PPTX", text: "Déposez un fichier .pptx. Chaque diapositive est rendue et mise en file pour la sortie PDF." },
        { name: "Chaque diapositive devient une page", text: "Les diapositives sont rendues dans l'ordre en pages PDF, en préservant la mise en page, les polices et les images." },
        { name: "Téléchargez le PDF", text: "Votre PDF se télécharge immédiatement, prêt à partager, imprimer ou archiver." },
      ],
    },
    about: {
      en: "PDF is the universal presentation format, readable on any device without PowerPoint, preserving layout regardless of fonts or OS. Sharing presentations as PDFs prevents accidental edits, ensures consistent rendering, and keeps file sizes manageable.",
      fr: "Le PDF est le format de présentation universel, lisible sur n'importe quel appareil sans PowerPoint, préservant la mise en page indépendamment des polices ou du système d'exploitation. Partager des présentations en PDF prévient les modifications accidentelles.",
    },
    faqs: {
      en: [
        { q: "Will animations and videos be in the PDF?", a: "No. PDFs are static, each slide is rendered as a single page showing the fully-built state. Animations, embedded videos, and sound are removed." },
        { q: "Can I convert only specific slides?", a: "Currently the converter exports all slides. To export a subset, use the Reorder PDF Pages tool after conversion to remove unwanted pages." },
        { q: "Is PowerPoint to PDF Converter free?", a: `Yes. ${SITE_CONFIG.shortName} PowerPoint to PDF Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Les animations et vidéos seront-elles dans le PDF ?", a: "Non. Les PDF sont statiques, chaque diapositive est rendue comme une seule page. Les animations, vidéos intégrées et sons sont supprimés." },
        { q: "Puis-je convertir uniquement certaines diapositives ?", a: "Actuellement, le convertisseur exporte toutes les diapositives. Pour exporter un sous-ensemble, utilisez l'outil Réorganiser les pages PDF après la conversion." },
        { q: "Le convertisseur PowerPoint en PDF est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} PowerPoint en PDF est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "qr-code-generator",
    slugs: { en: "qr-code-generator", fr: "generateur-qr-code" },
    title: { en: `QR Code Generator - Free, No Signup | ${SITE_CONFIG.name}`, fr: `Générateur de QR Code - Gratuit, Sans Inscription | ${SITE_CONFIG.name}` },
    h1: { en: "QR Code Generator", fr: "Générateur de QR Code" },
    description: { en: "Generate QR codes for URLs, text, Wi-Fi credentials, or contact cards (vCard). Download as PNG or SVG, free, no account.", fr: "Générez des QR codes pour URL, texte, Wi-Fi ou cartes de contact (vCard). Téléchargez en PNG ou SVG." },
    keywords: {
      en: ["qr code generator free", "create qr code online", "wifi qr code generator", "url to qr code", "vcard qr code", "qr code download"],
      fr: ["générateur qr code gratuit", "créer qr code en ligne", "qr code wifi", "url en qr code", "qr code téléchargement"],
    },
    relatedTools: ["url-encoder", "base64", "password-generator", "unit-converter"],
    howItWorks: {
      en: [
        { name: "Choose content type", text: "Select URL, plain text, Wi-Fi (SSID + password + security type), or Contact (vCard with name, phone, email)." },
        { name: "Enter your data", text: "Fill in the fields. The QR code preview updates in real time." },
        { name: "Download", text: "Download the QR code as a PNG for digital use or SVG for scalable print use." },
      ],
      fr: [
        { name: "Choisissez le type de contenu", text: "Sélectionnez URL, texte brut, Wi-Fi (SSID + mot de passe + type de sécurité) ou Contact (vCard)." },
        { name: "Entrez vos données", text: "Remplissez les champs. L'aperçu du QR code se met à jour en temps réel." },
        { name: "Téléchargez", text: "Téléchargez le QR code en PNG pour un usage numérique ou en SVG pour une impression évolutive." },
      ],
    },
    about: {
      en: "QR codes are two-dimensional barcodes that encode data as a pattern of black and white squares. Smartphones scan them instantly with the camera app. Common uses include linking to websites, sharing Wi-Fi credentials without typing, sharing contact details, and redirecting printed materials to web content.",
      fr: "Les QR codes sont des codes-barres bidimensionnels qui encodent des données sous forme de motif de carrés noirs et blancs. Les smartphones les scannent instantanément avec l'application caméra. Utilisations courantes : liens vers des sites web, partage d'identifiants Wi-Fi, partage de coordonnées.",
    },
    faqs: {
      en: [
        { q: "What is the maximum amount of data a QR code can hold?", a: "QR codes can hold up to about 3,000 alphanumeric characters. Longer data produces denser, harder-to-scan codes. For URLs, keep links short using a URL shortener for best scannability." },
        { q: "Can QR codes expire?", a: "QR codes themselves do not expire, they are just encoded data. If a QR code points to a URL, it will stop working if the URL becomes unavailable." },
        { q: "Is QR Code Generator free?", a: `Yes. ${SITE_CONFIG.shortName} QR Code Generator is completely free with no account required.` },
      ],
      fr: [
        { q: "Quelle est la quantité maximale de données qu'un QR code peut contenir ?", a: "Les QR codes peuvent contenir jusqu'à environ 3 000 caractères alphanumériques. Les données plus longues produisent des codes plus denses, plus difficiles à scanner. Pour les URL, gardez les liens courts." },
        { q: "Les QR codes expirent-ils ?", a: "Les QR codes eux-mêmes n'expirent pas, ce sont juste des données encodées. Si un QR code pointe vers une URL, il cessera de fonctionner si l'URL devient indisponible." },
        { q: "Le générateur de QR code est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} QR Code Generator est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "reorder-pdf",
    slugs: { en: "reorder-pdf-pages", fr: "reorganiser-pages-pdf" },
    title: { en: `Reorder PDF Pages - Drag & Drop Page Manager | ${SITE_CONFIG.name}`, fr: `Réorganiser les Pages PDF - Gestionnaire par Glisser-Déposer | ${SITE_CONFIG.name}` },
    h1: { en: "Reorder PDF Pages", fr: "Réorganiser les Pages PDF" },
    description: { en: "Drag and drop to reorder, delete, and rearrange pages in a PDF. Preview thumbnails for every page. Download the reorganised PDF.", fr: "Glissez-déposez pour réorganiser, supprimer et déplacer les pages d'un PDF. Aperçu miniature de chaque page." },
    keywords: {
      en: ["reorder pdf pages", "rearrange pdf pages online", "drag drop pdf pages", "delete pdf pages free", "pdf page manager"],
      fr: ["réorganiser pages pdf", "déplacer pages pdf en ligne", "glisser déposer pages pdf", "supprimer pages pdf gratuit"],
    },
    relatedTools: ["pdf-split", "pdf-merge", "pdf-rotate", "pdf-compress", "pdf-page-numbers"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Drop a PDF file. All pages are rendered as thumbnails so you can see what each contains." },
        { name: "Drag to reorder", text: "Drag thumbnail cards to rearrange the page order. Click the delete icon on any card to remove that page." },
        { name: "Download the result", text: "Click Save. The reordered PDF downloads with the pages in the new order." },
      ],
      fr: [
        { name: "Chargez votre PDF", text: "Déposez un fichier PDF. Toutes les pages sont rendues sous forme de miniatures." },
        { name: "Glissez pour réorganiser", text: "Faites glisser les vignettes pour réorganiser l'ordre des pages. Cliquez sur l'icône de suppression pour retirer une page." },
        { name: "Téléchargez le résultat", text: "Cliquez sur Enregistrer. Le PDF réorganisé se télécharge avec les pages dans le nouvel ordre." },
      ],
    },
    about: {
      en: "PDF page management is one of the most common document tasks, removing a blank page, moving an appendix to the front, or reversing the scan order of a batch of documents. This tool lets you see every page and drag them into exactly the order you need.",
      fr: "La gestion des pages PDF est l'une des tâches documentaires les plus courantes, supprimer une page blanche, déplacer une annexe en tête, ou inverser l'ordre de numérisation d'un lot de documents.",
    },
    faqs: {
      en: [
        { q: "Is there a page limit?", a: "The tool handles PDFs with hundreds of pages, but rendering thumbnails for very large PDFs (200+ pages) may take a few seconds." },
        { q: "Can I undo a deleted page?", a: "Yes. Deleted pages are removed from the visual order but not saved until you click Download. Refresh the page to start over with the original file." },
        { q: "Is Reorder PDF Pages free?", a: `Yes. ${SITE_CONFIG.shortName} Reorder PDF Pages is completely free with no account required.` },
      ],
      fr: [
        { q: "Y a-t-il une limite de pages ?", a: "L'outil gère les PDF avec des centaines de pages, mais le rendu des miniatures pour les très grands PDF (200+ pages) peut prendre quelques secondes." },
        { q: "Puis-je annuler une page supprimée ?", a: "Oui. Les pages supprimées sont retirées de l'ordre visuel mais pas sauvegardées jusqu'à ce que vous cliquiez sur Télécharger. Actualisez la page pour recommencer avec le fichier original." },
        { q: "Réorganiser les pages PDF est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Reorder PDF Pages est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "url-encoder",
    slugs: { en: "url-encoder-decoder", fr: "encodeur-decodeur-url" },
    title: { en: `URL Encoder / Decoder - Free Online Tool | ${SITE_CONFIG.name}`, fr: `Encodeur / Décodeur URL - Outil Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "URL Encoder / Decoder", fr: "Encodeur / Décodeur URL" },
    description: { en: "Encode or decode URL components instantly. Converts special characters to percent-encoding (%20, %2F, etc.) and back.", fr: "Encodez ou décodez des composants URL instantanément. Convertit les caractères spéciaux en encodage pourcent (%20, etc.)." },
    keywords: {
      en: ["url encoder decoder online", "percent encoding online", "encode url free", "decode url online", "urlencode urldecode", "url escape characters"],
      fr: ["encodeur decodeur url en ligne", "encodage pourcent", "encoder url gratuit", "decoder url en ligne", "urlencode urldecode"],
    },
    relatedTools: ["base64", "json-formatter", "qr-code-generator", "html-formatter", "word-counter"],
    howItWorks: {
      en: [
        { name: "Paste your URL or text", text: "Paste a full URL or just a text value into the input field." },
        { name: "Choose Encode or Decode", text: "Encode converts special characters to percent-encoding (e.g., spaces become %20). Decode reverses this." },
        { name: "Copy the result", text: "The converted text appears instantly. Click Copy to grab it." },
      ],
      fr: [
        { name: "Collez votre URL ou texte", text: "Collez une URL complète ou juste une valeur textuelle dans le champ d'entrée." },
        { name: "Choisissez Encoder ou Décoder", text: "L'encodage convertit les caractères spéciaux en encodage pourcent (par ex., les espaces deviennent %20). Le décodage inverse cela." },
        { name: "Copiez le résultat", text: "Le texte converti apparaît instantanément. Cliquez sur Copier." },
      ],
    },
    about: {
      en: "URLs can only contain a limited set of characters. Special characters (spaces, accents, slashes, ampersands) must be percent-encoded when used in query strings or path segments. URL encoding is essential when building API requests, constructing query parameters, or debugging web traffic.",
      fr: "Les URL ne peuvent contenir qu'un ensemble limité de caractères. Les caractères spéciaux (espaces, accents, barres obliques, esperluettes) doivent être encodés en pourcentage lorsqu'ils sont utilisés dans des chaînes de requête ou des segments de chemin.",
    },
    faqs: {
      en: [
        { q: "What is the difference between encodeURI and encodeURIComponent?", a: "encodeURI encodes a full URL, preserving characters like /, :, and # that have structural meaning. encodeURIComponent encodes a single component (e.g., a query parameter value), converting those structural characters too. This tool encodes components by default." },
        { q: "Why is a space encoded as %20 sometimes and + other times?", a: "In the query string of a form submission (application/x-www-form-urlencoded), spaces are encoded as +. In other URL contexts, the correct encoding is %20. This tool uses %20 (RFC 3986 standard)." },
        { q: "Is URL Encoder / Decoder free?", a: `Yes. ${SITE_CONFIG.shortName} URL Encoder / Decoder is completely free with no account required.` },
      ],
      fr: [
        { q: "Quelle est la différence entre encodeURI et encodeURIComponent ?", a: "encodeURI encode une URL complète, en préservant les caractères comme /, : et # qui ont une signification structurelle. encodeURIComponent encode un seul composant (par ex., une valeur de paramètre de requête), convertissant également ces caractères structurels." },
        { q: "Pourquoi un espace est-il encodé comme %20 ou + selon les cas ?", a: "Dans la chaîne de requête d'une soumission de formulaire, les espaces sont encodés comme +. Dans d'autres contextes d'URL, l'encodage correct est %20. Cet outil utilise %20 (standard RFC 3986)." },
        { q: "L'encodeur/décodeur URL est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} URL Encoder / Decoder est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "watermark-image",
    slugs: { en: "add-watermark-to-image", fr: "ajouter-filigrane-image" },
    title: { en: `Add Watermark to Image - Free Online Tool | ${SITE_CONFIG.name}`, fr: `Ajouter un Filigrane à une Image - Outil Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Add Watermark to Image", fr: "Ajouter un Filigrane à une Image" },
    description: { en: "Add text watermarks to images with custom position, opacity, font size, and color. Supports PNG, JPEG, and WebP.", fr: "Ajoutez des filigranes texte à des images avec position, opacité, taille de police et couleur personnalisées. PNG, JPEG, WebP." },
    keywords: {
      en: ["add watermark to image online", "image watermark free", "text watermark photo", "watermark picture online", "custom watermark photo"],
      fr: ["ajouter filigrane image en ligne", "filigrane photo gratuit", "filigrane texte image", "watermark photo en ligne"],
    },
    relatedTools: ["flip-rotate-image", "image-resize", "image-compress", "image-crop", "background-remover"],
    howItWorks: {
      en: [
        { name: "Upload your image", text: "Drop or select a PNG, JPEG, or WebP image. A live preview shows the watermark position." },
        { name: "Configure the watermark", text: "Enter the watermark text, then adjust font size, color, opacity (0–100%), and position (9 anchor points or free drag)." },
        { name: "Download", text: "Click Apply & Download. The watermarked image downloads in the same format as the original." },
      ],
      fr: [
        { name: "Chargez votre image", text: "Déposez ou sélectionnez une image PNG, JPEG ou WebP. Un aperçu en direct montre la position du filigrane." },
        { name: "Configurez le filigrane", text: "Entrez le texte du filigrane, puis ajustez la taille de police, la couleur, l'opacité (0–100 %) et la position (9 points d'ancrage ou glissement libre)." },
        { name: "Téléchargez", text: "Cliquez sur Appliquer et Télécharger. L'image avec filigrane se télécharge dans le même format que l'original." },
      ],
    },
    about: {
      en: "Watermarks protect intellectual property by visibly marking images with a name, copyright notice, or website URL. A well-placed semi-transparent watermark makes unauthorised use obvious while keeping the image presentable. This tool lets you place text watermarks precisely without installing any software.",
      fr: "Les filigranes protègent la propriété intellectuelle en marquant visiblement les images avec un nom, une notice de copyright ou une URL de site Web. Un filigrane semi-transparent bien placé rend l'utilisation non autorisée évidente tout en gardant l'image présentable.",
    },
    faqs: {
      en: [
        { q: "Can I add an image watermark instead of text?", a: "Currently only text watermarks are supported. For image-over-image compositing, use image editing software such as GIMP or Photoshop." },
        { q: "Does adding a watermark reduce image quality?", a: "No. The watermark is rendered on a canvas copy of the original image and exported at the same resolution. JPEG output may have minor compression artefacts depending on the quality setting." },
        { q: "Is Add Watermark free?", a: `Yes. ${SITE_CONFIG.shortName} Add Watermark to Image is completely free with no account required.` },
      ],
      fr: [
        { q: "Puis-je ajouter un filigrane image plutôt que texte ?", a: "Actuellement, seuls les filigranes texte sont pris en charge. Pour la composition image sur image, utilisez un logiciel d'édition d'images comme GIMP ou Photoshop." },
        { q: "L'ajout d'un filigrane réduit-il la qualité de l'image ?", a: "Non. Le filigrane est rendu sur une copie canvas de l'image originale et exporté à la même résolution." },
        { q: "Ajouter un filigrane est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Add Watermark to Image est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "word-counter",
    slugs: { en: "word-character-counter", fr: "compteur-mots-caracteres" },
    title: { en: `Word & Character Counter - Free Online Tool | ${SITE_CONFIG.name}`, fr: `Compteur de Mots et Caractères - Outil Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Word & Character Counter", fr: "Compteur de Mots et Caractères" },
    description: { en: "Count words, characters (with/without spaces), sentences, paragraphs, and estimated reading time. Paste any text to analyze instantly.", fr: "Comptez mots, caractères (avec/sans espaces), phrases, paragraphes et temps de lecture estimé. Collez n'importe quel texte." },
    keywords: {
      en: ["word counter online", "character counter free", "count words online", "word count tool", "reading time calculator", "sentence counter"],
      fr: ["compteur de mots en ligne", "compteur de caractères gratuit", "compter mots en ligne", "outil de comptage de mots", "calculateur temps de lecture"],
    },
    relatedTools: ["lorem-ipsum", "url-encoder", "word-to-pdf", "html-formatter", "json-formatter"],
    howItWorks: {
      en: [
        { name: "Paste or type your text", text: "Drop text directly into the editor. Word, character, sentence, and paragraph counts update as you type." },
        { name: "Review statistics", text: "See word count, character count (with and without spaces), sentence count, paragraph count, and estimated reading time at 200 WPM." },
        { name: "Use for any text", text: "Perfect for essays, tweets, SEO meta descriptions, SMS messages, or any content with a length requirement." },
      ],
      fr: [
        { name: "Collez ou tapez votre texte", text: "Déposez du texte directement dans l'éditeur. Les comptages de mots, caractères, phrases et paragraphes se mettent à jour au fur et à mesure de la frappe." },
        { name: "Consultez les statistiques", text: "Voir le nombre de mots, de caractères (avec et sans espaces), de phrases, de paragraphes et le temps de lecture estimé à 200 MPM." },
        { name: "Utilisez pour n'importe quel texte", text: "Parfait pour les essais, tweets, méta-descriptions SEO, messages SMS ou tout contenu avec une contrainte de longueur." },
      ],
    },
    about: {
      en: "Word and character counts matter in many contexts: academic papers with word limits, tweets (280 characters), SMS (160 characters), meta descriptions (155 characters), LinkedIn posts, and book chapters. This tool gives you an instant breakdown of every text metric without pasting into Word or Google Docs.",
      fr: "Les comptages de mots et de caractères sont importants dans de nombreux contextes : dissertations avec limites de mots, tweets (280 caractères), SMS (160 caractères), méta-descriptions (155 caractères), publications LinkedIn et chapitres de livres.",
    },
    faqs: {
      en: [
        { q: "Does the word counter work with languages other than English?", a: "Yes. Words are counted by splitting on whitespace, which works for any space-separated language. Character counting is Unicode-aware, so accented characters, CJK characters, and emoji are each counted as one character." },
        { q: "What counts as a word?", a: "Any sequence of non-whitespace characters. Hyphenated words (e.g., 'well-known') count as one word. Numbers and punctuation are included if attached to letters." },
        { q: "Is the Word Counter free?", a: `Yes. ${SITE_CONFIG.shortName} Word & Character Counter is completely free with no account required.` },
      ],
      fr: [
        { q: "Le compteur de mots fonctionne-t-il avec des langues autres que l'anglais ?", a: "Oui. Les mots sont comptés en divisant sur les espaces blancs, ce qui fonctionne pour toute langue séparée par des espaces. Le comptage des caractères est compatible Unicode, donc les caractères accentués, CJK et emojis comptent chacun comme un caractère." },
        { q: "Qu'est-ce qui compte comme un mot ?", a: "Toute séquence de caractères non-espaces. Les mots avec trait d'union (par ex., 'bien-connu') comptent comme un seul mot." },
        { q: "Le compteur de mots est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Word & Character Counter est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "word-to-markdown",
    slugs: { en: "convert-word-to-markdown", fr: "convertir-word-en-markdown" },
    title: { en: `Word to Markdown Converter - Free DOCX to MD | ${SITE_CONFIG.name}`, fr: `Convertir Word en Markdown - DOCX vers MD Gratuit | ${SITE_CONFIG.name}` },
    h1: { en: "Word to Markdown Converter", fr: "Convertisseur Word en Markdown" },
    description: { en: "Convert DOCX files to clean Markdown. Preserves headings, lists, bold, italic, links, and tables. Ready for GitHub, Notion, or any Markdown editor.", fr: "Convertissez des fichiers DOCX en Markdown propre. Préserve titres, listes, gras, italique, liens et tableaux." },
    keywords: {
      en: ["word to markdown converter", "docx to markdown online", "convert word to md", "docx md free", "word document to markdown"],
      fr: ["convertir word en markdown", "docx en markdown en ligne", "word en md gratuit", "document word en markdown"],
    },
    relatedTools: ["html-to-markdown", "markdown-to-pdf", "word-to-text", "word-to-html", "markdown-to-docx"],
    howItWorks: {
      en: [
        { name: "Upload your DOCX", text: "Drop a .docx file. The document is parsed for its structural content." },
        { name: "Convert to Markdown", text: "Headings become # symbols, bold becomes **text**, lists become - or 1. syntax, and links are preserved as [text](url)." },
        { name: "Copy or download", text: "Copy the Markdown directly or download as a .md file for use in any editor." },
      ],
      fr: [
        { name: "Chargez votre DOCX", text: "Déposez un fichier .docx. Le document est analysé pour son contenu structurel." },
        { name: "Conversion en Markdown", text: "Les titres deviennent des symboles #, le gras devient **texte**, les listes deviennent la syntaxe - ou 1., et les liens sont préservés." },
        { name: "Copiez ou téléchargez", text: "Copiez le Markdown directement ou téléchargez en fichier .md pour utilisation dans n'importe quel éditeur." },
      ],
    },
    about: {
      en: "Markdown has become the default writing format for documentation, GitHub READMEs, Notion pages, and static site generators. Converting Word documents to Markdown strips proprietary formatting while preserving the document's structure and meaning, making it easy to publish Word content anywhere Markdown is accepted.",
      fr: "Markdown est devenu le format d'écriture par défaut pour la documentation, les README GitHub, les pages Notion et les générateurs de sites statiques. Convertir des documents Word en Markdown supprime la mise en forme propriétaire tout en préservant la structure et le sens du document.",
    },
    faqs: {
      en: [
        { q: "Are images in the DOCX included?", a: "Images embedded in the Word document are not currently extracted. Only text content and structure (headings, lists, tables, formatting) are converted." },
        { q: "What Word formatting maps to Markdown?", a: "Heading styles (Heading 1–6) → # to ######. Bold → **bold**. Italic → *italic*. Hyperlinks → [text](url). Numbered and bulleted lists → 1. and - syntax. Simple tables → Markdown table pipes." },
        { q: "Is Word to Markdown free?", a: `Yes. ${SITE_CONFIG.shortName} Word to Markdown Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Les images dans le DOCX sont-elles incluses ?", a: "Les images intégrées dans le document Word ne sont pas actuellement extraites. Seul le contenu texte et la structure sont convertis." },
        { q: "Quel formatage Word correspond à Markdown ?", a: "Styles de titre (Titre 1–6) → # à ######. Gras → **gras**. Italique → *italique*. Hyperliens → [texte](url). Listes numérotées et à puces → 1. et - syntaxe." },
        { q: "Word en Markdown est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Word to Markdown Converter est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "word-to-pdf",
    slugs: { en: "convert-word-to-pdf", fr: "convertir-word-en-pdf" },
    title: { en: `Word to PDF Converter - Free DOCX to PDF Online | ${SITE_CONFIG.name}`, fr: `Convertir Word en PDF - DOCX vers PDF Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Word to PDF Converter", fr: "Convertisseur Word en PDF" },
    description: { en: "Convert Word documents (.docx, .doc) to PDF. Preserves text, headings, lists, and basic formatting. No signup, zero permanent storage.", fr: "Convertissez des documents Word (.docx, .doc) en PDF. Préserve texte, titres, listes et mise en forme de base. Sans inscription, zéro stockage permanent." },
    keywords: {
      en: ["word to pdf converter", "convert docx to pdf online", "doc to pdf free", "word document to pdf", "docx pdf online"],
      fr: ["convertir word en pdf", "docx en pdf en ligne gratuit", "doc en pdf", "document word en pdf", "convertisseur word pdf"],
    },
    relatedTools: ["word-to-text", "pdf-compress", "txt-to-pdf", "pdf-merge", "markdown-to-pdf"],
    howItWorks: {
      en: [
        { name: "Upload your Word document", text: "Drop a .docx or .doc file. The document content is extracted." },
        { name: "Convert to PDF", text: "Text, headings, paragraphs, lists, and basic formatting are rendered into a clean, paginated PDF." },
        { name: "Download the PDF", text: "Your PDF downloads immediately, ready to share or print." },
      ],
      fr: [
        { name: "Chargez votre document Word", text: "Déposez un fichier .docx ou .doc. Le contenu du document est extrait." },
        { name: "Conversion en PDF", text: "Le texte, les titres, les paragraphes, les listes et la mise en forme de base sont rendus dans un PDF propre et paginé." },
        { name: "Téléchargez le PDF", text: "Votre PDF se télécharge immédiatement, prêt à partager ou imprimer." },
      ],
    },
    about: {
      en: "PDF is the standard for sharing documents that should look the same on every device, preserving layout, fonts, and formatting regardless of what software the recipient has. Converting a Word document to PDF locks in the appearance and prevents unintentional edits.",
      fr: "Le PDF est le standard pour partager des documents qui doivent avoir le même aspect sur chaque appareil, préservant la mise en page, les polices et la mise en forme indépendamment du logiciel du destinataire. Convertir un document Word en PDF fixe l'apparence et prévient les modifications non intentionnelles.",
    },
    faqs: {
      en: [
        { q: "Will the PDF look exactly like the Word document?", a: "Text, headings, paragraphs, and lists are faithfully rendered. Complex layouts (text boxes, columns, custom fonts, tracked changes) may not render perfectly. For pixel-perfect output, use Word's own Save As PDF feature." },
        { q: "Are .doc files supported as well as .docx?", a: "Yes, both .docx (modern) and .doc (legacy) formats are accepted." },
        { q: "Is Word to PDF Converter free?", a: `Yes. ${SITE_CONFIG.shortName} Word to PDF Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Le PDF ressemblera-t-il exactement au document Word ?", a: "Le texte, les titres, les paragraphes et les listes sont fidèlement rendus. Les mises en page complexes (zones de texte, colonnes, polices personnalisées) peuvent ne pas être parfaitement reproduites. Pour un résultat pixel-perfect, utilisez la fonctionnalité Enregistrer en PDF de Word." },
        { q: "Les fichiers .doc sont-ils pris en charge en plus de .docx ?", a: "Oui, les formats .docx (moderne) et .doc (héritage) sont tous deux acceptés." },
        { q: "Le convertisseur Word en PDF est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Word to PDF Converter est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
];
