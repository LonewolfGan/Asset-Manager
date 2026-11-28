/**
 * Workflow Follow-Up Registry (SSOT)
 * Maps output file formats to coherent, strictly compatible next actions.
 * Terminal utilities without output files return empty arrays (zero slop).
 */

export type FollowUpFormatCategory =
  | 'pdf'
  | 'image'
  | 'csv'
  | 'json'
  | 'docx'
  | 'xlsx'
  | 'md'
  | 'txt'
  | 'odt'
  | 'rtf'
  | 'epub'
  | 'html'
  | 'pptx'
  | 'none';

export interface FollowUpAction {
  id: string;
  title: string;
  description: string;
  ctaText: string;
  route: string;
  supportsHandoff: boolean;
  category: FollowUpFormatCategory;
}

interface ActionDefinition {
  id: string;
  category: FollowUpFormatCategory;
  supportsHandoff: boolean;
  slugs: { en: string; fr: string };
  title: { en: string; fr: string };
  description: { en: string; fr: string };
  ctaText: { en: string; fr: string };
}

const ACTION_DEFINITIONS: Record<string, ActionDefinition> = {
  // ─── PDF Actions ───
  'pdf-compress': {
    id: 'pdf-compress',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'compress-pdf', fr: 'compresser-pdf' },
    title: { en: 'Compress PDF', fr: 'Compresser le PDF' },
    description: {
      en: 'Reduce file size up to 80% without visible quality degradation.',
      fr: 'Allégez la taille du document jusqu’à 80% sans perte de netteté.',
    },
    ctaText: { en: 'Compress', fr: 'Compresser' },
  },
  'pdf-protect': {
    id: 'pdf-protect',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'protect-pdf', fr: 'proteger-pdf' },
    title: { en: 'Protect PDF', fr: 'Protéger le PDF' },
    description: {
      en: 'Encrypt document with standard AES-256 password protection.',
      fr: 'Chiffrez et verrouillez le document avec un mot de passe fort.',
    },
    ctaText: { en: 'Protect', fr: 'Protéger' },
  },
  'pdf-merge': {
    id: 'pdf-merge',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'merge-pdf', fr: 'fusionner-pdf' },
    title: { en: 'Merge with Other PDFs', fr: 'Fusionner avec d’autres PDF' },
    description: {
      en: 'Combine multiple PDF documents into a single organized file.',
      fr: 'Assemblez plusieurs documents PDF en un seul fichier ordonné.',
    },
    ctaText: { en: 'Merge', fr: 'Fusionner' },
  },
  'pdf-page-numbers': {
    id: 'pdf-page-numbers',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'add-page-numbers-to-pdf', fr: 'ajouter-numeros-page-pdf' },
    title: { en: 'Add Page Numbers', fr: 'Numéroter les pages' },
    description: {
      en: 'Insert vector page numbers with customizable font, size, and position.',
      fr: 'Insérez des numéros de page vectoriels parfaitement calibrés.',
    },
    ctaText: { en: 'Number Pages', fr: 'Numéroter' },
  },
  'pdf-watermark': {
    id: 'pdf-watermark',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'watermark-pdf', fr: 'ajouter-filigrane-pdf' },
    title: { en: 'Add Watermark', fr: 'Ajouter un filigrane' },
    description: {
      en: 'Stamp text or brand watermark across pages for copyright protection.',
      fr: 'Appliquez un filigrane de texte ou logo pour protéger la provenance.',
    },
    ctaText: { en: 'Watermark', fr: 'Filigraner' },
  },
  'pdf-split': {
    id: 'pdf-split',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'split-pdf', fr: 'decouper-pdf' },
    title: { en: 'Split Pages', fr: 'Découper le PDF' },
    description: {
      en: 'Extract individual pages or ranges into separate clean documents.',
      fr: 'Isolez ou extrayez des plages de pages en fichiers indépendants.',
    },
    ctaText: { en: 'Split', fr: 'Découper' },
  },
  'pdf-to-word': {
    id: 'pdf-to-word',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'convert-pdf-to-word', fr: 'convertir-pdf-en-word' },
    title: { en: 'Convert to Word', fr: 'Convertir en Word' },
    description: {
      en: 'Turn PDF pages into fully editable Microsoft Word (.docx) document.',
      fr: 'Transformez vos pages PDF en document Word (.docx) modifiable.',
    },
    ctaText: { en: 'To Word', fr: 'Vers Word' },
  },
  'pdf-to-pdfa': {
    id: 'pdf-to-pdfa',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'convert-pdf-to-pdfa', fr: 'convertir-pdf-en-pdfa' },
    title: { en: 'Convert to PDF/A', fr: 'Convertir en PDF/A' },
    description: {
      en: 'Archive your PDF for long-term ISO compliance and legal durability.',
      fr: 'Archivez votre PDF aux normes ISO et archivage légal longue durée.',
    },
    ctaText: { en: 'To PDF/A', fr: 'Vers PDF/A' },
  },
  'pdf-to-image': {
    id: 'pdf-to-image',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'convert-pdf-to-jpg', fr: 'convertir-pdf-en-jpg' },
    title: { en: 'PDF to Images', fr: 'PDF en images' },
    description: {
      en: 'Extract each PDF page as high-resolution JPG or PNG images.',
      fr: 'Extrayez chaque page PDF sous forme d’images JPG ou PNG haute définition.',
    },
    ctaText: { en: 'To Images', fr: 'Vers images' },
  },

  // ─── Image Actions ───
  'image-compress': {
    id: 'image-compress',
    category: 'image',
    supportsHandoff: true,
    slugs: { en: 'compress-image', fr: 'compresser-image' },
    title: { en: 'Compress Image', fr: 'Compresser l’image' },
    description: {
      en: 'Drastically reduce image weight while keeping visual clarity.',
      fr: 'Réduisez le poids du fichier pour le web et les e-mails sans perte visible.',
    },
    ctaText: { en: 'Compress', fr: 'Compresser' },
  },
  'image-to-pdf': {
    id: 'image-to-pdf',
    category: 'image',
    supportsHandoff: true,
    slugs: { en: 'convert-image-to-pdf', fr: 'convertir-image-en-pdf' },
    title: { en: 'Convert to PDF', fr: 'Convertir en PDF' },
    description: {
      en: 'Pack your high-res image into a printable standard PDF document.',
      fr: 'Embarquez votre image dans un document PDF standardisé prêt à imprimer.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'image-resize': {
    id: 'image-resize',
    category: 'image',
    supportsHandoff: true,
    slugs: { en: 'resize-image', fr: 'redimensionner-image' },
    title: { en: 'Resize Image', fr: 'Redimensionner' },
    description: {
      en: 'Scale dimensions precisely in pixels or proportional percentage.',
      fr: 'Ajustez les dimensions au pixel près avec préservation du ratio.',
    },
    ctaText: { en: 'Resize', fr: 'Redimensionner' },
  },
  'image-crop': {
    id: 'image-crop',
    category: 'image',
    supportsHandoff: true,
    slugs: { en: 'crop-image', fr: 'recadrer-image' },
    title: { en: 'Crop Image', fr: 'Recadrer' },
    description: {
      en: 'Cut out exact focal area with standard aspect ratio presets.',
      fr: 'Recadrez les proportions idéales pour réseaux, bannières et avatars.',
    },
    ctaText: { en: 'Crop', fr: 'Recadrer' },
  },
  'watermark-image': {
    id: 'watermark-image',
    category: 'image',
    supportsHandoff: true,
    slugs: { en: 'add-watermark-to-image', fr: 'ajouter-filigrane-image' },
    title: { en: 'Add Watermark', fr: 'Ajouter un filigrane' },
    description: {
      en: 'Protect visual assets with text or logo copyright overlay.',
      fr: 'Sécurisez vos créations avec un logo ou texte de copyright en incrustation.',
    },
    ctaText: { en: 'Watermark', fr: 'Filigraner' },
  },
  'image-converter': {
    id: 'image-converter',
    category: 'image',
    supportsHandoff: true,
    slugs: { en: 'convert-image-format', fr: 'convertir-format-image' },
    title: { en: 'Convert Format', fr: 'Convertir le format' },
    description: {
      en: 'Convert image between PNG, JPG, WebP, AVIF, and HEIC instantly.',
      fr: 'Convertissez entre PNG, JPG, WebP, AVIF et HEIC instantanément.',
    },
    ctaText: { en: 'Convert', fr: 'Convertir' },
  },

  // ─── Data & Document Actions ───
  'csv-to-excel': {
    id: 'csv-to-excel',
    category: 'csv',
    supportsHandoff: true,
    slugs: { en: 'convert-csv-to-excel', fr: 'convertir-csv-en-excel' },
    title: { en: 'Convert to Excel', fr: 'Convertir en Excel' },
    description: {
      en: 'Transform flat CSV data into formatted Microsoft Excel (.xlsx) workbook.',
      fr: 'Générez un classeur Excel complet avec colonnes et typage préservés.',
    },
    ctaText: { en: 'To Excel', fr: 'Vers Excel' },
  },
  'csv-to-json': {
    id: 'csv-to-json',
    category: 'csv',
    supportsHandoff: true,
    slugs: { en: 'convert-csv-to-json', fr: 'convertir-csv-en-json' },
    title: { en: 'Convert to JSON', fr: 'Convertir en JSON' },
    description: {
      en: 'Export structured tabular rows as JSON object array for developers.',
      fr: 'Exportez vos enregistrements tabulaires en tableau d’objets JSON.',
    },
    ctaText: { en: 'To JSON', fr: 'Vers JSON' },
  },
  'json-to-csv': {
    id: 'json-to-csv',
    category: 'json',
    supportsHandoff: true,
    slugs: { en: 'convert-json-to-csv', fr: 'convertir-json-en-csv' },
    title: { en: 'Convert JSON to CSV', fr: 'Convertir en CSV' },
    description: {
      en: 'Flatten JSON arrays and objects into a spreadsheet-ready CSV.',
      fr: 'Aplatissez vos données JSON en tableau tableur CSV.',
    },
    ctaText: { en: 'To CSV', fr: 'Vers CSV' },
  },
  'excel-to-csv': {
    id: 'excel-to-csv',
    category: 'xlsx',
    supportsHandoff: true,
    slugs: { en: 'convert-excel-to-csv', fr: 'convertir-excel-en-csv' },
    title: { en: 'Convert Excel to CSV', fr: 'Convertir en CSV' },
    description: {
      en: 'Export individual sheets from an Excel workbook (.xlsx) into CSV.',
      fr: 'Exportez les feuilles de calcul Excel (.xlsx) en fichiers CSV.',
    },
    ctaText: { en: 'To CSV', fr: 'Vers CSV' },
  },
  'word-to-pdf': {
    id: 'word-to-pdf',
    category: 'docx',
    supportsHandoff: true,
    slugs: { en: 'convert-word-to-pdf', fr: 'convertir-word-en-pdf' },
    title: { en: 'Convert to PDF', fr: 'Convertir en PDF' },
    description: {
      en: 'Generate high-fidelity PDF ready for signing, archiving, or sharing.',
      fr: 'Générez un document PDF haute fidélité prêt à signer ou archiver.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'word-to-markdown': {
    id: 'word-to-markdown',
    category: 'docx',
    supportsHandoff: true,
    slugs: { en: 'convert-word-to-markdown', fr: 'convertir-word-en-markdown' },
    title: { en: 'Convert to Markdown', fr: 'Convertir en Markdown' },
    description: {
      en: 'Extract headings, lists, and tables into clean Markdown.',
      fr: 'Extrayez le contenu de votre fichier Word en format Markdown structuré.',
    },
    ctaText: { en: 'To Markdown', fr: 'Vers Markdown' },
  },
  'word-to-text': {
    id: 'word-to-text',
    category: 'docx',
    supportsHandoff: true,
    slugs: { en: 'convert-word-to-text', fr: 'convertir-word-en-texte' },
    title: { en: 'Convert to Plain Text', fr: 'Convertir en texte brut' },
    description: {
      en: 'Strip all formatting and extract clean plain text.',
      fr: 'Extrayez le texte brut de votre document Word sans mise en forme.',
    },
    ctaText: { en: 'To Text', fr: 'Vers Texte' },
  },
  'word-to-epub': {
    id: 'word-to-epub',
    category: 'docx',
    supportsHandoff: true,
    slugs: { en: 'convert-word-to-epub', fr: 'convertir-word-en-epub' },
    title: { en: 'Convert to EPUB', fr: 'Convertir en EPUB' },
    description: {
      en: 'Transform your Word document into a reflowable e-book.',
      fr: 'Transformez votre document Word en livre numérique EPUB.',
    },
    ctaText: { en: 'To EPUB', fr: 'Vers EPUB' },
  },
  'markdown-to-pdf': {
    id: 'markdown-to-pdf',
    category: 'md',
    supportsHandoff: true,
    slugs: { en: 'convert-markdown-to-pdf', fr: 'convertir-markdown-en-pdf' },
    title: { en: 'Markdown to PDF', fr: 'Markdown en PDF' },
    description: {
      en: 'Render Markdown notes or documentation into a clean PDF.',
      fr: 'Compilez vos notes Markdown en document PDF prêt pour impression.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'markdown-to-docx': {
    id: 'markdown-to-docx',
    category: 'md',
    supportsHandoff: true,
    slugs: { en: 'convert-markdown-to-word', fr: 'convertir-markdown-en-word' },
    title: { en: 'Markdown to Word', fr: 'Markdown en Word' },
    description: {
      en: 'Convert Markdown headings, tables, and lists into a native Word document.',
      fr: 'Convertissez du Markdown en document Word (.docx) natif.',
    },
    ctaText: { en: 'To Word', fr: 'Vers Word' },
  },
  'txt-to-pdf': {
    id: 'txt-to-pdf',
    category: 'txt',
    supportsHandoff: true,
    slugs: { en: 'convert-text-to-pdf', fr: 'convertir-texte-en-pdf' },
    title: { en: 'Convert Text to PDF', fr: 'Convertir le texte en PDF' },
    description: {
      en: 'Compile plain text into a formatted, printable PDF.',
      fr: 'Transformez votre texte brut en document PDF prêt à l’impression.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'txt-to-docx': {
    id: 'txt-to-docx',
    category: 'txt',
    supportsHandoff: true,
    slugs: { en: 'convert-text-to-word', fr: 'convertir-texte-en-word' },
    title: { en: 'Convert Text to Word', fr: 'Convertir en Word' },
    description: {
      en: 'Turn plain text into an editable Microsoft Word (.docx) document.',
      fr: 'Convertissez votre texte en document Word modifiable (.docx).',
    },
    ctaText: { en: 'To Word', fr: 'Vers Word' },
  },
  'word-counter': {
    id: 'word-counter',
    category: 'txt',
    supportsHandoff: true,
    slugs: { en: 'word-character-counter', fr: 'compteur-mots-caracteres' },
    title: { en: 'Word Counter & Stats', fr: 'Compteur de mots' },
    description: {
      en: 'Analyze word count, reading time, character count, and text metrics.',
      fr: 'Analysez le nombre de mots, le temps de lecture et la densité du texte.',
    },
    ctaText: { en: 'Analyze', fr: 'Analyser' },
  },
  'odt-to-pdf': {
    id: 'odt-to-pdf',
    category: 'odt',
    supportsHandoff: true,
    slugs: { en: 'convert-odt-to-pdf', fr: 'convertir-odt-en-pdf' },
    title: { en: 'Convert ODT to PDF', fr: 'Convertir ODT en PDF' },
    description: {
      en: 'Compile your OpenDocument Text (.odt) into a high-fidelity PDF.',
      fr: 'Convertissez votre fichier OpenDocument (.odt) en document PDF propre.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'rtf-to-pdf': {
    id: 'rtf-to-pdf',
    category: 'rtf',
    supportsHandoff: true,
    slugs: { en: 'convert-rtf-to-pdf', fr: 'convertir-rtf-en-pdf' },
    title: { en: 'Convert RTF to PDF', fr: 'Convertir RTF en PDF' },
    description: {
      en: 'Turn your Rich Text Format (.rtf) into a standardized PDF.',
      fr: 'Transformez votre document RTF en fichier PDF prêt à partager.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'epub-to-pdf': {
    id: 'epub-to-pdf',
    category: 'epub',
    supportsHandoff: true,
    slugs: { en: 'convert-epub-to-pdf', fr: 'convertir-epub-en-pdf' },
    title: { en: 'Convert EPUB to PDF', fr: 'Convertir EPUB en PDF' },
    description: {
      en: 'Compile your EPUB e-book into a clean, printable PDF.',
      fr: 'Compilez votre livre EPUB en document PDF prêt pour impression.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'epub-to-word': {
    id: 'epub-to-word',
    category: 'epub',
    supportsHandoff: true,
    slugs: { en: 'convert-epub-to-word', fr: 'convertir-epub-en-word' },
    title: { en: 'Convert EPUB to Word', fr: 'Convertir EPUB en Word' },
    description: {
      en: 'Transform an EPUB e-book into an editable Word (.docx) document.',
      fr: 'Transformez un livre EPUB en document Word modifiable (.docx).',
    },
    ctaText: { en: 'To Word', fr: 'Vers Word' },
  },
  'html-to-pdf': {
    id: 'html-to-pdf',
    category: 'html',
    supportsHandoff: true,
    slugs: { en: 'convert-html-to-pdf', fr: 'convertir-html-en-pdf' },
    title: { en: 'Convert HTML to PDF', fr: 'Convertir HTML en PDF' },
    description: {
      en: 'Render web pages or HTML snippets into high-fidelity PDF.',
      fr: 'Compilez du code HTML ou des snippets en document PDF propre.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'html-to-word': {
    id: 'html-to-word',
    category: 'html',
    supportsHandoff: true,
    slugs: { en: 'convert-html-to-word', fr: 'convertir-html-en-word' },
    title: { en: 'Convert HTML to Word', fr: 'Convertir HTML en Word' },
    description: {
      en: 'Convert HTML code into an editable Microsoft Word (.docx) file.',
      fr: 'Convertissez du code HTML en fichier Word (.docx) modifiable.',
    },
    ctaText: { en: 'To Word', fr: 'Vers Word' },
  },
  'html-to-markdown': {
    id: 'html-to-markdown',
    category: 'html',
    supportsHandoff: true,
    slugs: { en: 'convert-html-to-markdown', fr: 'convertir-html-en-markdown' },
    title: { en: 'Convert HTML to Markdown', fr: 'Convertir HTML en Markdown' },
    description: {
      en: 'Strip HTML tags and convert formatting into clean Markdown.',
      fr: 'Extrayez le contenu HTML en syntaxe Markdown propre et lisible.',
    },
    ctaText: { en: 'To Markdown', fr: 'Vers Markdown' },
  },
  'pptx-to-pdf': {
    id: 'pptx-to-pdf',
    category: 'pptx',
    supportsHandoff: true,
    slugs: { en: 'convert-powerpoint-to-pdf', fr: 'convertir-powerpoint-en-pdf' },
    title: { en: 'Convert PowerPoint to PDF', fr: 'Convertir PowerPoint en PDF' },
    description: {
      en: 'Export PowerPoint slides (.pptx) into a high-fidelity PDF.',
      fr: 'Exportez vos diapositives PowerPoint (.pptx) en document PDF propre.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'pptx-to-images': {
    id: 'pptx-to-images',
    category: 'pptx',
    supportsHandoff: true,
    slugs: { en: 'convert-powerpoint-to-images', fr: 'convertir-powerpoint-en-images' },
    title: { en: 'PowerPoint to Images', fr: 'PowerPoint en images' },
    description: {
      en: 'Extract individual slide decks as high-resolution PNG images.',
      fr: 'Extrayez chaque diapositive sous forme d’images PNG haute résolution.',
    },
    ctaText: { en: 'To Images', fr: 'Vers Images' },
  },
  'pdf-rotate': {
    id: 'pdf-rotate',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'rotate-pdf', fr: 'pivoter-pdf' },
    title: { en: 'Rotate PDF', fr: 'Faire pivoter le PDF' },
    description: {
      en: 'Rotate pages 90°, 180°, or 270° and fix document orientation.',
      fr: 'Pivotez les pages à 90°, 180° ou 270° pour corriger l’orientation.',
    },
    ctaText: { en: 'Rotate', fr: 'Pivoter' },
  },
  'excel-to-pdf': {
    id: 'excel-to-pdf',
    category: 'xlsx',
    supportsHandoff: true,
    slugs: { en: 'convert-excel-to-pdf', fr: 'convertir-excel-en-pdf' },
    title: { en: 'Excel to PDF', fr: 'Excel en PDF' },
    description: {
      en: 'Compile spreadsheet workbooks (.xlsx) into clean, printable PDF.',
      fr: 'Compilez vos classeurs Excel (.xlsx) en document PDF propre.',
    },
    ctaText: { en: 'To PDF', fr: 'Vers PDF' },
  },
  'word-to-html': {
    id: 'word-to-html',
    category: 'docx',
    supportsHandoff: true,
    slugs: { en: 'convert-word-to-html', fr: 'convertir-word-en-html' },
    title: { en: 'Word to HTML', fr: 'Word en HTML' },
    description: {
      en: 'Convert Word (.docx) documents into clean, semantic HTML5 code.',
      fr: 'Convertissez vos documents Word en code HTML5 propre et sémantique.',
    },
    ctaText: { en: 'To HTML', fr: 'Vers HTML' },
  },
  'pdf-to-text': {
    id: 'pdf-to-text',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'convert-pdf-to-text', fr: 'convertir-pdf-en-texte' },
    title: { en: 'PDF to Text', fr: 'PDF en texte' },
    description: {
      en: 'Extract raw textual content from PDF without formatting.',
      fr: 'Extrayez le contenu texte brut de votre PDF sans mise en forme.',
    },
    ctaText: { en: 'To Text', fr: 'Vers Texte' },
  },
  'pdf-to-markdown': {
    id: 'pdf-to-markdown',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'convert-pdf-to-markdown', fr: 'convertir-pdf-en-markdown' },
    title: { en: 'PDF to Markdown', fr: 'PDF en Markdown' },
    description: {
      en: 'Extract structural headings and lists from PDF into Markdown.',
      fr: 'Extrayez la structure et le texte de votre PDF en Markdown propre.',
    },
    ctaText: { en: 'To Markdown', fr: 'Vers Markdown' },
  },
  'pdf-to-epub': {
    id: 'pdf-to-epub',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'convert-pdf-to-epub', fr: 'convertir-pdf-en-epub' },
    title: { en: 'PDF to EPUB', fr: 'PDF en EPUB' },
    description: {
      en: 'Convert fixed PDF layout into reflowable e-book format.',
      fr: 'Convertissez votre document PDF en livre numérique EPUB fluide.',
    },
    ctaText: { en: 'To EPUB', fr: 'Vers EPUB' },
  },
  'pdf-to-html': {
    id: 'pdf-to-html',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'convert-pdf-to-html', fr: 'convertir-pdf-en-html' },
    title: { en: 'PDF to HTML', fr: 'PDF en HTML' },
    description: {
      en: 'Convert PDF document into web-ready HTML page.',
      fr: 'Convertissez votre document PDF en page HTML publiable.',
    },
    ctaText: { en: 'To HTML', fr: 'Vers HTML' },
  },
  'pdf-to-pptx': {
    id: 'pdf-to-pptx',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'convert-pdf-to-powerpoint', fr: 'convertir-pdf-en-powerpoint' },
    title: { en: 'PDF to PowerPoint', fr: 'PDF en PowerPoint' },
    description: {
      en: 'Transform PDF slides into editable presentation slides.',
      fr: 'Transformez vos pages PDF en diapositives PowerPoint éditables.',
    },
    ctaText: { en: 'To PPTX', fr: 'Vers PPTX' },
  },
  'pdf-to-excel': {
    id: 'pdf-to-excel',
    category: 'pdf',
    supportsHandoff: true,
    slugs: { en: 'convert-pdf-to-excel', fr: 'convertir-pdf-en-excel' },
    title: { en: 'PDF to Excel', fr: 'PDF en Excel' },
    description: {
      en: 'Extract tables and numerical columns into spreadsheet (.xlsx).',
      fr: 'Extrayez les tableaux et données chiffrées en classeur Excel.',
    },
    ctaText: { en: 'To Excel', fr: 'Vers Excel' },
  },
  'ai-text-scrubber': {
    id: 'ai-text-scrubber',
    category: 'txt',
    supportsHandoff: true,
    slugs: { en: 'remove-ai-text-watermarks', fr: 'supprimer-filigranes-texte-ia' },
    title: { en: 'AI Text Scrubber', fr: 'Nettoyeur de texte IA' },
    description: {
      en: 'Remove AI detection patterns, invisible tokens, and humanize text.',
      fr: 'Supprimez les tics d’IA, caractères invisibles et humanisez le texte.',
    },
    ctaText: { en: 'Humanize', fr: 'Humaniser' },
  },
  'metadata-cleaner': {
    id: 'metadata-cleaner',
    category: 'txt',
    supportsHandoff: true,
    slugs: { en: 'clean-file-metadata', fr: 'nettoyer-metadonnees-fichier' },
    title: { en: 'Clean Metadata', fr: 'Nettoyer les métadonnées' },
    description: {
      en: 'Strip author info, camera EXIF, and sensitive document tags.',
      fr: 'Supprimez les métadonnées EXIF, auteur et tags sensibles du fichier.',
    },
    ctaText: { en: 'Clean', fr: 'Nettoyer' },
  },
  'background-remover': {
    id: 'background-remover',
    category: 'image',
    supportsHandoff: true,
    slugs: { en: 'remove-image-background', fr: 'supprimer-fond-image' },
    title: { en: 'Remove Background', fr: 'Supprimer le fond' },
    description: {
      en: 'Isolate main subject and generate transparent PNG in one click.',
      fr: 'Détourez le sujet principal et obtenez un PNG transparent instantané.',
    },
    ctaText: { en: 'Remove BG', fr: 'Détourer' },
  },
  'diff-checker': {
    id: 'diff-checker',
    category: 'txt',
    supportsHandoff: true,
    slugs: { en: 'text-diff-checker', fr: 'comparateur-de-texte' },
    title: { en: 'Text Diff Checker', fr: 'Comparateur de texte' },
    description: {
      en: 'Compare two text versions side by side to see additions and changes.',
      fr: 'Comparez deux versions d’un texte pour voir les modifications ligne par ligne.',
    },
    ctaText: { en: 'Compare', fr: 'Comparer' },
  },
  'base64': {
    id: 'base64',
    category: 'txt',
    supportsHandoff: true,
    slugs: { en: 'base64-encode-decode', fr: 'encodeur-base64' },
    title: { en: 'Base64 Tool', fr: 'Outil Base64' },
    description: {
      en: 'Encode text or files into Base64 format or decode safely.',
      fr: 'Encodez ou décodez du texte et des données en Base64 en haute fidélité.',
    },
    ctaText: { en: 'Encode', fr: 'Encoder' },
  },
  'json-formatter': {
    id: 'json-formatter',
    category: 'json',
    supportsHandoff: true,
    slugs: { en: 'json-formatter-validator', fr: 'formateur-validateur-json' },
    title: { en: 'JSON Formatter', fr: 'Formateur JSON' },
    description: {
      en: 'Validate, beautify, and inspect structured JSON data cleanly.',
      fr: 'Validez, indentez et inspectez vos structures JSON proprement.',
    },
    ctaText: { en: 'Format', fr: 'Formater' },
  },
};

const CATEGORY_CHAINS: Record<FollowUpFormatCategory, string[]> = {
  pdf: [
    'pdf-compress',
    'pdf-protect',
    'pdf-merge',
    'pdf-page-numbers',
    'pdf-watermark',
    'pdf-split',
    'pdf-rotate',
    'pdf-to-word',
    'pdf-to-text',
    'pdf-to-image',
    'pdf-to-pdfa',
    'pdf-to-markdown',
    'pdf-to-epub',
    'pdf-to-html',
    'pdf-to-pptx',
    'pdf-to-excel',
  ],
  image: [
    'image-compress',
    'image-to-pdf',
    'image-resize',
    'image-crop',
    'watermark-image',
    'image-converter',
    'metadata-cleaner',
    'background-remover',
  ],
  csv: [
    'csv-to-excel',
    'csv-to-json',
    'diff-checker',
    'word-counter',
    'txt-to-pdf',
    'ai-text-scrubber',
    'metadata-cleaner',
  ],
  json: [
    'json-to-csv',
    'json-formatter',
    'csv-to-json',
    'diff-checker',
    'word-counter',
    'metadata-cleaner',
    'txt-to-pdf',
  ],
  docx: [
    'word-to-pdf',
    'word-to-markdown',
    'word-to-text',
    'word-to-epub',
    'word-to-html',
    'word-counter',
    'ai-text-scrubber',
    'metadata-cleaner',
  ],
  xlsx: [
    'excel-to-csv',
    'excel-to-pdf',
    'csv-to-json',
    'diff-checker',
    'word-counter',
    'txt-to-pdf',
    'metadata-cleaner',
  ],
  md: [
    'markdown-to-pdf',
    'markdown-to-docx',
    'diff-checker',
    'ai-text-scrubber',
    'word-counter',
    'txt-to-pdf',
    'metadata-cleaner',
  ],
  txt: [
    'txt-to-pdf',
    'txt-to-docx',
    'word-counter',
    'ai-text-scrubber',
    'diff-checker',
    'metadata-cleaner',
    'base64',
  ],
  odt: [
    'odt-to-pdf',
    'word-to-pdf',
    'txt-to-pdf',
    'word-counter',
    'diff-checker',
    'ai-text-scrubber',
    'metadata-cleaner',
  ],
  rtf: [
    'rtf-to-pdf',
    'word-to-pdf',
    'txt-to-pdf',
    'word-counter',
    'diff-checker',
    'ai-text-scrubber',
    'metadata-cleaner',
  ],
  epub: [
    'epub-to-pdf',
    'epub-to-word',
    'word-to-epub',
    'diff-checker',
    'ai-text-scrubber',
    'word-counter',
    'metadata-cleaner',
  ],
  html: [
    'html-to-pdf',
    'html-to-word',
    'html-to-markdown',
    'txt-to-pdf',
    'ai-text-scrubber',
    'diff-checker',
    'word-counter',
    'metadata-cleaner',
  ],
  pptx: [
    'pptx-to-pdf',
    'pptx-to-images',
    'txt-to-pdf',
    'word-counter',
    'diff-checker',
    'ai-text-scrubber',
    'metadata-cleaner',
  ],
  none: [],
};

/**
 * Returns prioritized follow-up actions for a given output format.
 * - Excludes the currently active tool.
 * - Resolves localized routes and text.
 * - Returns empty array for terminal utilities.
 */
export function getFollowUpActions(
  currentToolId: string,
  outputCategory: FollowUpFormatCategory,
  locale: string = 'en'
): FollowUpAction[] {
  if (outputCategory === 'none') return [];

  const lang = locale.toLowerCase().startsWith('fr') ? 'fr' : 'en';
  const candidateIds = CATEGORY_CHAINS[outputCategory] || [];

  return candidateIds
    .filter((id) => id !== currentToolId)
    .map((id) => {
      const def = ACTION_DEFINITIONS[id];
      if (!def) return null;
      return {
        id: def.id,
        category: def.category,
        supportsHandoff: def.supportsHandoff,
        route: `/${lang}/${def.slugs[lang]}`,
        title: def.title[lang],
        description: def.description[lang],
        ctaText: def.ctaText[lang],
      };
    })
    .filter((action): action is FollowUpAction => action !== null);
}
