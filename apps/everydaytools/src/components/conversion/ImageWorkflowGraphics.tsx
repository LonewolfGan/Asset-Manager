import React from 'react';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * IMAGE WORKFLOW VECTOR ARTWORKS (< 280 LOC)
 * Bespoke 240x240 precision vector artworks for compression, resizing,
 * cropping, background removal, watermarking and image-to-PDF conversion.
 * ═══════════════════════════════════════════════════════════════════════════
 */

// 1. IMAGE COMPRESS : Hydraulic Compression Calipers & Weight Reduction
export const ImageCompressGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="imgCompGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F97316" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="compCalipers" x1="0" y1="0" x2="240" y2="240" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FB923C" />
        <stop offset="1" stopColor="#EA580C" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#imgCompGlow)" />
    {/* Outer Image Photo Frame */}
    <rect x="55" y="65" width="130" height="110" rx="14" fill="currentColor" fillOpacity="0.04" stroke="#F97316" strokeOpacity="0.35" strokeWidth="1.5" />
    {/* Inner Landscape Artwork (Sun + Mountains) */}
    <circle cx="85" cy="95" r="12" fill="#F97316" fillOpacity="0.8" />
    <path d="M56 160L95 118L130 150L150 132L184 165V161C184 168 178 174 171 174H69C62 174 56 168 56 161V160Z" fill="#F97316" fillOpacity="0.25" stroke="#F97316" strokeWidth="1.5" />
    {/* Vertical Compression Arrows / Calipers */}
    <path d="M120 40V56M115 50L120 56L125 50" stroke="url(#compCalipers)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M120 200V184M115 190L120 184L125 190" stroke="url(#compCalipers)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Metric Badge: -75% */}
    <rect x="86" y="112" width="68" height="24" rx="8" fill="#F97316" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1" />
    <text x="120" y="128" textAnchor="middle" fill="#ffffff" fontSize="12" fontFamily="monospace" fontWeight="900" letterSpacing="0.5">-75%</text>
  </svg>
);

// 2. IMAGE RESIZE : Precision 8-Node Bounding Box & Dimension Calipers
export const ImageResizeGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="imgResizeGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#imgResizeGlow)" />
    {/* Inner Image Guide Frame */}
    <rect x="70" y="70" width="100" height="85" rx="8" fill="currentColor" fillOpacity="0.04" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="3 3" />
    {/* Outer Scaled Bounding Box */}
    <rect x="45" y="52" width="150" height="122" rx="12" stroke="#06B6D4" strokeOpacity="0.75" strokeWidth="1.8" />
    {/* 8 Vector Anchor Handles */}
    <rect x="41" y="48" width="8" height="8" rx="2" fill="#06B6D4" stroke="#ffffff" strokeWidth="1" />
    <rect x="116" y="48" width="8" height="8" rx="2" fill="#06B6D4" stroke="#ffffff" strokeWidth="1" />
    <rect x="191" y="48" width="8" height="8" rx="2" fill="#06B6D4" stroke="#ffffff" strokeWidth="1" />
    <rect x="41" y="109" width="8" height="8" rx="2" fill="#06B6D4" stroke="#ffffff" strokeWidth="1" />
    <rect x="191" y="109" width="8" height="8" rx="2" fill="#06B6D4" stroke="#ffffff" strokeWidth="1" />
    <rect x="41" y="170" width="8" height="8" rx="2" fill="#06B6D4" stroke="#ffffff" strokeWidth="1" />
    <rect x="116" y="170" width="8" height="8" rx="2" fill="#06B6D4" stroke="#ffffff" strokeWidth="1" />
    <rect x="191" y="170" width="8" height="8" rx="2" fill="#06B6D4" stroke="#ffffff" strokeWidth="1" />
    {/* Dimension Caliper Metric Stamp */}
    <rect x="70" y="185" width="100" height="20" rx="6" fill="#06B6D4" fillOpacity="0.15" stroke="#06B6D4" strokeOpacity="0.4" strokeWidth="1" />
    <text x="120" y="198" textAnchor="middle" fill="#06B6D4" fontSize="10" fontFamily="monospace" fontWeight="bold" letterSpacing="0.5">1920 × 1080</text>
    {/* Diagonal Scaling Vector Arrow */}
    <line x1="85" y1="80" x2="160" y2="145" stroke="#06B6D4" strokeWidth="1.5" strokeDasharray="3 3" />
  </svg>
);

// 3. IMAGE CROP : Rule-of-Thirds Golden Composition Grid
export const ImageCropGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="imgCropGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#imgCropGlow)" />
    {/* Dark Masked Outer Border */}
    <rect x="40" y="45" width="160" height="150" rx="14" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="4 4" />
    {/* Active Crop Box */}
    <rect x="58" y="60" width="124" height="120" fill="currentColor" fillOpacity="0.06" stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="1" />
    {/* Rule of Thirds Lines */}
    <line x1="99" y1="60" x2="99" y2="180" stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="1.2" />
    <line x1="140" y1="60" x2="140" y2="180" stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="1.2" />
    <line x1="58" y1="100" x2="182" y2="100" stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="1.2" />
    <line x1="58" y1="140" x2="182" y2="140" stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="1.2" />
    {/* High-Contrast Heavy L-Crop Corners */}
    <path d="M50 75 V54 H75" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M190 75 V54 H165" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M50 165 V186 H75" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M190 165 V186 H165" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Focal point intersections */}
    <circle cx="99" cy="100" r="2.5" fill="#F59E0B" />
    <circle cx="140" cy="100" r="2.5" fill="#F59E0B" />
    <circle cx="99" cy="140" r="2.5" fill="#F59E0B" />
    <circle cx="140" cy="140" r="2.5" fill="#F59E0B" />
  </svg>
);

