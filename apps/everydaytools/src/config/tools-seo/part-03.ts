import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart03: ToolSeoEntry[] = [
  {
    internalSlug: "word-to-html",
    slugs: { en: "convert-word-to-html", fr: "convertir-word-en-html" },
    title: { en: `Word to HTML Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir Word en HTML - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Word to HTML Converter", fr: "Convertisseur Word en HTML" },
    description: { en: "Convert Word (DOCX) documents to clean HTML markup in your browser. Free, no upload, no account. Ideal for web publishing.", fr: "Convertissez des documents Word (DOCX) en HTML propre dans votre navigateur. Gratuit, sans envoi, sans compte. Idéal pour la publication web." },
    keywords: { en: ["word to html converter", "docx to html online free", "convert word to html", "word document to web page", "docx html conversion", "word to html free"], fr: ["convertir word en html", "docx en html gratuit", "word vers html en ligne", "document word en page web", "word html conversion", "docx to html"] },
    relatedTools: ["pdf-to-html", "word-to-text", "html-to-pdf", "word-to-markdown", "html-formatter"],
    howItWorks: {
      en: [
        { name: "Upload your DOCX", text: "Click the upload area or drag your Word file into the drop zone." },
        { name: "Convert to HTML", text: "The tool converts your Word document to clean HTML in the browser, preserving headings, bold text, and lists." },
        { name: "Download the HTML file", text: "Click Convert. An .html file downloads, ready to publish or edit." },
      ],
      fr: [
        { name: "Téléversez votre DOCX", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier Word." },
        { name: "Conversion en HTML", text: "L'outil convertit votre document Word en HTML propre dans le navigateur, en préservant titres, gras et listes." },
        { name: "Téléchargez le fichier HTML", text: "Cliquez sur Convertir. Un fichier .html se télécharge, prêt à être publié ou édité." },
      ],
    },
    about: {
      en: `Convert a Word document into clean HTML you can publish directly on a website or CMS. ${SITE_CONFIG.shortName} handles the conversion in your browser (no upload, no account, instant download.\n\nHeadings, paragraphs, bold, italic, and lists all map to proper HTML elements. The result is clean and ready to style with CSS. Review the output before publishing) complex Word formatting, embedded images, or custom styles may not translate perfectly to HTML.`,
      fr: `Convertissez un document Word en HTML propre, publiable directement sur un site web ou un CMS. ${SITE_CONFIG.shortName} effectue la conversion dans votre navigateur (sans téléversement, sans compte, téléchargement instantané.\n\nLes titres, paragraphes, gras, italiques et listes sont tous traduits en éléments HTML appropriés. Le résultat est propre et prêt à être stylisé avec du CSS. Vérifiez le résultat avant publication) les mises en forme complexes, images intégrées ou styles Word personnalisés peuvent ne pas se traduire parfaitement en HTML.`
    },
    faqs: {
      en: [
    { q: "Does the HTML output include Word styles and formatting?", a: "Semantic structure (headings, bold, italic, lists, links) is preserved. Visual styles (custom fonts, colors, complex layouts, text boxes, page borders) are not included. The output is clean semantic HTML without inline styles." },
    { q: "Are images from the Word document included?", a: "No. Images are not embedded in the HTML output. If your document has images you need in the web version, you will need to extract them separately and add `<img>` tags to the HTML manually." },
    { q: "Can I paste the HTML output directly into a CMS?", a: "Yes. The output is clean semantic HTML that can be pasted into the HTML/source view of WordPress, Drupal, Notion, or any CMS that accepts HTML input." },
    { q: "Does it support .doc files?", a: "Only the .docx format (Word 2007 and later) is supported. Open old .doc files in Microsoft Word or LibreOffice and save as .docx first." },
    { q: "Is Word to HTML Converter free?", a: `Yes. ${SITE_CONFIG.name} Word to HTML Converter is completely free, with no account required and no usage limits.` },
      ],
      fr: [
        { q: "Comment convertir un document Word en HTML gratuitement ?", a: `Téléversez votre DOCX dans le convertisseur Word en HTML d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil convertit votre document en HTML propre dans votre navigateur.` },
    { q: "La sortie HTML inclut-elle les styles et la mise en forme Word ?", a: "La structure sémantique (titres, gras, italique, listes, liens) est préservée. Les styles visuels (polices personnalisées, couleurs, mises en page complexes) ne sont pas inclus." },
    { q: "Les images du document Word sont-elles incluses ?", a: "Non. Les images ne sont pas intégrées dans la sortie HTML. Si votre document contient des images, vous devrez les extraire séparément et ajouter des balises `<img>` manuellement." },
    { q: "Puis-je coller directement la sortie HTML dans un CMS ?", a: "Oui. La sortie est un HTML sémantique propre qui peut être collé dans la vue HTML/source de WordPress, Drupal, Notion ou tout CMS acceptant une entrée HTML." },
    { q: "Supporte-t-il les fichiers .doc ?", a: "Seul le format .docx (Word 2007 et ultérieur) est supporté. Ouvrez les anciens fichiers .doc dans Word ou LibreOffice et enregistrez-les en .docx." },
    { q: "Le convertisseur Word en HTML est-il gratuit ?", a: `Oui. Le convertisseur Word en HTML d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "word-to-epub",
    slugs: { en: "convert-word-to-epub", fr: "convertir-word-en-epub" },
    title: { en: `Word to EPUB Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir Word en EPUB - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Word to EPUB Converter", fr: "Convertisseur Word en EPUB" },
    description: { en: "Convert Word (DOCX) documents to EPUB e-book format in your browser. Free, no upload, no account. Read your Word docs on any e-reader.", fr: "Convertissez des documents Word (DOCX) en e-books EPUB dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["word to epub converter", "docx to epub online free", "convert word to epub", "word to ebook", "docx epub conversion", "word to kindle"], fr: ["convertir word en epub", "docx en epub gratuit", "word vers epub en ligne", "word en ebook", "docx epub conversion", "word to epub"] },
    relatedTools: ["pdf-to-epub", "word-to-text", "word-to-html", "word-to-markdown", "markdown-to-pdf"],
    howItWorks: {
      en: [
        { name: "Upload your DOCX", text: "Click the upload area or drag your Word file into the drop zone." },
        { name: "Convert to EPUB", text: "The tool extracts text from the DOCX in your browser and packages it as a standard EPUB e-book file." },
        { name: "Download the EPUB", text: "Click Convert. Your .epub file downloads, ready to transfer to any e-reader." },
      ],
      fr: [
        { name: "Téléversez votre DOCX", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier Word." },
        { name: "Conversion en EPUB", text: "L'outil extrait le texte du DOCX dans votre navigateur et prépare un fichier e-book EPUB." },
        { name: "Téléchargez l'EPUB", text: "Cliquez sur Convertir. Votre fichier .epub se télécharge, prêt à être transféré sur n'importe quelle liseuse." },
      ],
    },
    about: {
      en: "Turn a Word document into a reflowable EPUB e-book in seconds. EPUB adapts to any screen size and font preference, unlike fixed PDF pages, it is genuinely comfortable to read on phones, tablets, and dedicated e-readers. Your file never leaves your device.\n\nEPUB 3 output is supported by Kobo, Apple Books, Nook, and most reading apps. Kindle users on firmware 5.16.2.1 or later can open it natively. For older Kindles, a free tool like Calibre converts EPUB to MOBI in seconds.",
      fr: "Transformez un document Word en e-book EPUB à flux dynamique en quelques secondes. L'EPUB s'adapte à n'importe quelle taille d'écran et préférence de police, contrairement aux pages PDF fixes, il est vraiment confortable à lire sur téléphone, tablette et liseuse. Votre fichier ne quitte jamais votre appareil.\n\nLa sortie EPUB 3 est prise en charge par Kobo, Apple Books, Nook et la plupart des applications de lecture. Les utilisateurs Kindle avec le firmware 5.16.2.1 ou ultérieur peuvent l'ouvrir nativement. Pour les anciens Kindle, un outil gratuit comme Calibre convertit l'EPUB en MOBI en quelques secondes."
    },
    faqs: {
      en: [
    { q: "Will the formatting be preserved in the EPUB?", a: "Basic structure such as headings, paragraphs, and bold/italic text is preserved. Complex formatting like custom fonts, page layouts, tables, and embedded images may not transfer fully, as EPUB uses its own reflowable layout system." },
    { q: "Can I read the EPUB on my Kindle?", a: "Kindle devices with firmware 5.16.2.1 or later support EPUB natively. For older Kindles, use the free Calibre app to convert to MOBI format, then side-load to your Kindle via USB." },
    { q: "Does this work with .doc files?", a: "Only the modern .docx format (Word 2007+) is supported. Save old .doc files as .docx in Word or LibreOffice first." },
    { q: "What is the difference between EPUB and PDF for e-readers?", a: "PDF pages have fixed dimensions and layout, they don't adapt to screen size, which makes them difficult to read on small e-reader screens without zooming and scrolling. EPUB text reflows to fit any screen, making it the preferred format for e-readers." },
    { q: "Is Word to EPUB Converter free?", a: `Yes. ${SITE_CONFIG.name} Word to EPUB Converter is completely free, with no account required.` },
      ],
      fr: [
        { q: "Comment convertir un document Word en EPUB gratuitement ?", a: `Téléversez votre DOCX dans le convertisseur Word en EPUB d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil extrait le texte et l'empaquète en EPUB 3 dans votre navigateur.` },
    { q: "La mise en forme sera-t-elle préservée dans l'EPUB ?", a: "La structure de base comme les titres, paragraphes et texte en gras/italique est préservée. La mise en forme complexe comme les polices personnalisées, mises en page, tableaux et images intégrées peut ne pas être entièrement transférée." },
    { q: "Puis-je lire l'EPUB sur ma Kindle ?", a: "Les appareils Kindle avec le firmware 5.16.2.1 ou supérieur supportent l'EPUB nativement. Pour les anciens Kindle, utilisez l'application gratuite Calibre pour convertir en MOBI." },
    { q: "Cela fonctionne-t-il avec les fichiers .doc ?", a: "Seul le format .docx moderne (Word 2007+) est supporté. Enregistrez d'abord les anciens fichiers .doc en .docx dans Word ou LibreOffice." },
    { q: "Quelle est la différence entre EPUB et PDF pour les liseuses ?", a: "Les pages PDF ont des dimensions fixes et ne s'adaptent pas à la taille de l'écran, ce qui les rend difficiles à lire sur de petits écrans. Le texte EPUB s'adapte à n'importe quel écran." },
    { q: "Le convertisseur Word en EPUB est-il gratuit ?", a: `Oui. Le convertisseur Word en EPUB d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "markdown-to-pdf",
    slugs: { en: "convert-markdown-to-pdf", fr: "convertir-markdown-en-pdf" },
    title: { en: `Markdown to PDF Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir Markdown en PDF - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Markdown to PDF Converter", fr: "Convertisseur Markdown en PDF" },
    description: { en: "Convert Markdown (.md) files to PDF in your browser. Free, no upload, no account. Render your Markdown as a clean, printable PDF.", fr: "Convertissez des fichiers Markdown (.md) en PDF dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["markdown to pdf converter", "md to pdf online free", "convert markdown to pdf", "markdown pdf generator", "render markdown as pdf", "md pdf free"], fr: ["convertir markdown en pdf", "md en pdf gratuit", "markdown vers pdf en ligne", "générateur pdf markdown", "rendre markdown en pdf", "markdown pdf"] },
    relatedTools: ["txt-to-pdf", "markdown-to-docx", "html-to-pdf", "word-to-markdown", "html-to-markdown"],
    howItWorks: {
      en: [
        { name: "Upload your Markdown file", text: "Click the upload area or drag your .md file into the drop zone." },
        { name: "Render to PDF", text: "The tool processes your Markdown and renders it as a polished, print-ready PDF." },
        { name: "Download the PDF", text: "Click Convert. Your PDF downloads with clean typographic formatting." },
      ],
      fr: [
        { name: "Téléversez votre fichier Markdown", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier .md." },
        { name: "Rendu en PDF", text: "L'outil traite votre Markdown et le rend en PDF avec une mise en forme soignée." },
        { name: "Téléchargez le PDF", text: "Cliquez sur Convertir. Votre PDF se télécharge avec une mise en forme typographique propre." },
      ],
    },
    about: {
      en: "Convert a Markdown file into a polished PDF document: ideal for technical writers, developers, and anyone who writes in plain text and needs a shareable, print-ready output. The conversion is processed securely in an isolated ephemeral workspace, with zero data retention and automatic file deletion upon completion.\n\nMarkdown formatting: headings, paragraphs, bold, italic, lists, and code blocks is faithfully rendered in the PDF. The output uses clean, professional typography. For an editable Word document instead, use the Markdown to Word converter.",
      fr: "Convertissez un fichier Markdown en document PDF soigné : idéal pour les rédacteurs techniques, développeurs et tous ceux qui écrivent en texte brut et ont besoin d'un résultat partageable et prêt à imprimer. La conversion est traitée de manière sécurisée dans un espace éphémère isolé, avec suppression automatique dès la fin du traitement et zéro conservation de données.\n\nLa mise en forme Markdown : titres, paragraphes, gras, italique, listes et blocs de code est fidèlement rendue dans le PDF. Le résultat utilise une typographie propre et professionnelle. Pour un document Word modifiable, utilisez le convertisseur Markdown en Word."
    },
    faqs: {
      en: [
    { q: "What Markdown syntax is supported?", a: "Standard Markdown is fully supported: headings (#, ##, ###), bold (**text**), italic (*text*), code blocks (```), inline code, blockquotes (>), unordered lists (-), ordered lists (1.), horizontal rules (---), and links ([text](url))." },
    { q: "Are GitHub Flavored Markdown (GFM) features supported?", a: "Basic GFM features like fenced code blocks and task lists may be supported. Tables are rendered as HTML tables in the PDF. Mermaid diagrams and other extended syntax features are not supported." },
    { q: "Can I convert a README.md file to PDF?", a: "Yes. README.md files use standard Markdown syntax and convert well with this tool. Links and images from relative paths will not resolve, but the text and structure will render correctly." },
    { q: "Can I customise the PDF styling?", a: "The current tool applies a default clean typographic style. Custom CSS styling is not supported in the browser-based version." },
    { q: "Is Markdown to PDF Converter free?", a: `Yes. ${SITE_CONFIG.name} Markdown to PDF Converter is completely free, with no account required.` },
      ],
      fr: [
        { q: "Comment convertir du Markdown en PDF gratuitement ?", a: `Téléversez votre fichier .md dans le convertisseur Markdown en PDF d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil rend votre Markdown en PDF stylisé dans votre navigateur.` },
    { q: "Quelle syntaxe Markdown est supportée ?", a: "Le Markdown standard est entièrement supporté : titres (#, ##, ###), gras (**texte**), italique (*texte*), blocs de code (```), citations (>), listes, règles horizontales (---) et liens." },
    { q: "Les fonctionnalités GitHub Flavored Markdown (GFM) sont-elles supportées ?", a: "Les fonctionnalités GFM de base comme les blocs de code délimités et les listes de tâches peuvent être supportées. Les tableaux sont rendus en tableaux HTML dans le PDF." },
    { q: "Puis-je convertir un fichier README.md en PDF ?", a: "Oui. Les fichiers README.md utilisent la syntaxe Markdown standard et se convertissent bien avec cet outil." },
    { q: "Puis-je personnaliser le style du PDF ?", a: "L'outil actuel applique un style typographique propre par défaut. La personnalisation CSS n'est pas supportée dans la version navigateur." },
    { q: "Le convertisseur Markdown en PDF est-il gratuit ?", a: `Oui. Le convertisseur Markdown en PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "markdown-to-docx",
    slugs: { en: "convert-markdown-to-word", fr: "convertir-markdown-en-word" },
    title: { en: `Markdown to Word Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir Markdown en Word - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Markdown to Word Converter", fr: "Convertisseur Markdown en Word" },
    description: { en: "Convert Markdown (.md) to Word (DOCX) in your browser. Free, no upload, no account. Edit your Markdown in Microsoft Word instantly.", fr: "Convertissez du Markdown (.md) en Word (DOCX) dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["markdown to word converter", "md to docx online free", "convert markdown to docx", "markdown word document", "md to word free", "markdown docx conversion"], fr: ["convertir markdown en word", "md en docx gratuit", "markdown vers word", "markdown document word", "md to docx", "markdown word gratuit"] },
    relatedTools: ["markdown-to-pdf", "txt-to-docx", "word-to-text", "word-to-markdown", "html-to-markdown"],
    howItWorks: {
      en: [
        { name: "Upload your Markdown file", text: "Click the upload area or drag your .md file." },
        { name: "Convert to DOCX", text: "The tool parses your Markdown and builds a Word document structure in the browser." },
        { name: "Download the DOCX", text: "Click Convert. Your .docx file downloads, ready to open in Microsoft Word or Google Docs." },
      ],
      fr: [
        { name: "Téléversez votre fichier Markdown", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier .md." },
        { name: "Conversion en DOCX", text: "L'outil analyse votre Markdown et construit une structure de document Word dans le navigateur." },
        { name: "Téléchargez le DOCX", text: "Cliquez sur Convertir. Votre fichier .docx se télécharge, prêt à être ouvert dans Word ou Google Docs." },
      ],
    },
    about: {
      en: "Write in Markdown, deliver in Word. This converter turns your Markdown file into a properly formatted DOCX document that colleagues can open, review, and comment on in Microsoft Word or Google Docs. Everything happens in your browser, no upload, no account.\n\nHeadings, bold, italic, lists, and inline code all map correctly to Word styles. The resulting document is clean and ready to use. For PDF output instead, use the Markdown to PDF converter.",
      fr: "Écrivez en Markdown, livrez en Word. Ce convertisseur transforme votre fichier Markdown en document DOCX correctement formaté que vos collègues peuvent ouvrir, réviser et commenter dans Microsoft Word ou Google Docs. Tout se passe dans votre navigateur, sans téléversement, sans compte.\n\nLes titres, le gras, l'italique, les listes et le code en ligne sont tous convertis en styles Word appropriés. Le document obtenu est propre et prêt à l'emploi. Pour une sortie PDF, utilisez le convertisseur Markdown en PDF."
    },
    faqs: {
      en: [
    { q: "What Markdown elements are converted to Word styles?", a: "Headings (# through ####) become Word Heading 1–4 styles. Bold becomes strong, italic becomes emphasis, lists become Word bullet or numbered lists, and code blocks become monospace code text. Paragraph breaks are preserved." },
    { q: "Can I edit the resulting Word document?", a: "Yes. The output is a standard .docx file that can be opened and edited in Microsoft Word, Google Docs, LibreOffice Writer, or any DOCX-compatible application." },
    { q: "Are links and images preserved?", a: "Inline links are converted to Word hyperlinks. Images referenced by URL are not embedded, only the alt text is kept. Images from local file paths are not supported in the browser-based conversion." },
    { q: "Is there a file size limit?", a: "The tool processes the Markdown source text, which is typically very small. The limit of 50 MB applies, but Markdown files are rarely larger than a few hundred KB." },
    { q: "Is Markdown to Word Converter free?", a: `Yes. ${SITE_CONFIG.name} Markdown to Word Converter is completely free, with no account required.` },
      ],
      fr: [
        { q: "Comment convertir du Markdown en Word gratuitement ?", a: `Téléversez votre fichier .md dans le convertisseur Markdown en Word d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil construit un fichier DOCX à partir de votre Markdown dans votre navigateur.` },
    { q: "Quels éléments Markdown sont convertis en styles Word ?", a: "Les titres (# à ####) deviennent des styles Word Titre 1–4. Le gras devient fort, l'italique devient emphase, les listes deviennent des listes Word à puces ou numérotées." },
    { q: "Puis-je modifier le document Word résultant ?", a: "Oui. La sortie est un fichier .docx standard qui peut être ouvert et modifié dans Word, Google Docs ou LibreOffice Writer." },
    { q: "Les liens et images sont-ils préservés ?", a: "Les liens en ligne sont convertis en hyperliens Word. Les images référencées par URL ne sont pas intégrées, seul le texte alt est conservé." },
    { q: "Y a-t-il une limite de taille de fichier ?", a: "L'outil traite le texte source Markdown, qui est généralement très petit. La limite de 50 Mo s'applique, mais les fichiers Markdown dépassent rarement quelques centaines de Ko." },
    { q: "Le convertisseur Markdown en Word est-il gratuit ?", a: `Oui. Le convertisseur Markdown en Word d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "html-to-pdf",
    slugs: { en: "convert-html-to-pdf", fr: "convertir-html-en-pdf" },
    title: { en: `HTML to PDF Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir HTML en PDF - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "HTML to PDF Converter", fr: "Convertisseur HTML en PDF" },
    description: { en: "Convert HTML code or snippets to PDF in your browser. Free, no upload, no account. Export web content as a printable PDF.", fr: "Convertissez du code HTML en PDF dans votre navigateur. Gratuit, sans envoi, sans compte. Exportez du contenu web en PDF imprimable." },
    keywords: { en: ["html to pdf converter", "convert html to pdf online free", "html pdf generator", "save html as pdf", "web page to pdf", "html to pdf free"], fr: ["convertir html en pdf", "html en pdf gratuit", "générateur pdf html", "enregistrer html en pdf", "page web en pdf", "html vers pdf en ligne"] },
    relatedTools: ["word-to-html", "pdf-to-html", "markdown-to-pdf", "html-formatter", "html-to-markdown"],
    howItWorks: {
      en: [
        { name: "Paste or upload your HTML", text: "Paste HTML code into the editor or upload an .html file." },
        { name: "Render to PDF", text: "The tool renders the HTML and generates a clean PDF." },
        { name: "Download the PDF", text: "Click Convert. Your PDF with the rendered HTML content downloads immediately." },
      ],
      fr: [
        { name: "Collez ou téléversez votre HTML", text: "Collez du code HTML dans l'éditeur ou téléversez un fichier .html." },
        { name: "Rendu en PDF", text: "L'outil rend le HTML et en génère un PDF propre." },
        { name: "Téléchargez le PDF", text: "Cliquez sur Convertir. Votre PDF avec le contenu HTML rendu se télécharge immédiatement." },
      ],
    },
    about: {
      en: "Turn any HTML code into a downloadable PDF, useful for saving invoices built from templates, archiving web content, creating print versions of pages, or sharing formatted content that does not require a browser to view. The conversion runs in an isolated ephemeral workspace with zero permanent storage.\n\nCSS styles, fonts, and layout are applied before the PDF is generated. Inline styles and embedded CSS work well. External resources like remote images or hosted fonts may not be available during conversion, so self-contained HTML gives the cleanest results.",
      fr: "Transformez n'importe quel code HTML en PDF téléchargeable (utile pour sauvegarder des factures créées à partir de modèles, archiver du contenu web, créer des versions imprimables de pages, ou partager du contenu formaté sans nécessiter un navigateur. La conversion s'exécute dans un espace de travail éphémère isolé avec zéro stockage permanent.\n\nLes styles CSS, les polices et la mise en page sont appliqués avant la génération du PDF. Les styles inline et le CSS intégré fonctionnent bien. Les ressources externes comme les images distantes ou les polices hébergées peuvent ne pas être disponibles) un HTML autonome donne les meilleurs résultats."
    },
    faqs: {
      en: [
    { q: "Will CSS styles be applied in the PDF output?", a: "Yes. Inline styles and embedded `<style>` blocks are applied when rendering. External stylesheet links may not load depending on the conversion context. For best results, inline your CSS before converting." },
    { q: "Can I convert a full web page to PDF?", a: "You can paste or upload the HTML source of a page. However, dynamically loaded content (JavaScript-rendered content) and externally hosted resources (images, fonts) may not appear. For a complete web page PDF, browser print-to-PDF is often more reliable." },
    { q: "Are external images loaded during conversion?", a: "External images referenced by URL may not load in the conversion context. For reliable image inclusion, embed images as Base64 data URIs directly in the HTML before converting." },
    { q: "What is HTML to PDF conversion used for?", a: "Common uses include generating invoices, receipts, and reports from HTML templates; saving web content as archival PDFs; creating print-ready documents from HTML layouts; and sharing email templates as static PDFs." },
    { q: "Is HTML to PDF Converter free?", a: `Yes. ${SITE_CONFIG.name} HTML to PDF Converter is completely free, with no account required.` },
      ],
      fr: [
        { q: "Comment convertir du HTML en PDF gratuitement en ligne ?", a: `Collez votre code HTML ou téléversez un fichier .html dans le convertisseur HTML en PDF d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil rend le HTML en PDF dans votre navigateur.` },
    { q: "Les styles CSS seront-ils appliqués dans la sortie PDF ?", a: "Oui. Les styles en ligne et les blocs `<style>` intégrés sont appliqués lors du rendu. Les liens de feuilles de style externes peuvent ne pas se charger. Pour de meilleurs résultats, intégrez votre CSS avant la conversion." },
    { q: "Puis-je convertir une page web complète en PDF ?", a: "Vous pouvez coller ou téléverser la source HTML d'une page. Cependant, le contenu chargé dynamiquement et les ressources hébergées en externe peuvent ne pas apparaître." },
    { q: "Les images externes sont-elles chargées lors de la conversion ?", a: "Les images externes référencées par URL peuvent ne pas se charger. Pour une inclusion fiable des images, intégrez-les en tant qu'URI de données Base64 directement dans le HTML avant la conversion." },
    { q: "À quoi sert la conversion HTML en PDF ?", a: "Parmi les usages courants : génération de factures et rapports à partir de modèles HTML, sauvegarde de contenu web en PDF d'archivage, création de documents prêts pour l'impression." },
    { q: "Le convertisseur HTML en PDF est-il gratuit ?", a: `Oui. Le convertisseur HTML en PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "txt-to-pdf",
    slugs: { en: "convert-text-to-pdf", fr: "convertir-texte-en-pdf" },
    title: { en: `Text to PDF Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir Texte en PDF - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Text to PDF Converter", fr: "Convertisseur Texte en PDF" },
    description: { en: "Convert plain text files (.txt) to PDF in your browser. Free, no upload, no account. Create a clean PDF from any text file instantly.", fr: "Convertissez des fichiers texte brut (.txt) en PDF dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["text to pdf converter", "txt to pdf online free", "convert text to pdf", "plain text to pdf", "txt pdf generator", "text file to pdf free"], fr: ["convertir texte en pdf", "txt en pdf gratuit", "texte vers pdf en ligne", "fichier texte en pdf", "txt pdf générateur", "texte brut en pdf"] },
    relatedTools: ["markdown-to-pdf", "txt-to-docx", "pdf-to-text", "word-to-pdf", "pdf-compress"],
    howItWorks: {
      en: [
        { name: "Upload your text file", text: "Click the upload area or drag your .txt file. You can also paste text directly." },
        { name: "Convert to PDF", text: "The tool wraps the text in clean typography and generates a PDF in the browser." },
        { name: "Download the PDF", text: "Click Convert. Your PDF downloads with the text formatted for reading." },
      ],
      fr: [
        { name: "Téléversez votre fichier texte", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier .txt. Vous pouvez également coller du texte directement." },
        { name: "Conversion en PDF", text: "L'outil encapsule le texte dans une typographie propre et génère un PDF dans le navigateur." },
        { name: "Téléchargez le PDF", text: "Cliquez sur Convertir. Votre PDF se télécharge avec le texte formaté pour la lecture." },
      ],
    },
    about: {
      en: `Convert a plain text file into a clean, readable PDF, ready to share, print, or archive. ${SITE_CONFIG.shortName} handles the layout and formatting automatically, producing a professional-looking document from raw text. Your file never leaves your browser.\n\nEach paragraph and line break in the text file is preserved in the PDF output. The result is a single-column document with clean typography, suitable for reports, notes, logs, or any plain-text content that needs a more formal presentation.`,
      fr: `Convertissez un fichier texte brut en PDF propre et lisible, prêt à partager, imprimer ou archiver. ${SITE_CONFIG.shortName} gère automatiquement la mise en page et la typographie, produisant un document professionnel à partir du texte brut. Votre fichier ne quitte jamais votre navigateur.\n\nChaque paragraphe et saut de ligne du fichier texte est préservé dans la sortie PDF. Le résultat est un document à colonne unique avec une typographie soignée, adapté aux rapports, notes, journaux ou tout contenu en texte brut nécessitant une présentation plus formelle.`
    },
    faqs: {
      en: [
    { q: "Can I paste text directly without a file?", a: "Yes. You can paste text directly into the text area on the conversion page instead of uploading a .txt file. This is useful for quick conversions of short content." },
    { q: "Will the text be paginated across multiple pages?", a: "Yes. Long text files are automatically paginated with page breaks at appropriate line boundaries. The PDF will have as many pages as needed to fit all the content." },
    { q: "What fonts are used in the output PDF?", a: "The tool uses Helvetica, which is one of the 14 standard PDF fonts that are embedded in all PDF readers. This ensures consistent rendering without needing to embed font files." },
    { q: "What encoding does the converter support?", a: "UTF-8 encoded text files are supported. This covers most Latin and extended Latin characters including French accents. Non-Latin scripts (Chinese, Arabic, etc.) may not render correctly due to PDF font limitations." },
    { q: "Is Text to PDF Converter free?", a: `Yes. ${SITE_CONFIG.name} Text to PDF Converter is completely free, with no account required and no watermarks.` },
      ],
      fr: [
        { q: "Comment convertir un fichier texte en PDF gratuitement ?", a: `Téléversez votre fichier .txt dans le convertisseur Texte en PDF d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil formate le texte avec une typographie propre et génère un PDF dans votre navigateur.` },
    { q: "Puis-je coller du texte directement sans fichier ?", a: "Oui. Vous pouvez coller du texte directement dans la zone de texte sur la page de conversion au lieu de téléverser un fichier .txt." },
    { q: "Le texte sera-t-il paginé sur plusieurs pages ?", a: "Oui. Les fichiers texte longs sont automatiquement paginés avec des sauts de page aux limites de ligne appropriées." },
    { q: "Quelles polices sont utilisées dans le PDF de sortie ?", a: "L'outil utilise Helvetica, l'une des 14 polices PDF standard intégrées dans tous les lecteurs PDF. Cela garantit un rendu cohérent sans avoir besoin d'intégrer des fichiers de polices." },
    { q: "Quel encodage le convertisseur supporte-t-il ?", a: "Les fichiers texte encodés en UTF-8 sont supportés. Cela couvre la plupart des caractères latins et latins étendus, y compris les accents français." },
    { q: "Le convertisseur Texte en PDF est-il gratuit ?", a: `Oui. Le convertisseur Texte en PDF d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "txt-to-docx",
    slugs: { en: "convert-text-to-word", fr: "convertir-texte-en-word" },
    title: { en: `Text to Word Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir Texte en Word - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Text to Word Converter", fr: "Convertisseur Texte en Word" },
    description: { en: "Convert plain text (.txt) to Word (DOCX) in your browser. Free, no upload, no account. Turn any text file into an editable Word document.", fr: "Convertissez du texte brut (.txt) en Word (DOCX) dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["text to word converter", "txt to docx online free", "convert text to word", "plain text to docx", "txt word document", "text to word free"], fr: ["convertir texte en word", "txt en docx gratuit", "texte vers word", "texte brut en docx", "txt word document", "texte to word"] },
    relatedTools: ["txt-to-pdf", "word-to-text", "markdown-to-docx", "word-to-pdf", "markdown-to-pdf"],
    howItWorks: {
      en: [
        { name: "Upload your text file", text: "Click the upload area or drag your .txt file, or paste text directly." },
        { name: "Convert to DOCX", text: "The tool wraps each paragraph of your text into a Word document structure in the browser." },
        { name: "Download the DOCX", text: "Click Convert. Your .docx file downloads, ready to edit in Word or Google Docs." },
      ],
      fr: [
        { name: "Téléversez votre fichier texte", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier .txt, ou collez du texte directement." },
        { name: "Conversion en DOCX", text: "L'outil encapsule chaque paragraphe de votre texte dans une structure de document Word dans le navigateur." },
        { name: "Téléchargez le DOCX", text: "Cliquez sur Convertir. Votre fichier .docx se télécharge, prêt à être modifié dans Word ou Google Docs." },
      ],
    },
    about: {
      en: `Turn a plain text file into an editable Word document in one click, ready to format, style, and distribute. ${SITE_CONFIG.shortName} wraps the text content into a proper DOCX structure directly in your browser. No account, no upload, no waiting.\n\nParagraphs and line breaks from the source file are preserved as Word paragraphs. The output DOCX can be opened immediately in Microsoft Word, Google Docs, or LibreOffice for further formatting.`,
      fr: `Transformez un fichier texte brut en document Word modifiable en un clic, prêt à formater, styliser et distribuer. ${SITE_CONFIG.shortName} structure le contenu textuel en DOCX directement dans votre navigateur. Sans compte, sans téléversement, sans attente.\n\nLes paragraphes et sauts de ligne du fichier source sont préservés comme paragraphes Word. Le fichier DOCX obtenu peut être ouvert immédiatement dans Microsoft Word, Google Docs ou LibreOffice pour une mise en forme ultérieure.`
    },
    faqs: {
      en: [
    { q: "Will the text structure be preserved?", a: "Yes. Line breaks and paragraph separations are preserved in the DOCX output. Each paragraph in the text file becomes a Word paragraph, maintaining the document's logical structure." },
    { q: "Can I edit the Word document after converting?", a: "Yes. The output is a standard .docx file that can be fully edited in Microsoft Word, Google Docs, LibreOffice Writer, or any DOCX-compatible editor. You can add formatting, styles, headers, and more." },
    { q: "Does the tool support non-English text?", a: "Yes. UTF-8 text is supported, which covers most international characters including French, German, Spanish, and other Latin-based languages." },
    { q: "Is there a word or character limit?", a: "There is no explicit word limit. The tool accepts files up to 50 MB, which can hold tens of millions of characters, far more than any practical document." },
    { q: "Is Text to Word Converter free?", a: `Yes. ${SITE_CONFIG.name} Text to Word Converter is completely free, with no account required.` },
      ],
      fr: [
        { q: "Comment convertir un fichier texte en Word gratuitement ?", a: `Téléversez votre fichier .txt dans le convertisseur Texte en Word d'${SITE_CONFIG.name} et cliquez sur Convertir. L'outil construit un document DOCX à partir de votre texte dans le navigateur.` },
    { q: "La structure du texte sera-t-elle préservée ?", a: "Oui. Les sauts de ligne et les séparations de paragraphes sont préservés dans la sortie DOCX. Chaque paragraphe du fichier texte devient un paragraphe Word." },
    { q: "Puis-je modifier le document Word après la conversion ?", a: "Oui. La sortie est un fichier .docx standard qui peut être entièrement modifié dans Word, Google Docs, LibreOffice Writer ou tout éditeur compatible DOCX." },
    { q: "L'outil supporte-t-il le texte non anglais ?", a: "Oui. Le texte UTF-8 est supporté, ce qui couvre la plupart des caractères internationaux, y compris le français." },
    { q: "Y a-t-il une limite de mots ou de caractères ?", a: "Il n'y a pas de limite explicite de mots. L'outil accepte les fichiers jusqu'à 50 Mo." },
    { q: "Le convertisseur Texte en Word est-il gratuit ?", a: `Oui. Le convertisseur Texte en Word d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
];
