import type { ToolSeoEntry } from "./types";
import { SITE_CONFIG } from "../site.config";

export const seoToolsPart04: ToolSeoEntry[] = [
  {
    internalSlug: "image-converter",
    slugs: { en: "convert-image-format", fr: "convertir-format-image" },
    title: { en: `Image Format Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertisseur de Format Image - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "Image Format Converter", fr: "Convertisseur de Format Image" },
    description: { en: "Convert images between PNG, JPEG, WEBP, AVIF, BMP, GIF, and more in your browser. Free, no upload, batch up to 20 files.", fr: "Convertissez des images entre PNG, JPEG, WEBP, AVIF, BMP, GIF et plus dans votre navigateur. Gratuit, sans envoi, lot de 20 fichiers." },
    keywords: { en: ["image converter online free", "convert image format", "png to jpg converter", "webp to jpg free", "image format changer", "batch image converter"], fr: ["convertisseur image gratuit", "convertir format image", "png en jpg", "webp en jpg gratuit", "changer format image en ligne", "convertisseur image lot"] },
    relatedTools: ["image-compress", "image-resize", "heic-to-jpg", "background-remover", "image-crop"],
    howItWorks: {
      en: [
        { name: "Upload your images", text: "Click the upload area or drag up to 20 image files. PNG, JPEG, WEBP, AVIF, BMP, GIF, TIFF, and ICO are supported." },
        { name: "Select the output format", text: "Choose the target format from the dropdown: JPEG, PNG, WEBP, AVIF, BMP, or GIF." },
        { name: "Download converted images", text: "Click Convert. Your converted images download individually or as a ZIP archive." },
      ],
      fr: [
        { name: "Téléversez vos images", text: "Cliquez sur la zone de dépôt ou faites glisser jusqu'à 20 fichiers images. PNG, JPEG, WEBP, AVIF, BMP, GIF, TIFF et ICO sont supportés." },
        { name: "Sélectionnez le format de sortie", text: "Choisissez le format cible dans le menu déroulant: JPEG, PNG, WEBP, AVIF, BMP ou GIF." },
        { name: "Téléchargez les images converties", text: "Cliquez sur Convertir. Vos images converties se téléchargent individuellement ou en archive ZIP." },
      ],
    },
    about: {
      en: "Convert images between any common format (JPEG, PNG, WebP, AVIF, BMP, GIF, TIFF, ICO, SVG) right in your browser. No account needed, zero permanent storage, and batch conversions of up to 20 files at once are supported.\n\nDifferent formats suit different purposes: WebP and AVIF offer the smallest file sizes for web use, PNG preserves transparency, JPEG is universal for photos. Choose your output format, adjust quality if needed, and download all converted files in a single ZIP.",
      fr: "Convertissez des images entre n'importe quel format courant (JPEG, PNG, WebP, AVIF, BMP, GIF, TIFF, ICO, SVG) directement dans votre navigateur. Aucun compte requis, zéro stockage permanent, et les conversions par lot de jusqu'à 20 fichiers sont prises en charge.\n\nDifférents formats conviennent à différents usages : WebP et AVIF offrent les tailles de fichiers les plus petites pour le web, PNG préserve la transparence, JPEG est universel pour les photos. Choisissez votre format de sortie, ajustez la qualité si nécessaire, et téléchargez tous les fichiers convertis dans un ZIP."
    },
    faqs: {
      en: [
    { q: "Which image formats are supported?", a: "Input formats: PNG, JPEG/JPG, WEBP, AVIF, BMP, GIF, TIFF, ICO, and SVG. Output formats: JPEG, PNG, WEBP, AVIF, BMP, and GIF. AVIF output requires a browser that supports OffscreenCanvas with AVIF encoding." },
    { q: "Will converting JPEG to PNG increase the file size?", a: "Yes. JPEG uses lossy compression while PNG is lossless. Converting JPEG to PNG typically produces a larger file because PNG stores data without discarding any information. Convert PNG to JPEG to reduce file size, not the reverse." },
    { q: "Does converting JPEG to WEBP reduce quality?", a: "Converting to WEBP with high quality settings preserves most visual quality while significantly reducing file size (typically 25–35% smaller than JPEG at equivalent quality). WEBP supports both lossy and lossless modes." },
    { q: "Can I convert multiple images at once?", a: "Yes. The batch converter supports up to 20 images in a single operation. All converted files are available for individual download or packaged in a ZIP archive." },
    { q: "Is the Image Converter free?", a: `Yes. ${SITE_CONFIG.name} Image Converter is completely free, with no account required, no watermarks, and no usage limits.` },
      ],
      fr: [
        { q: "Comment convertir un format d'image gratuitement en ligne ?", a: `Téléversez vos images dans le convertisseur d'images d'${SITE_CONFIG.name}, sélectionnez le format de sortie et cliquez sur Convertir. La conversion se fait dans votre navigateur, sans compte, jusqu'à 20 images à la fois.` },
    { q: "Quels formats d'image sont supportés ?", a: "Formats d'entrée : PNG, JPEG/JPG, WEBP, AVIF, BMP, GIF, TIFF, ICO et SVG. Formats de sortie : JPEG, PNG, WEBP, AVIF, BMP et GIF." },
    { q: "La conversion JPEG en PNG augmentera-t-elle la taille du fichier ?", a: "Oui. JPEG utilise une compression avec perte tandis que PNG est sans perte. La conversion JPEG en PNG produit généralement un fichier plus volumineux." },
    { q: "La conversion JPEG en WEBP réduit-elle la qualité ?", a: "Avec des paramètres de haute qualité, la conversion en WEBP préserve la plupart de la qualité visuelle tout en réduisant significativement la taille du fichier (généralement 25–35 % plus petit que JPEG à qualité équivalente)." },
    { q: "Puis-je convertir plusieurs images à la fois ?", a: "Oui. Le convertisseur par lot supporte jusqu'à 20 images en une seule opération." },
    { q: "Le convertisseur d'images est-il gratuit ?", a: `Oui. Le convertisseur d'images d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis, sans filigrane et sans limites d'utilisation.` },
      ],
    },
  },
  {
    internalSlug: "heic-to-jpg",
    slugs: { en: "convert-heic-to-jpg", fr: "convertir-heic-en-jpg" },
    title: { en: `HEIC to JPG Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir HEIC en JPG - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "HEIC to JPG Converter", fr: "Convertisseur HEIC en JPG" },
    description: { en: "Convert iPhone HEIC photos to JPEG or PNG in your browser. Free, no upload, no account. Open iPhone photos on Windows and Android.", fr: "Convertissez des photos HEIC iPhone en JPEG ou PNG dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["heic to jpg converter", "convert heic to jpg online free", "heic to jpeg", "iphone heic converter", "open heic on windows", "heic to png free"], fr: ["convertir heic en jpg", "heic en jpeg gratuit", "convertisseur heic en ligne", "ouvrir heic sur windows", "photo iphone heic converter", "heic png gratuit"] },
    relatedTools: ["image-converter", "image-compress", "background-remover", "heic-to-png", "heic-to-webp"],
    howItWorks: {
      en: [
        { name: "Upload your HEIC files", text: "Click the upload area or drag your iPhone HEIC photos. Multiple files are supported." },
        { name: "Select output format", text: "Choose JPEG or PNG as the output format." },
        { name: "Download the converted photos", text: "Click Convert. Your JPEG or PNG photos download, ready to share on any platform." },
      ],
      fr: [
        { name: "Téléversez vos fichiers HEIC", text: "Cliquez sur la zone de dépôt ou faites glisser vos photos HEIC iPhone. Plusieurs fichiers sont supportés." },
        { name: "Sélectionnez le format de sortie", text: "Choisissez JPEG ou PNG comme format de sortie." },
        { name: "Téléchargez les photos converties", text: "Cliquez sur Convertir. Vos photos JPEG ou PNG se téléchargent, prêtes à être partagées sur n'importe quelle plateforme." },
      ],
    },
    about: {
      en: "Instantly convert iPhone HEIC photos to standard JPEG or PNG files that open anywhere, on Windows, Android, or any app that doesn't support Apple's HEIC format. The entire conversion runs in your browser, so your photos never leave your device.\n\nHEIC is the format iPhones use by default to save space while maintaining quality. It's not natively supported on Windows or most non-Apple apps, which is why this converter exists. Drag in one photo or a whole batch, choose your output format, and download immediately. Free, no account required.",
      fr: "Convertissez instantanément vos photos HEIC iPhone en fichiers JPEG ou PNG standard qui s'ouvrent partout, sur Windows, Android ou n'importe quelle application ne prenant pas en charge le format HEIC d'Apple. La conversion s'effectue entièrement dans votre navigateur, vos photos ne quittent jamais votre appareil.\n\nHEIC est le format utilisé par défaut par les iPhone pour économiser de l'espace tout en préservant la qualité. Il n'est pas pris en charge nativement par Windows ni par la plupart des applications non-Apple. Glissez une photo ou un lot entier, choisissez votre format de sortie et téléchargez immédiatement. Gratuit, sans compte."
    },
    faqs: {
      en: [
        { q: "Why can't I open HEIC files on Windows?", a: `HEIC requires the HEVC/H.265 codec to decode, which Windows does not include by default. You can install the HEIC Image Extensions from the Microsoft Store ($0.99), or use a free converter like ${SITE_CONFIG.name} to convert HEIC photos to JPEG before using them on Windows.` },
        { q: "Will HEIC to JPG conversion reduce photo quality?", a: "JPEG is a lossy format, so some quality loss is inherent. However, at high quality settings (the tool default), the difference is barely perceptible to the human eye. Converting to PNG instead produces a lossless output but with a larger file size." },
        { q: "Can I convert multiple HEIC files at once?", a: "Yes. The converter supports batch conversion of multiple HEIC files in a single upload." },
        { q: "What if my HEIC file contains multiple frames (Live Photo)?", a: "The converter extracts the still image from Live Photo .heic files. The motion video component of Live Photos is not extracted." },
        { q: "Is HEIC to JPG Converter free?", a: `Yes. ${SITE_CONFIG.name} HEIC to JPG Converter is completely free, with no account required and no watermarks on the output.` },
      ],
      fr: [
        { q: "Comment convertir HEIC en JPG gratuitement ?", a: `Téléversez vos fichiers HEIC dans le convertisseur HEIC en JPG d'${SITE_CONFIG.name}, sélectionnez JPEG comme format de sortie et cliquez sur Convertir. La conversion se fait entièrement dans votre navigateur.` },
        { q: "Pourquoi ne puis-je pas ouvrir les fichiers HEIC sur Windows ?", a: `HEIC nécessite le codec HEVC/H.265 pour le décodage, que Windows n'inclut pas par défaut. Vous pouvez installer les extensions d'images HEIC depuis le Microsoft Store, ou utiliser ${SITE_CONFIG.name} pour convertir en JPEG.` },
        { q: "La conversion HEIC en JPG réduira-t-elle la qualité de la photo ?", a: "JPEG est un format avec perte, donc une certaine perte de qualité est inhérente. Cependant, avec des paramètres de haute qualité, la différence est à peine perceptible. La conversion en PNG produit une sortie sans perte mais avec une taille de fichier plus grande." },
        { q: "Puis-je convertir plusieurs fichiers HEIC à la fois ?", a: "Oui. Le convertisseur supporte la conversion par lot de plusieurs fichiers HEIC en un seul téléversement." },
        { q: "Que se passe-t-il si mon fichier HEIC contient plusieurs images (Live Photo) ?", a: "Le convertisseur extrait l'image fixe des fichiers .heic Live Photo. La composante vidéo en mouvement des Live Photos n'est pas extraite." },
        { q: "Le convertisseur HEIC en JPG est-il gratuit ?", a: `Oui. Le convertisseur HEIC en JPG d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "png-to-webp",
    slugs: { en: "convert-png-to-webp", fr: "convertir-png-en-webp" },
    title: { en: `PNG to WebP Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir PNG en WebP - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "PNG to WebP Converter", fr: "Convertisseur PNG en WebP" },
    description: { en: "Convert PNG images to WebP format instantly in your browser. Smaller files, same quality (free, no upload, no account required.", fr: "Convertissez des images PNG en WebP directement dans votre navigateur. Fichiers plus légers, même qualité) gratuit, sans envoi, sans compte." },
    keywords: { en: ["png to webp converter", "convert png to webp online free", "png webp online", "reduce png file size webp", "png to webp no upload", "webp converter free"], fr: ["convertir png en webp", "png en webp gratuit", "convertisseur png webp en ligne", "png vers webp sans logiciel", "webp converter gratuit", "convertir image png webp"] },
    relatedTools: ["image-converter", "image-compress", "jpg-to-png", "jpg-to-webp", "image-resize"],
    howItWorks: {
      en: [
        { name: "Upload your PNG", text: "Click the upload area or drag your PNG file. Multiple files are supported (up to 20)." },
        { name: "Convert automatically", text: `${SITE_CONFIG.shortName} converts your PNG to WebP directly in your browser, no data leaves your device.` },
        { name: "Download the WebP file", text: "Click Convert. Your WebP file downloads immediately, typically 25–35% smaller than the original PNG." },
      ],
      fr: [
        { name: "Téléversez votre PNG", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier PNG. Plusieurs fichiers sont supportés (jusqu'à 20)." },
        { name: "Conversion automatique", text: `${SITE_CONFIG.shortName} convertit votre PNG en WebP directement dans votre navigateur, aucune donnée ne quitte votre appareil.` },
        { name: "Téléchargez le fichier WebP", text: "Cliquez sur Convertir. Votre fichier WebP se télécharge immédiatement, généralement 25–35 % plus petit que le PNG original." },
      ],
    },
    about: {
      en: "Convert PNG images to WebP format instantly in your browser. Smaller files, same quality, free, no upload, no account required. WebP is the modern standard for web performance.\n\nWebP images are significantly smaller than PNGs while maintaining the same visual quality and transparency. This tool handles the conversion entirely on your device. Once converted, you can download your new WebP files individually or together in a ZIP archive.",
      fr: "Convertissez des images PNG au format WebP instantanément dans votre navigateur. Des fichiers plus petits pour une qualité identique, gratuit, sans envoi, sans compte. Le WebP est le standard moderne pour la performance web.\n\nLes images WebP sont nettement plus légères que les PNG tout en conservant la même qualité visuelle et la transparence. Cet outil gère la conversion entièrement sur votre appareil. Une fois convertis, vous pouvez télécharger vos nouveaux fichiers WebP individuellement ou groupés dans un ZIP."
    },
    faqs: {
      en: [
    { q: "Why convert PNG to WebP?", a: "WebP typically produces files 25–35% smaller than PNG at the same visual quality. Smaller images improve website loading speed and reduce bandwidth consumption. All modern browsers support WebP." },
    { q: "Is WebP better than PNG?", a: "WebP is generally smaller in file size than PNG for photos and complex images. PNG is better when you need guaranteed lossless quality or compatibility with older software. For web use, WebP is the modern recommendation." },
    { q: "Does PNG to WebP conversion lose quality?", a: "By default, the converter uses high-quality WebP encoding, so quality loss is minimal. WebP supports both lossy and lossless modes; the converter uses lossless encoding for PNG transparency." },
    { q: "Can I convert multiple PNG files at once?", a: "Yes. The tool supports batch conversion of up to 20 PNG files in a single upload." },
    { q: "Is PNG to WebP Converter free?", a: `Yes. ${SITE_CONFIG.name} PNG to WebP Converter is completely free, with no account required and no watermarks on the output.` },
      ],
      fr: [
        { q: "Comment convertir PNG en WebP gratuitement en ligne ?", a: `Téléversez votre PNG dans le convertisseur PNG en WebP d'${SITE_CONFIG.name} et cliquez sur Convertir. Le fichier WebP se télécharge instantanément, sans compte, sans filigrane.` },
    { q: "Pourquoi convertir PNG en WebP ?", a: "WebP produit généralement des fichiers 25–35 % plus petits que PNG à la même qualité visuelle. Des images plus légères améliorent la vitesse de chargement des sites web." },
    { q: "WebP est-il meilleur que PNG ?", a: "WebP est généralement plus petit en taille de fichier que PNG pour les photos et images complexes. PNG est préférable pour une compatibilité maximale avec les anciens logiciels. Pour le web, WebP est la recommandation moderne." },
    { q: "La conversion PNG en WebP perd-elle en qualité ?", a: "Par défaut, le convertisseur utilise un encodage WebP de haute qualité, donc la perte de qualité est minimale." },
    { q: "Puis-je convertir plusieurs fichiers PNG à la fois ?", a: "Oui. L'outil supporte la conversion par lot de jusqu'à 20 fichiers PNG en un seul téléversement." },
    { q: "Le convertisseur PNG en WebP est-il gratuit ?", a: `Oui. Le convertisseur PNG en WebP d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "jpg-to-png",
    slugs: { en: "convert-jpg-to-png", fr: "convertir-jpg-en-png" },
    title: { en: `JPG to PNG Converter - Free, Online | ${SITE_CONFIG.name}`, fr: `Convertir JPG en PNG - Gratuit, En Ligne | ${SITE_CONFIG.name}` },
    h1: { en: "JPG to PNG Converter", fr: "Convertisseur JPG en PNG" },
    description: { en: "Convert JPG/JPEG images to PNG format instantly in your browser. Lossless output, transparent background support (free, no upload, no account.", fr: "Convertissez des images JPG/JPEG en PNG directement dans votre navigateur. Sortie sans perte, support de la transparence) gratuit, sans envoi, sans compte." },
    keywords: { en: ["jpg to png converter", "convert jpg to png online free", "jpeg to png", "jpg png no background", "convert jpeg to png free", "jpg to png transparent"], fr: ["convertir jpg en png", "jpeg en png gratuit", "convertisseur jpg png en ligne", "jpg vers png sans logiciel", "jpeg png fond transparent", "convertir photo jpg en png"] },
    relatedTools: ["image-converter", "png-to-webp", "image-compress", "jpg-to-webp", "jpg-to-pdf"],
    howItWorks: {
      en: [
        { name: "Upload your JPG/JPEG", text: "Click the upload area or drag your JPEG file. Batch conversion of up to 20 files is supported." },
        { name: "Convert automatically", text: `${SITE_CONFIG.shortName} converts your JPEG to PNG directly in your browser, no data leaves your device.` },
        { name: "Download the PNG file", text: "Click Convert. Your PNG file downloads with full quality, no further compression is applied." },
      ],
      fr: [
        { name: "Téléversez votre JPG/JPEG", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier JPEG. La conversion par lot jusqu'à 20 fichiers est supportée." },
        { name: "Conversion automatique", text: `${SITE_CONFIG.shortName} convertit votre JPEG en PNG directement dans votre navigateur, aucune donnée ne quitte votre appareil.` },
        { name: "Téléchargez le fichier PNG", text: "Cliquez sur Convertir. Votre fichier PNG se télécharge avec une qualité maximale." },
      ],
    },
    about: {
      en: "Convert JPG images to PNG format instantly in your browser, free, no upload, no account. PNG is a lossless format, making it ideal for images that need to be edited or overlaid without losing quality.\n\nThe tool processes your images entirely on your device, ensuring your photos stay private. You can convert multiple files at once and download them all in a single ZIP archive. Use this tool when you need a version of your photo that supports transparency or requires higher fidelity for design work.",
      fr: "Convertissez des images JPG en PNG instantanément dans votre navigateur, gratuit, sans envoi, sans compte. Le PNG est un format sans perte, idéal pour les images qui doivent être modifiées ou superposées sans perte de qualité.\n\nL'outil traite vos images entièrement sur votre appareil, garantissant la confidentialité de vos photos. Vous pouvez convertir plusieurs fichiers à la fois et les télécharger dans un seul ZIP. Utilisez cet outil lorsque vous avez besoin d'une version de votre photo supportant la transparence ou nécessitant une plus grande fidélité pour le design."
    },
    faqs: {
      en: [
    { q: "Why convert JPG to PNG?", a: "PNG is a lossless format that supports transparency, which JPEG does not. Convert to PNG when you need to preserve every pixel exactly, need a transparent background, or need compatibility with tools that require PNG files." },
    { q: "Will the PNG file be larger than the original JPG?", a: "Yes. PNG uses lossless compression, so PNG files are typically larger than JPEG files of the same image. This is expected behaviour, the PNG contains more image information." },
    { q: "Does JPG to PNG conversion improve image quality?", a: "No. Converting from JPEG to PNG does not recover quality lost during the original JPEG compression. The PNG output is a lossless copy of whatever quality the JPEG already has." },
    { q: "Can I convert multiple JPG files at once?", a: "Yes. The tool supports batch conversion of up to 20 JPEG files in a single upload." },
    { q: "Is JPG to PNG Converter free?", a: `Yes. ${SITE_CONFIG.name} JPG to PNG Converter is completely free, with no account required and no watermarks on the output.` },
      ],
      fr: [
        { q: "Comment convertir JPG en PNG gratuitement en ligne ?", a: `Téléversez votre JPEG dans le convertisseur JPG en PNG d'${SITE_CONFIG.name} et cliquez sur Convertir. Le fichier PNG se télécharge instantanément, sans compte, sans filigrane.` },
    { q: "Pourquoi convertir JPG en PNG ?", a: "PNG est un format sans perte qui supporte la transparence, ce que JPEG ne fait pas. Convertissez en PNG pour préserver chaque pixel exactement ou pour la compatibilité avec des outils nécessitant des fichiers PNG." },
    { q: "Le fichier PNG sera-t-il plus grand que le JPG original ?", a: "Oui. PNG utilise une compression sans perte, donc les fichiers PNG sont généralement plus grands que les fichiers JPEG de la même image. C'est un comportement attendu." },
    { q: "La conversion JPG en PNG améliore-t-elle la qualité de l'image ?", a: "Non. La conversion de JPEG en PNG ne récupère pas la qualité perdue lors de la compression JPEG originale. La sortie PNG est une copie sans perte de la qualité que le JPEG avait déjà." },
    { q: "Puis-je convertir plusieurs fichiers JPG à la fois ?", a: "Oui. L'outil supporte la conversion par lot de jusqu'à 20 fichiers JPEG en un seul téléversement." },
    { q: "Le convertisseur JPG en PNG est-il gratuit ?", a: `Oui. Le convertisseur JPG en PNG d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "image-compress",
    slugs: { en: "compress-image", fr: "compresser-image" },
    title: { en: `Compress Image Online Free - No Signup | ${SITE_CONFIG.name}`, fr: `Compresser Image en Ligne Gratuit - Sans Inscription | ${SITE_CONFIG.name}` },
    h1: { en: "Compress Image", fr: "Compresser une Image" },
    description: { en: "Reduce image file size online for free in your browser. Adjust quality with a slider. No upload, no account, supports JPG, PNG, and WEBP.", fr: "Réduisez la taille des images en ligne gratuitement dans votre navigateur. Ajustez la qualité. Sans envoi, sans compte." },
    keywords: { en: ["compress image online free", "reduce image file size", "image compressor", "shrink image online", "jpeg compressor free", "png compressor online"], fr: ["compresser image en ligne gratuit", "réduire taille image", "compresseur image", "alléger image en ligne", "compresseur jpeg gratuit", "compresseur png en ligne"] },
    relatedTools: ["image-converter", "image-resize", "heic-to-jpg", "image-crop", "background-remover"],
    howItWorks: {
      en: [
        { name: "Upload your image", text: "Click the upload area or drag your image file. JPEG, PNG, and WEBP are supported." },
        { name: "Adjust the quality", text: "Use the quality slider to balance file size and visual quality. 80% is a good default for most use cases." },
        { name: "Download the compressed image", text: "Click Compress. Your smaller image downloads. The tool shows both before and after file sizes." },
      ],
      fr: [
        { name: "Téléversez votre image", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier image. JPEG, PNG et WEBP sont supportés." },
        { name: "Ajustez la qualité", text: "Utilisez le curseur de qualité pour équilibrer la taille du fichier et la qualité visuelle. 80 % est un bon défaut pour la plupart des cas." },
        { name: "Téléchargez l'image compressée", text: "Cliquez sur Compresser. Votre image plus petite se télécharge. L'outil affiche les tailles avant et après." },
      ],
    },
    about: {
      en: `Reduce the file size of your images in seconds without compromising visual quality. ${SITE_CONFIG.shortName} compresses JPEG, PNG, and WebP files directly in your browser, making them perfect for web use, email, or saving storage space.\n\nAdjust the quality slider to find the perfect balance between file size and clarity. The tool provides an instant preview of the new file size, with secure ephemeral processing and zero permanent storage.`,
      fr: `Réduisez la taille de vos images en quelques secondes sans compromettre la qualité visuelle. ${SITE_CONFIG.shortName} compresse les fichiers JPEG, PNG et WebP directement dans votre navigateur, les rendant parfaits pour le web, les e-mails ou pour gagner de l'espace disque.\n\nAjustez le curseur de qualité pour trouver l'équilibre parfait entre poids et clarté. L'outil offre un aperçu instantané de la nouvelle taille du fichier, avec un traitement éphémère sécurisé et zéro stockage permanent.`
    },
    faqs: {
      en: [
    { q: "What quality setting should I use?", a: "For web images, 70–85% typically gives the best balance of file size and visual quality. For professional printing, use 90–95%. For archival storage, use 100% (lossless). The tool shows the resulting file size as you adjust the slider." },
    { q: "Does compression reduce the image dimensions?", a: "No. The Compress Image tool reduces file size by adjusting encoding quality only. The output image has exactly the same pixel dimensions as the input. To change dimensions, use the Resize Image tool." },
    { q: "Is PNG compression lossless?", a: "PNG is a lossless format, but the tool re-encodes it at the selected quality level. At 100% quality, PNG output is lossless. At lower settings, PNG images are converted to JPEG encoding. For true lossless PNG compression, use 100% quality." },
    { q: "What is the maximum image size I can compress?", a: "The tool accepts images up to 50 MB. Very large images (50+ megapixels) may take a few seconds to process. Most standard camera and smartphone photos are well within this limit." },
    { q: "Is Compress Image free?", a: `Yes. ${SITE_CONFIG.name} Compress Image is completely free, with no account required and no watermarks on the output.` },
      ],
      fr: [
        { q: "Comment compresser une image gratuitement en ligne ?", a: `Téléversez votre image dans l'outil Compresser Image d'${SITE_CONFIG.name}, ajustez le curseur de qualité et cliquez sur Compresser. La réduction de taille est affichée et vous pouvez télécharger l'image compressée.` },
    { q: "Quel paramètre de qualité utiliser ?", a: "Pour les images web, 70–85 % donne généralement le meilleur équilibre entre taille de fichier et qualité visuelle. Pour l'impression professionnelle, utilisez 90–95 %. L'outil affiche la taille du fichier résultant lorsque vous ajustez le curseur." },
    { q: "La compression réduit-elle les dimensions de l'image ?", a: "Non. L'outil Compresser Image réduit la taille du fichier en ajustant uniquement la qualité d'encodage. L'image de sortie a exactement les mêmes dimensions en pixels que l'entrée." },
    { q: "La compression PNG est-elle sans perte ?", a: "PNG est un format sans perte, mais l'outil ré-encode à un niveau de qualité sélectionné. À 100 % de qualité, la sortie PNG est sans perte. À des paramètres inférieurs, les images PNG sont converties en encodage JPEG." },
    { q: "Quelle est la taille maximale d'image que je peux compresser ?", a: "L'outil accepte les images jusqu'à 50 Mo." },
    { q: "Compresser Image est-il gratuit ?", a: `Oui. L'outil Compresser Image d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "image-resize",
    slugs: { en: "resize-image", fr: "redimensionner-image" },
    title: { en: `Resize Image Online Free - No Signup | ${SITE_CONFIG.name}`, fr: `Redimensionner Image en Ligne Gratuit - Sans Inscription | ${SITE_CONFIG.name}` },
    h1: { en: "Resize Image", fr: "Redimensionner une Image" },
    description: { en: "Resize images by pixel dimensions or percentage in your browser. Free, no upload, no account. Change image size instantly for web or print.", fr: "Redimensionnez des images par dimensions en pixels ou pourcentage dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["resize image online free", "change image size", "image resizer", "resize photo online", "scale image online free", "reduce image dimensions"], fr: ["redimensionner image en ligne gratuit", "changer taille image", "outil redimensionnement image", "redimensionner photo en ligne", "mettre à l'échelle image", "réduire dimensions image"] },
    relatedTools: ["image-compress", "image-crop", "image-converter", "image-to-pdf", "flip-rotate-image"],
    howItWorks: {
      en: [
        { name: "Upload your image", text: "Click the upload area or drag your image. PNG, JPEG, and WEBP are supported." },
        { name: "Set the new dimensions", text: "Enter the target width and height in pixels, or specify a percentage scale. Lock aspect ratio to prevent distortion." },
        { name: "Download the resized image", text: "Click Resize. Your resized image downloads in the same format as the original." },
      ],
      fr: [
        { name: "Téléversez votre image", text: "Cliquez sur la zone de dépôt ou faites glisser votre image. PNG, JPEG et WEBP sont supportés." },
        { name: "Définissez les nouvelles dimensions", text: "Entrez la largeur et la hauteur cibles en pixels, ou spécifiez une échelle en pourcentage. Verrouillez les proportions pour éviter la distorsion." },
        { name: "Téléchargez l'image redimensionnée", text: "Cliquez sur Redimensionner. Votre image redimensionnée se télécharge dans le même format que l'original." },
      ],
    },
    about: {
      en: `Change the dimensions of your images quickly and easily. Whether you need a specific pixel width for a website or a percentage scale for a presentation, ${SITE_CONFIG.shortName} handles it all in your browser.\n\nMaintain the aspect ratio to prevent distortion, or set custom dimensions for your specific needs. The tool supports batch processing, so you can resize multiple images at once and download them in a single ZIP, with no file ever leaving your device.`,
      fr: `Modifiez les dimensions de vos images rapidement et facilement. Que vous ayez besoin d'une largeur précise en pixels pour un site web ou d'une mise à l'échelle en pourcentage, ${SITE_CONFIG.shortName} gère tout dans votre navigateur.\n\nConservez les proportions pour éviter toute distorsion, ou définissez des dimensions personnalisées. L'outil prend en charge le traitement par lot : redimensionnez plusieurs images à la fois et téléchargez-les dans un seul ZIP, sans qu'aucun fichier ne quitte votre appareil.`
    },
    faqs: {
      en: [
    { q: "How do I resize an image to specific pixel dimensions?", a: "Enter the exact pixel values in the width and height fields. Enable 'Lock aspect ratio' to automatically calculate the other dimension and prevent distortion. Click Resize to download the result." },
    { q: "Will resizing an image reduce its quality?", a: "Downscaling (making an image smaller) generally produces clean results as pixels are averaged together. Upscaling (making an image larger) can produce blurring because new pixels must be interpolated. The Canvas API uses bilinear interpolation for scaling." },
    { q: "Does resizing change the file format?", a: "No. The output is in the same format as the input (JPEG stays JPEG, PNG stays PNG). To change format, use the Image Converter tool." },
    { q: "Can I resize multiple images at once?", a: "The current Resize Image tool processes one image at a time. For batch resizing, use the Image Converter tool which supports up to 20 files." },
    { q: "Is Resize Image free?", a: `Yes. ${SITE_CONFIG.name} Resize Image is completely free, with no account required and no watermarks.` },
      ],
      fr: [
        { q: "Comment redimensionner une image gratuitement en ligne ?", a: `Téléversez votre image dans l'outil Redimensionner Image d'${SITE_CONFIG.name}, entrez la largeur et la hauteur cibles (ou un pourcentage) et cliquez sur Redimensionner. L'image redimensionnée se télécharge dans votre navigateur.` },
    { q: "Comment redimensionner une image à des dimensions en pixels spécifiques ?", a: "Entrez les valeurs en pixels exactes dans les champs de largeur et de hauteur. Activez 'Verrouiller les proportions' pour calculer automatiquement l'autre dimension et éviter la distorsion." },
    { q: "Le redimensionnement réduit-il la qualité de l'image ?", a: "La réduction d'échelle produit généralement des résultats propres. L'agrandissement peut produire du flou car de nouveaux pixels doivent être interpolés." },
    { q: "Le redimensionnement change-t-il le format du fichier ?", a: "Non. La sortie est dans le même format que l'entrée. Pour changer de format, utilisez l'outil Convertisseur d'images." },
    { q: "Puis-je redimensionner plusieurs images à la fois ?", a: "L'outil Redimensionner Image actuel traite une image à la fois." },
    { q: "Redimensionner Image est-il gratuit ?", a: `Oui. L'outil Redimensionner Image d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
  {
    internalSlug: "image-crop",
    slugs: { en: "crop-image", fr: "recadrer-image" },
    title: { en: `Crop Image Online Free - No Signup | ${SITE_CONFIG.name}`, fr: `Recadrer Image en Ligne Gratuit - Sans Inscription | ${SITE_CONFIG.name}` },
    h1: { en: "Crop Image", fr: "Recadrer une Image" },
    description: { en: "Crop images with drag handles and aspect ratio presets in your browser. Free, no upload, no account. Trim, square, or custom-crop any photo.", fr: "Recadrez des images avec des poignées et des préréglages de proportions dans votre navigateur. Gratuit, sans envoi, sans compte." },
    keywords: { en: ["crop image online free", "image cropper", "crop photo online", "trim image online free", "square crop image", "crop image to size"], fr: ["recadrer image en ligne gratuit", "outil recadrage image", "recadrer photo en ligne", "rogner image gratuit", "recadrage carré image", "recadrer image"] },
    relatedTools: ["image-resize", "image-compress", "background-remover", "flip-rotate-image", "watermark-image"],
    howItWorks: {
      en: [
        { name: "Upload your image", text: "Click the upload area or drag your image file." },
        { name: "Drag to crop", text: "Adjust the crop handles on the preview. Use aspect ratio presets (1:1, 4:3, 16:9) for standard crops." },
        { name: "Download the cropped image", text: "Click Crop. Your cropped image downloads immediately." },
      ],
      fr: [
        { name: "Téléversez votre image", text: "Cliquez sur la zone de dépôt ou faites glisser votre fichier image." },
        { name: "Faites glisser pour recadrer", text: "Ajustez les poignées de recadrage sur l'aperçu. Utilisez les préréglages de proportions (1:1, 4:3, 16:9) pour les recadrages standard." },
        { name: "Téléchargez l'image recadrée", text: "Cliquez sur Recadrer. Votre image recadrée se télécharge immédiatement." },
      ],
    },
    about: {
      en: "Trim your images to the perfect composition with our browser-based cropping tool. Select from common aspect ratios like 1:1, 4:3, or 16:9, or define a custom area to focus on what matters most in your photo.\n\nEverything happens locally on your device, ensuring your images stay private. Once you're happy with the selection, download the cropped version instantly. No upload, no account, and no waiting.",
      fr: "Recadrez vos images pour une composition parfaite avec notre outil directement dans le navigateur. Choisissez parmi des formats courants comme 1:1, 4:3 ou 16:9, ou définissez une zone personnalisée pour vous concentrer sur l'essentiel.\n\nTout se passe localement sur votre appareil, garantissant la confidentialité de vos images. Une fois votre sélection faite, téléchargez instantanément la version recadrée. Sans envoi, sans compte, sans attente."
    },
    faqs: {
      en: [
    { q: "Can I crop to a specific aspect ratio?", a: "Yes. Aspect ratio presets are available for 1:1 (square), 4:3, 16:9 (widescreen), and custom (free crop). Select the preset before dragging the crop handles to lock the proportions." },
    { q: "Will the image quality change after cropping?", a: "No. Cropping only selects a portion of the existing pixels, it does not re-encode or reduce quality. The cropped area retains full original quality." },
    { q: "Can I crop to an exact pixel size?", a: "You can set an exact pixel crop by entering precise coordinates or dimensions. For absolute pixel control, use the Resize Image tool after cropping to set the exact output dimensions." },
    { q: "Does cropping change the file format?", a: "No. The output is in the same format as the input image." },
    { q: "Is Crop Image free?", a: `Yes. ${SITE_CONFIG.name} Crop Image is completely free, with no account required and no watermarks.` },
      ],
      fr: [
        { q: "Comment recadrer une image gratuitement en ligne ?", a: `Téléversez votre image dans l'outil Recadrer Image d'${SITE_CONFIG.name}, faites glisser les poignées de recadrage pour sélectionner la zone à conserver, et cliquez sur Recadrer.` },
    { q: "Puis-je recadrer selon un format de proportion spécifique ?", a: "Oui. Des préréglages de proportions sont disponibles pour 1:1 (carré), 4:3, 16:9 (grand écran) et personnalisé." },
    { q: "La qualité de l'image changera-t-elle après le recadrage ?", a: "Non. Le recadrage sélectionne uniquement une partie des pixels existants, il ne ré-encode pas ou ne réduit pas la qualité." },
    { q: "Puis-je recadrer à une taille exacte en pixels ?", a: "Vous pouvez définir un recadrage précis en pixels en entrant des coordonnées ou dimensions précises." },
    { q: "Le recadrage change-t-il le format du fichier ?", a: "Non. La sortie est dans le même format que l'image d'entrée." },
    { q: "Recadrer Image est-il gratuit ?", a: `Oui. L'outil Recadrer Image d'${SITE_CONFIG.name} est entièrement gratuit, sans compte requis et sans filigrane.` },
      ],
    },
  },
];