// 4. BACKGROUND REMOVER : Alpha Checkerboard Grid & Isolated Silhouette Cutout
export const BackgroundRemoverGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="bgRemGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#EC4899" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
      </radialGradient>
      <pattern id="alphaGrid" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="currentColor" fillOpacity="0.08" />
        <rect x="8" width="8" height="8" fill="transparent" />
        <rect y="8" width="8" height="8" fill="transparent" />
        <rect x="8" y="8" width="8" height="8" fill="currentColor" fillOpacity="0.08" />
      </pattern>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#bgRemGlow)" />
    {/* Alpha Checkered Canvas Frame */}
    <rect x="50" y="55" width="140" height="130" rx="16" fill="url(#alphaGrid)" stroke="#EC4899" strokeOpacity="0.4" strokeWidth="1.5" />
    {/* Clean Cutout Silhouette Subject (Portrait) */}
    <circle cx="120" cy="95" r="24" fill="#EC4899" fillOpacity="0.25" stroke="#EC4899" strokeWidth="2" />
    <path
      d="M78 168C78 140 96 130 120 130C144 130 162 140 162 168"
      fill="#EC4899"
      fillOpacity="0.3"
      stroke="#EC4899"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Magic Wand Lasso / Cutout Sparks */}
    <path d="M155 70L178 93M174 74L159 89" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="180" cy="68" r="3" fill="#ffffff" />
    <circle cx="192" cy="80" r="2" fill="#EC4899" />
    <circle cx="145" cy="62" r="2" fill="#EC4899" />
  </svg>
);

// 5. IMAGE WATERMARK : Translucent Brand Certification Stamp Overlay
export const ImageWatermarkGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="waterGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#D97706" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#waterGlow)" />
    {/* Base Visual Canvas */}
    <rect x="50" y="55" width="140" height="130" rx="16" fill="currentColor" fillOpacity="0.04" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
    <circle cx="85" cy="88" r="14" fill="#D97706" fillOpacity="0.25" />
    <path d="M52 165L90 125L125 155L145 138L188 175H52Z" fill="currentColor" fillOpacity="0.08" />
    {/* Translucent Diagonal Brand Seal */}
    <g transform="rotate(-15 120 120)">
      <rect x="70" y="105" width="100" height="30" rx="8" fill="#D97706" fillOpacity="0.3" stroke="#D97706" strokeWidth="2" strokeDasharray="4 2" />
      <circle cx="85" cy="120" r="7" stroke="#D97706" strokeWidth="1.5" />
      <text x="85" y="123" textAnchor="middle" fill="#D97706" fontSize="8" fontFamily="monospace" fontWeight="bold">C</text>
      <text x="125" y="124" textAnchor="middle" fill="#D97706" fontSize="10" fontFamily="monospace" fontWeight="900" letterSpacing="1.5">VERIFIED</text>
    </g>
  </svg>
);

// 6. IMAGE TO PDF : Photo Sliding into Adobe Document Sleeve
export const ImageToPdfGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="imgPdfGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#E11D48" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="pdfSleeveGrad" x1="60" y1="50" x2="180" y2="190" gradientUnits="userSpaceOnUse">
        <stop stopColor="#E11D48" />
        <stop offset="1" stopColor="#BE123C" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#imgPdfGlow)" />
    {/* PDF Outer Envelope Sleeve */}
    <path
      d="M75 50H150L180 80V190C180 195.523 175.523 200 170 200H75C69.4772 200 65 195.523 65 190V60C65 54.4772 69.4772 50 75 50Z"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="#E11D48"
      strokeOpacity="0.35"
      strokeWidth="1.5"
    />
    {/* Sliding Photograph */}
    <g transform="translate(10, -5) rotate(4 110 110)">
      <rect x="68" y="75" width="85" height="70" rx="8" fill="currentColor" fillOpacity="0.08" stroke="#E11D48" strokeWidth="1.8" />
      <circle cx="86" cy="94" r="8" fill="#E11D48" fillOpacity="0.7" />
      <path d="M70 138L95 115L120 135L135 122L152 140H70Z" fill="#E11D48" fillOpacity="0.3" />
    </g>
    {/* PDF Crimson Badge */}
    <rect x="50" y="145" width="56" height="36" rx="8" fill="url(#pdfSleeveGrad)" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1" />
    <text x="78" y="168" textAnchor="middle" fill="#ffffff" fontSize="13" fontFamily="monospace" fontWeight="900" letterSpacing="0.8">PDF</text>
  </svg>
);
