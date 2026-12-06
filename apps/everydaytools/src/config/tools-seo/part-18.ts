import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart18: ToolSeoEntry[] = [
  {
    internalSlug: "csv-to-excel",
    slugs: { en: "convert-csv-to-excel", fr: "convertir-csv-en-excel" },
    title: { en: `CSV to Excel Converter - Free Online XLSX Tool | ${SITE_CONFIG.name}`, fr: `Convertir CSV en Excel - Outil XLSX Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "CSV to Excel Converter", fr: "Convertisseur CSV en Excel" },
    description: { en: "Convert CSV files to Excel (.xlsx) spreadsheets instantly. Preserves delimiters, handles quoting, and supports large datasets.", fr: "Convertissez des fichiers CSV en tableurs Excel (.xlsx) instantanément. Préserve les délimiteurs et gère les guillemets." },
    keywords: {
      en: ["csv to excel converter", "convert csv to xlsx online", "csv to spreadsheet free", "csv to xls online", "import csv excel"],
      fr: ["convertir csv en excel", "csv en xlsx en ligne gratuit", "csv vers tableur", "importer csv excel"],
    },
    relatedTools: ["excel-to-csv", "csv-viewer", "csv-to-json", "excel-to-pdf", "json-formatter"],
    howItWorks: {
      en: [
        { name: "Paste or upload your CSV", text: "Paste CSV text directly or upload a .csv file. The tool automatically detects the delimiter (comma, semicolon, tab)." },
        { name: "Convert to XLSX", text: "Click Convert. Each CSV row becomes a spreadsheet row, with proper column alignment and cell typing." },
        { name: "Download the Excel file", text: "Your .xlsx file downloads immediately, ready to open in Excel, Google Sheets, or LibreOffice." },
      ],
      fr: [
        { name: "Collez ou uploadez votre CSV", text: "Collez du texte CSV directement ou uploadez un fichier .csv. L'outil détecte automatiquement le délimiteur (virgule, point-virgule, tabulation)." },
        { name: "Convertissez en XLSX", text: "Cliquez sur Convertir. Chaque ligne CSV devient une ligne de feuille de calcul, avec un alignement des colonnes et un typage des cellules appropriés." },
        { name: "Téléchargez le fichier Excel", text: "Votre fichier .xlsx se télécharge immédiatement, prêt à ouvrir dans Excel, Google Sheets ou LibreOffice." },
      ],
    },
    about: {
      en: "CSV (Comma-Separated Values) is the most portable tabular format, but it lacks Excel features like multiple sheets, cell formatting, or formulas. Converting to XLSX makes your data easier to analyse, sort, and share, especially with colleagues who rely on Excel.",
      fr: "Le CSV (Comma-Separated Values) est le format tabulaire le plus portable, mais il manque des fonctionnalités Excel comme les feuilles multiples, la mise en forme des cellules ou les formules. La conversion en XLSX facilite l'analyse, le tri et le partage des données.",
    },
    faqs: {
      en: [
        { q: "What delimiters are supported?", a: "The converter auto-detects commas, semicolons, and tab characters as delimiters. If your file uses a different separator, paste the CSV and the column alignment will show whether detection was correct." },
        { q: "Are there limits on file size or row count?", a: "CSV text up to a few tens of MB is supported. Excel has a hard limit of 1,048,576 rows per sheet; if your CSV exceeds this, only the first million rows will be included." },
        { q: "Is CSV to Excel Converter free?", a: `Yes. ${SITE_CONFIG.shortName} CSV to Excel Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Quels délimiteurs sont pris en charge ?", a: "Le convertisseur détecte automatiquement les virgules, points-virgules et tabulations. Si votre fichier utilise un autre séparateur, collez le CSV et l'alignement des colonnes indiquera si la détection est correcte." },
        { q: "Y a-t-il des limites de taille ou de nombre de lignes ?", a: "Les textes CSV jusqu'à quelques dizaines de Mo sont pris en charge. Excel a une limite de 1 048 576 lignes par feuille." },
        { q: "Le convertisseur CSV en Excel est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} CSV en Excel est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "csv-to-json",
    slugs: { en: "convert-csv-to-json", fr: "convertir-csv-en-json" },
    title: { en: `CSV to JSON Converter - Free Online Tool | ${SITE_CONFIG.name}`, fr: `Convertir CSV en JSON - Outil Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "CSV to JSON Converter", fr: "Convertisseur CSV en JSON" },
    description: { en: "Convert CSV to JSON or JSON to CSV instantly. Paste text or upload a file and get a clean, structured result immediately.", fr: "Convertissez du CSV en JSON ou du JSON en CSV instantanément. Collez du texte ou chargez un fichier." },
    keywords: {
      en: ["csv to json converter", "convert csv to json online", "json to csv free", "csv json transform", "parse csv online"],
      fr: ["convertir csv en json", "csv en json en ligne gratuit", "json en csv", "transformer csv json"],
    },
    relatedTools: ["csv-to-excel", "csv-viewer", "json-formatter", "excel-to-csv", "base64"],
    howItWorks: {
      en: [
        { name: "Paste or upload your data", text: "Switch between CSV→JSON and JSON→CSV modes. Paste text directly or upload a file." },
        { name: "Instant conversion", text: "The converter runs as you type. CSV is parsed using the first row as header keys; JSON arrays are unrolled to rows." },
        { name: "Copy or download the result", text: "Copy the output to your clipboard or download it as a file." },
      ],
      fr: [
        { name: "Collez ou chargez vos données", text: "Basculez entre les modes CSV→JSON et JSON→CSV. Collez du texte directement ou chargez un fichier." },
        { name: "Conversion instantanée", text: "Le convertisseur s'exécute au fur et à mesure de la saisie. Le CSV est analysé en utilisant la première ligne comme clés d'en-tête." },
        { name: "Copiez ou téléchargez le résultat", text: "Copiez la sortie dans votre presse-papier ou téléchargez-la sous forme de fichier." },
      ],
    },
    about: {
      en: "CSV and JSON are the two most common formats for structured tabular data. CSV is preferred in spreadsheets and databases; JSON is preferred in APIs and JavaScript applications. This tool converts in both directions, making it easy to move data between these worlds.",
      fr: "CSV et JSON sont les deux formats les plus courants pour les données tabulaires structurées. Le CSV est préféré dans les tableurs et bases de données ; le JSON est préféré dans les API et applications JavaScript. Cet outil convertit dans les deux sens.",
    },
    faqs: {
      en: [
        { q: "How does CSV to JSON conversion work?", a: "The first row of the CSV is treated as the key names for each JSON object. Each subsequent row becomes an object in the output array. Empty cells become empty strings or null values." },
        { q: "What about nested JSON?", a: "The converter handles flat arrays of objects. Deeply nested JSON structures will be flattened to a single level when converting to CSV." },
        { q: "Is the CSV to JSON Converter free?", a: `Yes. ${SITE_CONFIG.shortName} CSV to JSON Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Comment fonctionne la conversion CSV en JSON ?", a: "La première ligne du CSV est utilisée comme noms de clés pour chaque objet JSON. Chaque ligne suivante devient un objet dans le tableau de sortie." },
        { q: "Qu'en est-il du JSON imbriqué ?", a: "Le convertisseur gère les tableaux plats d'objets. Les structures JSON profondément imbriquées sont aplaties lors de la conversion en CSV." },
        { q: "Le convertisseur CSV en JSON est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} CSV en JSON est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "json-to-csv",
    slugs: { en: "convert-json-to-csv", fr: "convertir-json-en-csv" },
    title: { en: `JSON to CSV Converter - Free Online Tool | ${SITE_CONFIG.name}`, fr: `Convertir JSON en CSV - Outil Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "JSON to CSV Converter", fr: "Convertisseur JSON en CSV" },
    description: { en: "Convert JSON arrays and objects into clean CSV spreadsheets instantly. Paste JSON or upload a file and export formatted CSV.", fr: "Convertissez des tableaux et objets JSON en feuilles de calcul CSV instantanément. Collez du JSON ou téléversez un fichier." },
    keywords: {
      en: ["json to csv converter", "convert json to csv online", "json to csv free", "json csv transform", "export json as csv"],
      fr: ["convertir json en csv", "json en csv en ligne gratuit", "transformer json en csv", "exporter json en csv"],
    },
    relatedTools: ["csv-to-json", "csv-to-excel", "csv-editor", "json-formatter", "base64"],
    howItWorks: {
      en: [
        { name: "Paste or upload JSON", text: "Upload your .json file or paste raw JSON directly into the interactive editor." },
        { name: "Automatic table unrolling", text: "JSON objects and arrays are flattened into tabular columns and rows in real time." },
        { name: "Download CSV spreadsheet", text: "Download your standard UTF-8 CSV file or copy the raw table to clipboard." },
      ],
      fr: [
        { name: "Collez ou téléversez votre JSON", text: "Chargez un fichier .json ou collez directement votre code JSON dans l'éditeur interactif." },
        { name: "Dépliage tabulaire automatique", text: "Les objets et tableaux JSON sont convertis en colonnes et lignes tabulaires en temps réel." },
        { name: "Téléchargez le tableur CSV", text: "Téléchargez votre fichier CSV au format UTF-8 ou copiez le contenu dans le presse-papier." },
      ],
    },
    about: {
      en: `JSON to CSV conversion transforms hierarchical or array-based data into flat tabular spreadsheets suitable for Excel, Google Sheets, databases, and reporting tools. ${SITE_CONFIG.shortName} performs the entire transformation securely inside your browser.`,
      fr: `La conversion de JSON en CSV transforme des données hiérarchiques ou des tableaux d'objets en feuilles de calcul plates exploitables dans Excel, Google Sheets ou des bases de données. ${SITE_CONFIG.shortName} traite tout en local dans votre navigateur.`,
    },
    faqs: {
      en: [
        { q: "What JSON structure produces the best CSV output?", a: "An array of objects with uniform keys produces clean columns and rows. For example: [{\"name\":\"John\", \"age\":30}, {\"name\":\"Jane\", \"age\":25}]." },
        { q: "How are nested objects or arrays handled in CSV?", a: "Nested objects are flattened using dot notation or serialized into string representations so no data is lost." },
        { q: "Can I customize the CSV delimiter?", a: "Yes, you can choose commas, semicolons, tabs, or custom delimiters before downloading your file." },
        { q: "Is JSON to CSV conversion free and secure?", a: "Yes, it is 100% free with unlimited conversions. Your data is parsed client-side and never uploaded to any server." },
      ],
      fr: [
        { q: "Quelle structure JSON donne le meilleur résultat CSV ?", a: "Un tableau d'objets avec des clés uniformes génère des colonnes claires. Exemple : [{\"nom\":\"Jean\", \"age\":30}, {\"nom\":\"Jeanne\", \"age\":25}]." },
        { q: "Comment les objets ou tableaux imbriqués sont-ils traités ?", a: "Les objets imbriqués sont aplatis avec la notation pointée ou sérialisés en chaînes pour préserver l'intégrité des données." },
        { q: "Puis-je personnaliser le délimiteur CSV ?", a: "Oui, vous pouvez choisir la virgule, le point-virgule, la tabulation ou un séparateur personnalisé." },
        { q: "La conversion JSON en CSV est-elle gratuite et sécurisée ?", a: "Oui, totalement gratuite et sans limite. Vos données sont analysées en local dans le navigateur sans transit serveur." },
      ],
    },
  },
  {
    internalSlug: "csv-viewer",
    slugs: { en: "csv-file-viewer", fr: "visualiseur-fichier-csv" },
    title: { en: `CSV Viewer - View & Sort CSV Files Online | ${SITE_CONFIG.name}`, fr: `Visualiseur CSV - Afficher et Trier des Fichiers CSV En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "CSV File Viewer", fr: "Visualiseur de Fichier CSV" },
    description: { en: "View and sort CSV files as a formatted table. Upload a file or paste CSV text, no account, no server upload required.", fr: "Affichez et triez des fichiers CSV sous forme de tableau formaté. Chargez un fichier ou collez du texte CSV." },
    keywords: {
      en: ["csv viewer online", "view csv file online", "csv table viewer free", "open csv online", "csv file reader"],
      fr: ["visualiseur csv en ligne", "afficher fichier csv", "lecteur csv gratuit", "ouvrir csv en ligne"],
    },
    relatedTools: ["csv-to-excel", "csv-to-json", "excel-to-csv", "excel-to-pdf", "json-formatter"],
    howItWorks: {
      en: [
        { name: "Upload or paste your CSV", text: "Drop a .csv file into the upload area, or paste CSV text directly into the editor. The first row is treated as column headers." },
        { name: "Explore the table", text: "The CSV renders as a clean, scrollable table. Click any column header to sort ascending or descending." },
        { name: "Export if needed", text: "Download the current view as CSV or convert to Excel using the linked tools." },
      ],
      fr: [
        { name: "Chargez ou collez votre CSV", text: "Déposez un fichier .csv ou collez du texte CSV directement. La première ligne est traitée comme en-têtes de colonnes." },
        { name: "Explorez le tableau", text: "Le CSV s'affiche sous forme de tableau propre et défilable. Cliquez sur n'importe quel en-tête de colonne pour trier." },
        { name: "Exportez si nécessaire", text: "Téléchargez la vue actuelle en CSV ou convertissez-la en Excel avec les outils liés." },
      ],
    },
    about: {
      en: "CSV files are plain text and can't be directly previewed in most browsers. This viewer renders any CSV as a formatted table, making it easy to spot data issues, check column counts, and scan row values, without opening Excel or a text editor.",
      fr: "Les fichiers CSV sont du texte brut et ne peuvent pas être directement prévisualisés dans la plupart des navigateurs. Ce visualiseur affiche n'importe quel CSV sous forme de tableau formaté, facilitant la détection de problèmes de données et la vérification des colonnes.",
    },
    faqs: {
      en: [
        { q: "What delimiters does the CSV Viewer support?", a: "Comma, semicolon, and tab are auto-detected. If the table columns look misaligned, try switching the delimiter manually." },
        { q: "Can I edit the data in the viewer?", a: "The viewer is read-only. To edit cells and save changes, export to Excel first using the CSV to Excel tool, make your edits there, and re-export as CSV if needed." },
        { q: "Is the CSV Viewer free?", a: `Yes. ${SITE_CONFIG.shortName} CSV Viewer is completely free with no account required.` },
      ],
      fr: [
        { q: "Quels délimiteurs le visualiseur CSV prend-il en charge ?", a: "Virgule, point-virgule et tabulation sont détectés automatiquement. Si les colonnes semblent mal alignées, essayez de changer le délimiteur manuellement." },
        { q: "Puis-je modifier les données dans le visualiseur ?", a: "Le visualiseur est en lecture seule. Pour modifier des cellules, exportez d'abord en Excel, faites vos modifications, puis réexportez en CSV si nécessaire." },
        { q: "Le visualiseur CSV est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} CSV Viewer est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "excel-to-csv",
    slugs: { en: "convert-excel-to-csv", fr: "convertir-excel-en-csv" },
    title: { en: `Excel to CSV Converter - Free Online XLSX to CSV | ${SITE_CONFIG.name}`, fr: `Convertir Excel en CSV - XLSX vers CSV Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Excel to CSV Converter", fr: "Convertisseur Excel en CSV" },
    description: { en: "Convert Excel spreadsheets (.xlsx.xls) to CSV format instantly. Handles multi-sheet workbooks, choose which sheet to export.", fr: "Convertissez des tableurs Excel (.xlsx.xls) en format CSV instantanément. Supporte les classeurs multi-feuilles." },
    keywords: {
      en: ["excel to csv converter", "convert xlsx to csv online", "xls to csv free", "excel spreadsheet to csv", "export excel as csv"],
      fr: ["convertir excel en csv", "xlsx en csv en ligne gratuit", "xls vers csv", "exporter excel en csv"],
    },
    relatedTools: ["csv-to-excel", "excel-to-pdf", "csv-viewer", "csv-to-json", "json-formatter"],
    howItWorks: {
      en: [
        { name: "Upload your Excel file", text: "Drag a .xlsx or .xls file into the upload area. Multi-sheet workbooks are detected automatically." },
        { name: "Select the sheet", text: "If your workbook has multiple sheets, choose which one to export. Each sheet exports separately." },
        { name: "Download the CSV", text: "Click Convert. A .csv file with proper quoting for values containing commas or newlines downloads immediately." },
      ],
      fr: [
        { name: "Chargez votre fichier Excel", text: "Déposez un fichier .xlsx ou .xls. Les classeurs multi-feuilles sont détectés automatiquement." },
        { name: "Sélectionnez la feuille", text: "Si votre classeur a plusieurs feuilles, choisissez celle à exporter. Chaque feuille s'exporte séparément." },
        { name: "Téléchargez le CSV", text: "Cliquez sur Convertir. Un fichier .csv avec des guillemets appropriés se télécharge immédiatement." },
      ],
    },
    about: {
      en: "CSV is the universal interchange format for tabular data, readable by every database, programming language, and analytics tool. Exporting an Excel file to CSV strips formulas, formatting, and multiple sheets, leaving clean, portable data that imports anywhere.",
      fr: "Le CSV est le format d'échange universel pour les données tabulaires, lisible par chaque base de données, langage de programmation et outil d'analyse. L'exportation d'un fichier Excel en CSV supprime les formules, la mise en forme et les feuilles multiples, laissant des données propres et portables.",
    },
    faqs: {
      en: [
        { q: "Are Excel formulas included in the CSV?", a: "No. CSV stores only plain values, the computed result of each formula, not the formula itself. If you need to preserve formulas, keep the original .xlsx file." },
        { q: "What encoding does the CSV use?", a: "Output is UTF-8, which handles special characters, accents, and non-Latin scripts correctly." },
        { q: "Is Excel to CSV Converter free?", a: `Yes. ${SITE_CONFIG.shortName} Excel to CSV Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Les formules Excel sont-elles incluses dans le CSV ?", a: "Non. Le CSV ne stocke que des valeurs brutes, le résultat calculé de chaque formule, pas la formule elle-même. Si vous avez besoin de conserver les formules, gardez le fichier .xlsx original." },
        { q: "Quel encodage utilise le CSV ?", a: "La sortie est en UTF-8, ce qui gère correctement les caractères spéciaux, les accents et les scripts non latins." },
        { q: "Le convertisseur Excel en CSV est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Excel en CSV est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "excel-to-pdf",
    slugs: { en: "convert-excel-to-pdf", fr: "convertir-excel-en-pdf" },
    title: { en: `Excel to PDF Converter - Free Online XLSX to PDF | ${SITE_CONFIG.name}`, fr: `Convertir Excel en PDF - XLSX vers PDF Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Excel to PDF Converter", fr: "Convertisseur Excel en PDF" },
    description: { en: "Convert Excel spreadsheets to PDF format. Renders tables and data into a printable, shareable PDF document.", fr: "Convertissez des tableurs Excel en PDF. Transforme tableaux et données en un document PDF imprimable et partageable." },
    keywords: {
      en: ["excel to pdf converter", "convert xlsx to pdf online", "xls to pdf free", "excel spreadsheet to pdf", "print excel as pdf"],
      fr: ["convertir excel en pdf", "xlsx en pdf en ligne gratuit", "xls vers pdf", "imprimer excel en pdf"],
    },
    relatedTools: ["excel-to-csv", "pdf-compress", "pdf-merge", "csv-to-excel", "pdf-to-excel"],
    howItWorks: {
      en: [
        { name: "Upload your Excel file", text: "Drop a .xlsx or .xls file. The spreadsheet is parsed and rendered for PDF output." },
        { name: "Render as PDF", text: "Each sheet is rendered as a paginated PDF table, with column headers and row data preserved." },
        { name: "Download the PDF", text: "Click Convert. Your PDF downloads immediately, ready to share, print, or archive." },
      ],
      fr: [
        { name: "Chargez votre fichier Excel", text: "Déposez un fichier .xlsx ou .xls. Le tableur est analysé et rendu pour la sortie PDF." },
        { name: "Rendu en PDF", text: "Chaque feuille est rendue sous forme de tableau PDF paginé, avec les en-têtes de colonnes et les données de lignes préservés." },
        { name: "Téléchargez le PDF", text: "Cliquez sur Convertir. Votre PDF se télécharge immédiatement, prêt à partager, imprimer ou archiver." },
      ],
    },
    about: {
      en: "Excel files require Excel or compatible software to open. A PDF is universally readable on any device without additional software. Converting your spreadsheet to PDF is useful for sharing reports, invoices, or data summaries with recipients who don't need to edit the data.",
      fr: "Les fichiers Excel nécessitent Excel ou un logiciel compatible pour être ouverts. Un PDF est universellement lisible sur n'importe quel appareil sans logiciel supplémentaire. Convertir votre tableur en PDF est utile pour partager des rapports, factures ou résumés de données.",
    },
    faqs: {
      en: [
        { q: "Will the PDF look exactly like the Excel sheet?", a: "The converter renders table data faithfully, but advanced formatting (conditional formatting, charts, custom fonts) may not transfer perfectly. For pixel-perfect output, use Excel's own export to PDF feature." },
        { q: "Can I convert multiple sheets at once?", a: "Currently each conversion outputs one PDF per workbook, with each sheet on separate pages. Charts and pivot tables are not rendered." },
        { q: "Is Excel to PDF Converter free?", a: `Yes. ${SITE_CONFIG.shortName} Excel to PDF Converter is completely free with no account required.` },
      ],
      fr: [
        { q: "Le PDF ressemblera-t-il exactement à la feuille Excel ?", a: "Le convertisseur reproduit fidèlement les données tabulaires, mais la mise en forme avancée (mise en forme conditionnelle, graphiques, polices personnalisées) peut ne pas être parfaitement transférée." },
        { q: "Puis-je convertir plusieurs feuilles à la fois ?", a: "Actuellement, chaque conversion produit un PDF par classeur, avec chaque feuille sur des pages séparées. Les graphiques et tableaux croisés dynamiques ne sont pas rendus." },
        { q: "Le convertisseur Excel en PDF est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Excel en PDF est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "favicon-generator",
    slugs: { en: "favicon-generator", fr: "generateur-favicon" },
    title: { en: `Favicon Generator - Create ICO & PNG Favicons | ${SITE_CONFIG.name}`, fr: `Générateur de Favicon - Créer des Favicons ICO & PNG | ${SITE_CONFIG.name}` },
    h1: { en: "Favicon Generator", fr: "Générateur de Favicon" },
    description: { en: "Generate favicons in all standard sizes (16×16 to 512×512) from any PNG, JPG, or SVG image. Download as a ZIP with all formats included.", fr: "Générez des favicons dans toutes les tailles standard (16×16 à 512×512) à partir d'une image PNG, JPG ou SVG. Téléchargez en ZIP." },
    keywords: {
      en: ["favicon generator", "create favicon online", "favicon ico generator", "favicon from image", "website favicon maker", "apple touch icon generator"],
      fr: ["générateur favicon", "créer favicon en ligne", "favicon ico", "favicon depuis image", "favicon site web"],
    },
    relatedTools: ["image-converter", "image-resize", "image-crop", "png-to-webp", "svg-to-png"],
    howItWorks: {
      en: [
        { name: "Upload your image", text: "Drop a PNG, JPG, or SVG. Square images produce the best results, the tool crops to a square automatically if needed." },
        { name: "Choose sizes", text: "All standard favicon sizes are selected by default: 16×16, 32×32, 64×64, 128×128, Apple Touch Icon (180×180), and Android (192×192)." },
        { name: "Download as ZIP", text: "Click Generate. A ZIP archive containing all selected sizes as individual PNG/ICO files downloads to your device." },
      ],
      fr: [
        { name: "Chargez votre image", text: "Déposez un PNG, JPG ou SVG. Les images carrées donnent les meilleurs résultats, l'outil recadre automatiquement en carré si nécessaire." },
        { name: "Choisissez les tailles", text: "Toutes les tailles de favicon standard sont sélectionnées par défaut : 16×16, 32×32, 64×64, 128×128, Apple Touch Icon (180×180) et Android (192×192)." },
        { name: "Téléchargez en ZIP", text: "Cliquez sur Générer. Une archive ZIP contenant toutes les tailles sélectionnées se télécharge sur votre appareil." },
      ],
    },
    about: {
      en: "A favicon is the small icon shown in browser tabs, bookmarks, and the address bar. Modern browsers and mobile devices require multiple sizes, 16×16 for tabs, 32×32 for desktop shortcuts, 180×180 for Apple devices, and 192×192 for Android. Starting from a high-resolution square image gives the best results across all sizes.",
      fr: "Un favicon est la petite icône affichée dans les onglets du navigateur, les favoris et la barre d'adresse. Les navigateurs modernes et les appareils mobiles nécessitent plusieurs tailles, 16×16 pour les onglets, 32×32 pour les raccourcis bureau, 180×180 pour les appareils Apple et 192×192 pour Android.",
    },
    faqs: {
      en: [
        { q: "What image size should I start with?", a: "Use at least a 512×512 pixel square image for the best downscaling quality. Simple, high-contrast designs work best at small sizes, thin details and text become illegible at 16×16 pixels." },
        { q: "How do I install a favicon on my website?", a: "Place the favicon files at the root of your web server and add <link rel=\"icon\" href=\"/favicon.ico\"> to the <head> of your HTML. For Apple devices, add <link rel=\"apple-touch-icon\" href=\"/apple-touch-icon.png\">." },
        { q: "Is Favicon Generator free?", a: `Yes. ${SITE_CONFIG.shortName} Favicon Generator is completely free with no account required.` },
      ],
      fr: [
        { q: "Quelle taille d'image dois-je utiliser ?", a: "Utilisez au moins une image carrée de 512×512 pixels pour la meilleure qualité de réduction. Les designs simples et à fort contraste fonctionnent mieux aux petites tailles, les détails fins et le texte deviennent illisibles à 16×16 pixels." },
        { q: "Comment installer un favicon sur mon site web ?", a: "Placez les fichiers favicon à la racine de votre serveur web et ajoutez <link rel=\"icon\" href=\"/favicon.ico\"> dans le <head> de votre HTML. Pour les appareils Apple, ajoutez <link rel=\"apple-touch-icon\" href=\"/apple-touch-icon.png\">." },
        { q: "Le générateur de favicon est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Favicon Generator est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
  {
    internalSlug: "flip-rotate-image",
    slugs: { en: "flip-and-rotate-image", fr: "retourner-pivoter-image" },
    title: { en: `Flip & Rotate Image - Free Online Tool | ${SITE_CONFIG.name}`, fr: `Retourner et Pivoter une Image - Outil Gratuit En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Flip & Rotate Image", fr: "Retourner et Pivoter une Image" },
    description: { en: "Flip images horizontally or vertically, or rotate by any angle. Supports PNG, JPEG, and WebP. Instant download.", fr: "Retournez des images horizontalement ou verticalement, ou faites pivoter selon n'importe quel angle. PNG, JPEG, WebP." },
    keywords: {
      en: ["flip image online", "rotate image free", "mirror image horizontally", "rotate image 90 degrees", "flip photo vertically online"],
      fr: ["retourner image en ligne", "pivoter image gratuit", "miroir horizontal image", "rotation image 90 degrés"],
    },
    relatedTools: ["image-crop", "image-resize", "watermark-image", "image-compress", "background-remover"],
    howItWorks: {
      en: [
        { name: "Upload your image", text: "Drop or select a PNG, JPEG, or WebP file. A preview appears immediately." },
        { name: "Apply transformations", text: "Click Flip Horizontal, Flip Vertical, or set a custom rotation angle. Transformations stack and preview live." },
        { name: "Download the result", text: "Click Download. The transformed image saves in the same format as the original." },
      ],
      fr: [
        { name: "Chargez votre image", text: "Déposez ou sélectionnez un fichier PNG, JPEG ou WebP. Un aperçu apparaît immédiatement." },
        { name: "Appliquez les transformations", text: "Cliquez sur Retourner horizontal, Retourner vertical ou définissez un angle de rotation personnalisé. Les transformations s'accumulent et l'aperçu est en direct." },
        { name: "Téléchargez le résultat", text: "Cliquez sur Télécharger. L'image transformée est enregistrée dans le même format que l'original." },
      ],
    },
    about: {
      en: "Flip and rotation are the most basic image orientation corrections. Flipping horizontally mirrors the image left-to-right, useful for fixing selfies or creating reflection effects. Vertical flip mirrors top-to-bottom. Custom rotation lets you straighten a tilted horizon or create artistic compositions.",
      fr: "Le retournement et la rotation sont les corrections d'orientation d'image les plus basiques. Le retournement horizontal crée un miroir gauche-droite, utile pour corriger des selfies ou créer des effets de réflexion. La rotation personnalisée permet de redresser un horizon incliné.",
    },
    faqs: {
      en: [
        { q: "Does rotating by a non-90° angle crop the image?", a: "Yes. When rotating by an arbitrary angle (e.g. 15°), the corners of the original image go outside the canvas. The tool adds a transparent or white border to accommodate the full rotated image." },
        { q: "Is the original image quality preserved?", a: "Flip operations are lossless. Rotation by arbitrary angles involves resampling which may introduce very minor softness at a pixel level." },
        { q: "Is Flip & Rotate free?", a: `Yes. ${SITE_CONFIG.shortName} Flip & Rotate Image is completely free with no account required.` },
      ],
      fr: [
        { q: "Une rotation non-90° recadre-t-elle l'image ?", a: "Oui. Lors d'une rotation par un angle arbitraire, les coins de l'image originale sortent du canevas. L'outil ajoute une bordure transparente ou blanche pour accueillir l'image pivotée complète." },
        { q: "La qualité de l'image originale est-elle préservée ?", a: "Les opérations de retournement sont sans perte. La rotation par des angles arbitraires implique un rééchantillonnage qui peut introduire une légère douceur au niveau des pixels." },
        { q: "Retourner & Pivoter est-il gratuit ?", a: `Oui. ${SITE_CONFIG.shortName} Flip & Rotate Image est entièrement gratuit, sans compte requis.` },
      ],
    },
  },
];
