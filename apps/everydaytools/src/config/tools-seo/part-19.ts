import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart19: ToolSeoEntry[] = [
  {
    internalSlug: "html-formatter",
    slugs: { en: "html-formatter-beautifier", fr: "formateur-html-beautifier" },
    title: { en: `HTML Formatter & Minifier - Free Online Beautifier | ${SITE_CONFIG.name}`, fr: `Formateur & Minificateur HTML - Beautifier Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "HTML Formatter & Minifier", fr: "Formateur & Minificateur HTML" },
    description: { en: "Beautify or minify HTML code with a single click. Proper indentation, consistent formatting, and configurable indent size.", fr: "Embellissez ou minifiez du code HTML en un clic. Indentation correcte, mise en forme cohérente." },
    keywords: {
      en: ["html formatter online", "beautify html code", "html minifier free", "html indenter", "pretty print html", "html beautifier"],
      fr: ["formateur html en ligne", "embellir code html", "minificateur html gratuit", "indenter html", "html beautifier gratuit"],
    },
    relatedTools: ["json-formatter", "html-to-markdown", "html-to-pdf", "url-encoder", "word-to-html"],
    howItWorks: {
      en: [
        { name: "Paste your HTML", text: "Paste raw or minified HTML into the left editor. Any valid HTML (full pages or fragments) is accepted." },
        { name: "Format or Minify", text: "Click Beautify for readable, properly indented output. Click Minify to collapse all whitespace for production use." },
        { name: "Copy the result", text: "The formatted HTML appears in the right panel. Click Copy to grab it to your clipboard." },
      ],
      fr: [
        { name: "Collez votre HTML", text: "Collez du HTML brut ou minifié dans l'éditeur de gauche. Tout HTML valide (pages complètes ou fragments) est accepté." },
        { name: "Formatez ou minifiez", text: "Cliquez sur Beautifier pour une sortie lisible et correctement indentée. Cliquez sur Minifier pour supprimer tous les espaces blancs." },
        { name: "Copiez le résultat", text: "Le HTML formaté apparaît dans le panneau de droite. Cliquez sur Copier pour le récupérer." },
      ],
    },
    about: {
      en: "Well-formatted HTML is easier to read, debug, and maintain. Minified HTML removes all unnecessary whitespace to reduce file size, useful for production deployments where every byte counts. This formatter handles both directions and supports configurable indent sizes (2 or 4 spaces, or tabs).",
      fr: "Un HTML bien formaté est plus facile à lire, déboguer et maintenir. Le HTML minifié supprime tous les espaces inutiles pour réduire la taille du fichier, utile pour les déploiements en production. Ce formateur gère les deux directions.",
    },
    faqs: {
      en: [
        { q: "Does formatting change how the HTML renders in a browser?", a: "No. Whitespace between HTML tags is generally ignored by browsers. Formatting and minifying only affect the source code readability, not the rendered output." },
        { q: "Can I format HTML with embedded CSS or JavaScript?", a: "Yes. Inline <style> blocks and <script> blocks are preserved as-is. Embedded code is not re-formatted." },
        { q: "Is HTML Formatter free?", a: `Yes. ${SITE_CONFIG.shortName} HTML Formatter is completely free with no account required.` },
      ],
      fr: [
        { q: "Le formatage change-t-il le rendu HTML dans un navigateur ?", a: "Non. Les espaces blancs entre les balises HTML sont généralement ignorés par les navigateurs. Le formatage et la minification n'affectent que la lisibilité du code source." },
        { q: "Puis-je formater du HTML avec du CSS ou JavaScript intégré ?", a: "Oui. Les blocs <style> et <script> en ligne sont préservés tels quels. Le code intégré n'est pas reformaté." },
        { q: "Le formateur HTML est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} HTML Formatter est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "html-to-markdown",
    slugs: { en: "convert-html-to-markdown", fr: "convertir-html-en-markdown" },
    title: { en: `HTML to Markdown Converter - Free Online Tool | ${SITE_CONFIG.name}`, fr: `Convertir HTML en Markdown - Outil Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "HTML to Markdown Converter", fr: "Convertisseur HTML en Markdown" },
    description: { en: "Convert HTML markup to clean Markdown syntax. Handles headings, links, lists, bold, italic, code blocks, and tables.", fr: "Convertissez du HTML en syntaxe Markdown propre. Gère les titres, liens, listes, gras, italique, blocs de code et tableaux." },
    keywords: {
      en: ["html to markdown converter", "convert html to markdown online", "html to md free", "html markdown transform", "paste html get markdown"],
      fr: ["convertir html en markdown", "html en markdown en ligne gratuit", "transformateur html markdown"],
    },
    relatedTools: ["html-formatter", "markdown-to-pdf", "markdown-to-docx", "word-to-html", "html-to-pdf"],
    howItWorks: {
      en: [
        { name: "Paste your HTML", text: "Paste HTML content into the left panel. Full pages or fragments are both accepted." },
        { name: "Convert instantly", text: "The Markdown equivalent appears in the right panel in real time as you type or paste." },
        { name: "Copy the Markdown", text: "Click Copy to grab the Markdown output, ready to paste into a README, CMS, or documentation tool." },
      ],
      fr: [
        { name: "Collez votre HTML", text: "Collez du contenu HTML dans le panneau de gauche. Les pages complètes ou les fragments sont acceptés." },
        { name: "Conversion instantanée", text: "L'équivalent Markdown apparaît dans le panneau de droite en temps réel." },
        { name: "Copiez le Markdown", text: "Cliquez sur Copier pour récupérer la sortie Markdown, prête à coller dans un README, CMS ou outil de documentation." },
      ],
    },
    about: {
      en: "Markdown is the preferred format for documentation, README files, blog posts, and notes, it's readable as plain text and renders beautifully in GitHub, Notion, Obsidian, and most modern CMSs. This converter strips HTML tags and translates them to their Markdown equivalents, giving you clean, portable text.",
      fr: "Markdown est le format préféré pour la documentation, les fichiers README, les articles de blog et les notes, il est lisible en texte brut et s'affiche magnifiquement dans GitHub, Notion, Obsidian et la plupart des CMS modernes. Ce convertisseur transforme les balises HTML en leur équivalent Markdown.",
    },
    faqs: {
      en: [
        { q: "What HTML elements are converted to Markdown?", a: "Headings (h1–h6), paragraphs, links, images, bold, italic, inline code, code blocks, unordered and ordered lists, blockquotes, and tables are all converted. Complex CSS styling is stripped." },
        { q: "What happens to HTML that has no Markdown equivalent?", a: "Elements like <div>, <span>, <figure>, and custom attributes are stripped. Only the text content and supported structural elements are preserved." },
        { q: "Is HTML to Markdown Converter free?", a: `Yes. ${SITE_CONFIG.shortName} HTML to Markdown Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Quels éléments HTML sont convertis en Markdown ?", a: "Les titres (h1–h6), paragraphes, liens, images, gras, italique, code en ligne, blocs de code, listes et tableaux sont tous convertis. Les styles CSS complexes sont supprimés." },
        { q: "Que se passe-t-il avec le HTML sans équivalent Markdown ?", a: "Les éléments comme <div>, <span> et les attributs personnalisés sont supprimés. Seul le contenu textuel et les éléments structurels supportés sont préservés." },
        { q: "Le convertisseur HTML en Markdown est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} HTML en Markdown est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "json-formatter",
    slugs: { en: "json-formatter-validator", fr: "formateur-validateur-json" },
    title: { en: `JSON Formatter & Validator - Free Online Beautifier | ${SITE_CONFIG.name}`, fr: `Formateur & Validateur JSON - Beautifier Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "JSON Formatter & Validator", fr: "Formateur & Validateur JSON" },
    description: { en: "Format, validate, and minify JSON. Highlights syntax errors, pretty-prints with configurable indentation, and minifies for production.", fr: "Formatez, validez et minifiez du JSON. Met en évidence les erreurs de syntaxe et pretty-print avec indentation configurable." },
    keywords: {
      en: ["json formatter online", "validate json free", "json beautifier", "json minifier", "pretty print json", "json syntax checker"],
      fr: ["formateur json en ligne", "valider json gratuit", "json beautifier", "json minificateur", "pretty print json"],
    },
    relatedTools: ["csv-to-json", "base64", "html-formatter", "url-encoder", "csv-viewer"],
    howItWorks: {
      en: [
        { name: "Paste your JSON", text: "Paste raw or minified JSON into the input panel. Syntax errors are highlighted in red immediately." },
        { name: "Format or Minify", text: "Click Beautify for readable output with 2-space indentation, or Minify to produce compact single-line JSON." },
        { name: "Copy the result", text: "The formatted JSON appears in the output panel. Click Copy to grab it." },
      ],
      fr: [
        { name: "Collez votre JSON", text: "Collez du JSON brut ou minifié dans le panneau d'entrée. Les erreurs de syntaxe sont immédiatement mises en évidence en rouge." },
        { name: "Formatez ou minifiez", text: "Cliquez sur Beautifier pour une sortie lisible avec indentation à 2 espaces, ou sur Minifier pour produire un JSON compact sur une seule ligne." },
        { name: "Copiez le résultat", text: "Le JSON formaté apparaît dans le panneau de sortie. Cliquez sur Copier." },
      ],
    },
    about: {
      en: "JSON (JavaScript Object Notation) is the standard format for REST APIs, configuration files, and data exchange. Minified JSON compresses whitespace for transmission efficiency; formatted JSON is readable for debugging and review. This formatter handles both and flags syntax errors before you copy or use the output.",
      fr: "JSON (JavaScript Object Notation) est le format standard pour les API REST, les fichiers de configuration et l'échange de données. Le JSON minifié compresse les espaces pour l'efficacité de transmission ; le JSON formaté est lisible pour le débogage. Ce formateur gère les deux et signale les erreurs de syntaxe.",
    },
    faqs: {
      en: [
        { q: "What JSON syntax errors are detected?", a: "Missing commas, unclosed brackets or braces, unquoted keys, trailing commas (not valid in JSON), and invalid escape sequences are all flagged with the line number of the error." },
        { q: "What is the size limit for JSON input?", a: "Input up to a few MB is supported. Very large JSON files (50 MB+) may be slow to parse in the browser." },
        { q: "Is JSON Formatter free?", a: `Yes. ${SITE_CONFIG.shortName} JSON Formatter & Validator is completely free with no account required.` },
      ],
      fr: [
        { q: "Quelles erreurs de syntaxe JSON sont détectées ?", a: "Les virgules manquantes, les crochets ou accolades non fermés, les clés non entre guillemets, les virgules de fin (non valides en JSON) et les séquences d'échappement invalides sont tous signalés avec le numéro de ligne de l'erreur." },
        { q: "Quelle est la limite de taille pour l'entrée JSON ?", a: "L'entrée jusqu'à quelques Mo est prise en charge. Les très grands fichiers JSON (50 Mo+) peuvent être lents à analyser dans le navigateur." },
        { q: "Le formateur JSON est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} JSON Formatter & Validator est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "lorem-ipsum",
    slugs: { en: "lorem-ipsum-generator", fr: "generateur-lorem-ipsum" },
    title: { en: `Lorem Ipsum Generator - Free Placeholder Text | ${SITE_CONFIG.name}`, fr: `Générateur Lorem Ipsum - Texte de Remplacement Gratuit | ${SITE_CONFIG.name}` },
    h1: { en: "Lorem Ipsum Generator", fr: "Générateur Lorem Ipsum" },
    description: { en: "Generate Lorem Ipsum placeholder text by word, sentence, or paragraph count. Copy instantly for use in designs, mockups, and prototypes.", fr: "Générez du texte Lorem Ipsum par nombre de mots, phrases ou paragraphes. Copiez instantanément pour maquettes et prototypes." },
    keywords: {
      en: ["lorem ipsum generator", "placeholder text generator", "dummy text online", "lorem ipsum paragraphs", "design placeholder text"],
      fr: ["générateur lorem ipsum", "générateur texte placeholder", "texte factice en ligne", "lorem ipsum paragraphes"],
    },
    relatedTools: ["word-counter", "url-encoder", "json-formatter", "html-formatter", "base64"],
    howItWorks: {
      en: [
        { name: "Set the output type", text: "Choose whether to generate by words, sentences, or paragraphs." },
        { name: "Set the count", text: "Enter the quantity you need. The preview updates instantly." },
        { name: "Copy the text", text: "Click Copy. Your placeholder text is ready to paste into Figma, HTML, a CMS, or anywhere else." },
      ],
      fr: [
        { name: "Définissez le type de sortie", text: "Choisissez de générer par mots, phrases ou paragraphes." },
        { name: "Définissez le nombre", text: "Entrez la quantité souhaitée. L'aperçu se met à jour instantanément." },
        { name: "Copiez le texte", text: "Cliquez sur Copier. Votre texte de remplacement est prêt à coller dans Figma, HTML, un CMS ou n'importe où ailleurs." },
      ],
    },
    about: {
      en: "Lorem Ipsum text has been the standard placeholder for typesetting and design since the 1500s. It mimics natural language letter distribution without conveying meaning, allowing designers and developers to focus on layout and typography without distraction from readable content.",
      fr: "Le texte Lorem Ipsum est le texte de remplacement standard pour la typographie et le design depuis les années 1500. Il imite la distribution naturelle des lettres d'une langue sans véhiculer de sens, permettant aux designers et développeurs de se concentrer sur la mise en page et la typographie.",
    },
    faqs: {
      en: [
        { q: "Where does Lorem Ipsum text come from?", a: "It derives from sections 1.10.32 and 1.10.33 of 'de Finibus Bonorum et Malorum' by Cicero, written in 45 BC. The text was scrambled in the 1500s to make it unreadable for design proofing purposes." },
        { q: "Is the generated text always the same?", a: "The standard Lorem Ipsum passage is deterministic. For variation, many generators use random word selection from a Lorem Ipsum word list, this tool offers both." },
        { q: "Is Lorem Ipsum Generator free?", a: `Yes. ${SITE_CONFIG.shortName} Lorem Ipsum Generator is completely free with no account required.` },
      ],
      fr: [
        { q: "D'où vient le texte Lorem Ipsum ?", a: "Il est dérivé des sections 1.10.32 et 1.10.33 du 'de Finibus Bonorum et Malorum' de Cicéron, écrit en 45 av. J.-C. Le texte a été brouillé dans les années 1500 pour le rendre illisible à des fins de maquette typographique." },
        { q: "Le texte généré est-il toujours le même ?", a: "Le passage Lorem Ipsum standard est déterministe. Pour les variations, de nombreux générateurs utilisent une sélection aléatoire de mots d'une liste Lorem Ipsum." },
        { q: "Le générateur Lorem Ipsum est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Lorem Ipsum Generator est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "ocr",
    slugs: { en: "ocr-image-to-text", fr: "ocr-image-en-texte" },
    title: { en: `OCR - Extract Text from Images Free Online | ${SITE_CONFIG.name}`, fr: `OCR - Extraire le Texte des Images Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "OCR (Image to Text", fr: "OCR) Image en Texte" },
    description: { en: "Extract text from scanned images, photos, and screenshots using Tesseract OCR. Supports 40+ languages. Download as TXT.", fr: "Extrayez du texte d'images numérisées, photos et captures d'écran avec Tesseract OCR. Supporte 40+ langues. Téléchargez en TXT." },
    keywords: {
      en: ["ocr online free", "extract text from image", "image to text converter", "tesseract ocr online", "scan text from photo", "ocr jpg png"],
      fr: ["ocr en ligne gratuit", "extraire texte image", "convertisseur image en texte", "tesseract ocr", "scanner texte photo"],
    },
    relatedTools: ["pdf-to-text", "metadata-cleaner", "pdf-to-word", "image-converter", "pdf-to-image"],
    howItWorks: {
      en: [
        { name: "Upload your image", text: "Drop a PNG, JPG, TIFF, or BMP image. Photos of printed text, scanned documents, or screenshots all work." },
        { name: "Select language", text: "Choose the language of the text in your image for better recognition accuracy (default: English)." },
        { name: "Extract and download", text: "Click Extract. The recognised text appears in the output area. Copy to clipboard or download as a .txt file." },
      ],
      fr: [
        { name: "Chargez votre image", text: "Déposez une image PNG, JPG, TIFF ou BMP. Les photos de texte imprimé, les documents numérisés ou les captures d'écran fonctionnent tous." },
        { name: "Sélectionnez la langue", text: "Choisissez la langue du texte dans votre image pour une meilleure précision de reconnaissance (par défaut : Anglais)." },
        { name: "Extrayez et téléchargez", text: "Cliquez sur Extraire. Le texte reconnu apparaît dans la zone de sortie. Copiez ou téléchargez en fichier .txt." },
      ],
    },
    about: {
      en: "OCR (Optical Character Recognition) converts images of text into machine-readable characters. This tool uses Tesseract.js (a port of Google's Tesseract engine) to recognise text in over 40 languages directly in your browser. Best results come from high-resolution images with good contrast between text and background.",
      fr: "L'OCR (Reconnaissance Optique de Caractères) convertit les images de texte en caractères lisibles par machine. Cet outil utilise Tesseract.js (un portage du moteur Tesseract de Google) pour reconnaître le texte dans plus de 40 langues directement dans votre navigateur.",
    },
    faqs: {
      en: [
        { q: "What image quality gives the best OCR results?", a: "High resolution (300 DPI or higher), good contrast between text and background, horizontal text orientation, and minimal noise produce the best results. Blurry, low-contrast, or tilted images will have lower accuracy." },
        { q: "Does OCR work with handwriting?", a: "Tesseract was designed for printed text and produces poor results with cursive handwriting. Block letters or very neat printing may be partially recognised but accuracy will be lower than for printed documents." },
        { q: "Is OCR free?", a: `Yes. ${SITE_CONFIG.shortName} OCR tool is completely free with no account required.` },
      ],
      fr: [
        { q: "Quelle qualité d'image donne les meilleurs résultats OCR ?", a: "Une haute résolution (300 DPI ou plus), un bon contraste entre le texte et l'arrière-plan, une orientation horizontale du texte et un minimum de bruit produisent les meilleurs résultats." },
        { q: "L'OCR fonctionne-t-il avec l'écriture manuscrite ?", a: "Tesseract a été conçu pour le texte imprimé et produit de mauvais résultats avec l'écriture cursive. Les lettres en majuscules peuvent être partiellement reconnues mais avec une précision inférieure." },
        { q: "L'outil OCR est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} OCR est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "pdf-to-excel",
    slugs: { en: "convert-pdf-to-excel", fr: "convertir-pdf-en-excel" },
    title: { en: `PDF to Excel Converter - Extract Tables Free Online | ${SITE_CONFIG.name}`, fr: `Convertir PDF en Excel - Extraire Tableaux Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "PDF to Excel Converter", fr: "Convertisseur PDF en Excel" },
    description: { en: "Extract tables from PDF files into an Excel spreadsheet (.xlsx). Detects table structure and maps data to rows and columns.", fr: "Extrayez des tableaux de fichiers PDF dans un tableur Excel (.xlsx). Détecte la structure des tableaux et mappe les données." },
    keywords: {
      en: ["pdf to excel converter", "extract table from pdf", "convert pdf to xlsx online", "pdf table extractor free", "pdf to spreadsheet"],
      fr: ["convertir pdf en excel", "extraire tableau pdf", "pdf en xlsx gratuit", "extracteur tableau pdf"],
    },
    relatedTools: ["excel-to-pdf", "pdf-to-text", "csv-to-excel", "pdf-to-word", "excel-to-csv"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Drop a PDF containing tables. The tool scans each page for table-like structures." },
        { name: "Table detection", text: "Detected tables are listed by page. Select which tables to include in the Excel output." },
        { name: "Download the XLSX", text: "Click Export. Each detected table becomes a sheet in the downloaded Excel workbook." },
      ],
      fr: [
        { name: "Chargez votre PDF", text: "Déposez un PDF contenant des tableaux. L'outil scanne chaque page à la recherche de structures de type tableau." },
        { name: "Détection des tableaux", text: "Les tableaux détectés sont listés par page. Sélectionnez ceux à inclure dans la sortie Excel." },
        { name: "Téléchargez le XLSX", text: "Cliquez sur Exporter. Chaque tableau détecté devient une feuille dans le classeur Excel téléchargé." },
      ],
    },
    about: {
      en: "Extracting tables from PDF is notoriously difficult because PDFs describe visual positions, not data structure. This tool uses heuristics to detect rectangular table regions and map cell positions to rows and columns. Results are best on PDFs created from spreadsheets or word processors; scanned PDFs or PDFs with complex nested tables may produce partial results.",
      fr: "L'extraction de tableaux depuis des PDF est notoirement difficile car les PDF décrivent des positions visuelles, pas une structure de données. Cet outil utilise des heuristiques pour détecter les régions tabulaires rectangulaires.",
    },
    faqs: {
      en: [
        { q: "Does this work on scanned PDFs?", a: "Scanned PDFs (image-only PDFs) do not contain text data, so table extraction is not possible. Use the OCR tool first to convert the scan to a text-based PDF, then try table extraction." },
        { q: "Will all tables be extracted correctly?", a: "Simple single-level tables with clear borders extract well. Merged cells, nested tables, and tables spanning multiple pages may produce imperfect results that need manual cleanup in Excel." },
        { q: "Is PDF to Excel Converter free?", a: `Yes. ${SITE_CONFIG.shortName} PDF to Excel Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Cela fonctionne-t-il sur les PDF numérisés ?", a: "Les PDF numérisés (PDF image uniquement) ne contiennent pas de données textuelles. Utilisez d'abord l'outil OCR pour convertir le scan en PDF basé sur du texte, puis essayez l'extraction de tableaux." },
        { q: "Tous les tableaux seront-ils correctement extraits ?", a: "Les tableaux simples à un seul niveau avec des bordures claires s'extraient bien. Les cellules fusionnées et les tableaux imbriqués peuvent produire des résultats imparfaits." },
        { q: "Le convertisseur PDF en Excel est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} PDF en Excel est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "pdf-to-pptx",
    slugs: { en: "convert-pdf-to-powerpoint", fr: "convertir-pdf-en-powerpoint" },
    title: { en: `PDF to PowerPoint Converter - Free Online Tool | ${SITE_CONFIG.name}`, fr: `Convertir PDF en PowerPoint - Outil Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "PDF to PowerPoint Converter", fr: "Convertisseur PDF en PowerPoint" },
    description: { en: "Convert each PDF page into a PowerPoint slide (.pptx). Each page becomes an image slide, great for presentations and repurposing content.", fr: "Convertissez chaque page PDF en une diapositive PowerPoint (.pptx). Chaque page devient une diapositive image." },
    keywords: {
      en: ["pdf to powerpoint converter", "convert pdf to pptx online", "pdf to slides free", "pdf page to powerpoint slide"],
      fr: ["convertir pdf en powerpoint", "pdf en pptx gratuit", "pdf en diapositives", "convertir page pdf en slide"],
    },
    relatedTools: ["pptx-to-pdf", "pdf-to-word", "pptx-to-images", "pdf-compress", "reorder-pdf"],
    howItWorks: {
      en: [
        { name: "Upload your PDF", text: "Drop a PDF file. Each page will become one slide in the output presentation." },
        { name: "Convert to PPTX", text: "Each PDF page is rendered as a high-quality image and placed on a widescreen slide." },
        { name: "Download the presentation", text: "The .pptx file downloads immediately, ready to open in PowerPoint or Google Slides." },
      ],
      fr: [
        { name: "Chargez votre PDF", text: "Déposez un fichier PDF. Chaque page deviendra une diapositive dans la présentation de sortie." },
        { name: "Conversion en PPTX", text: "Chaque page PDF est rendue comme une image haute qualité et placée sur une diapositive au format large." },
        { name: "Téléchargez la présentation", text: "Le fichier .pptx se télécharge immédiatement, prêt à ouvrir dans PowerPoint ou Google Slides." },
      ],
    },
    about: {
      en: "Converting PDF pages to PowerPoint slides is a common workflow for repurposing reports, brochures, or academic papers as presentations. Since PDF pages are rendered as images per slide, the visual appearance is preserved exactly, though the text becomes part of an image and won't be editable in PowerPoint.",
      fr: "Convertir des pages PDF en diapositives PowerPoint est un flux de travail courant pour réutiliser des rapports, brochures ou documents académiques en présentations. Les pages PDF étant rendues comme images par diapositive, l'apparence visuelle est préservée exactement.",
    },
    faqs: {
      en: [
        { q: "Can I edit the text on slides after conversion?", a: "No. Each slide contains the PDF page as an image. Text within the image is not selectable or editable in PowerPoint. For editable text, use the PDF to Word converter instead." },
        { q: "What aspect ratio are the slides?", a: "Slides are created in the standard widescreen 16:9 format. The PDF page image is scaled to fit within the slide area." },
        { q: "Is PDF to PowerPoint Converter free?", a: `Yes. ${SITE_CONFIG.shortName} PDF to PowerPoint Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Puis-je modifier le texte des diapositives après la conversion ?", a: "Non. Chaque diapositive contient la page PDF sous forme d'image. Le texte dans l'image n'est pas sélectionnable dans PowerPoint. Pour un texte modifiable, utilisez plutôt le convertisseur PDF en Word." },
        { q: "Quel format ont les diapositives ?", a: "Les diapositives sont créées au format large standard 16:9. L'image de la page PDF est mise à l'échelle pour s'adapter à la zone de diapositive." },
        { q: "Le convertisseur PDF en PowerPoint est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} PDF en PowerPoint est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "pptx-to-images",
    slugs: { en: "convert-powerpoint-to-images", fr: "convertir-powerpoint-en-images" },
    title: { en: `PowerPoint to Images - Export Slides as PNG | ${SITE_CONFIG.name}`, fr: `PowerPoint en Images - Exporter les Diapositives en PNG | ${SITE_CONFIG.name}` },
    h1: { en: "PowerPoint to Images", fr: "PowerPoint en Images" },
    description: { en: "Export each PowerPoint slide as a PNG image and download all images as a ZIP archive. No PowerPoint required.", fr: "Exportez chaque diapositive PowerPoint en PNG et téléchargez toutes les images en ZIP. Sans PowerPoint requis." },
    keywords: {
      en: ["powerpoint to images", "convert pptx to png", "export slides as images", "pptx to jpg free", "screenshot presentation slides"],
      fr: ["powerpoint en images", "convertir pptx en png", "exporter diapositives en images", "pptx en jpg gratuit"],
    },
    relatedTools: ["pptx-to-pdf", "image-converter", "pdf-to-image", "image-compress", "pdf-to-pptx"],
    howItWorks: {
      en: [
        { name: "Upload your PPTX", text: "Drop a .pptx file. The presentation is parsed and each slide is rendered." },
        { name: "Slides rendered as images", text: "Each slide becomes a high-resolution PNG image, preserving fonts, colors, and layout." },
        { name: "Download the ZIP", text: "All slide images download as a single ZIP archive. Individual slide images are named slide-1.png, slide-2.png, etc." },
      ],
      fr: [
        { name: "Chargez votre PPTX", text: "Déposez un fichier .pptx. La présentation est analysée et chaque diapositive est rendue." },
        { name: "Diapositives rendues en images", text: "Chaque diapositive devient une image PNG haute résolution, préservant les polices, couleurs et mise en page." },
        { name: "Téléchargez le ZIP", text: "Toutes les images de diapositives se téléchargent dans une seule archive ZIP." },
      ],
    },
    about: {
      en: "Exporting presentation slides as images is useful for embedding them on websites, sending previews by email, uploading to social media, or creating thumbnail grids. PNG output preserves slide content at high resolution without requiring recipients to have PowerPoint installed.",
      fr: "L'exportation de diapositives de présentation en images est utile pour les intégrer sur des sites Web, envoyer des aperçus par e-mail, publier sur les réseaux sociaux ou créer des grilles de miniatures. La sortie PNG préserve le contenu des diapositives en haute résolution.",
    },
    faqs: {
      en: [
        { q: "Are animations and transitions included?", a: "No. Animations and slide transitions are static, each slide is captured as a single frame showing the fully-built slide state." },
        { q: "What resolution are the exported images?", a: "Images are exported at 96–150 DPI by default, which is sufficient for web use. Slides are rendered at the native 16:9 aspect ratio." },
        { q: "Is PowerPoint to Images free?", a: `Yes. ${SITE_CONFIG.shortName} PowerPoint to Images is completely free with no account required.` },
      ],
      fr: [
        { q: "Les animations et transitions sont-elles incluses ?", a: "Non. Les animations et transitions de diapositives sont statiques, chaque diapositive est capturée comme une seule image montrant l'état final." },
        { q: "Quelle résolution ont les images exportées ?", a: "Les images sont exportées à 96–150 DPI par défaut, ce qui est suffisant pour une utilisation web. Les diapositives sont rendues au format natif 16:9." },
        { q: "PowerPoint en Images est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} PowerPoint en Images est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
];
