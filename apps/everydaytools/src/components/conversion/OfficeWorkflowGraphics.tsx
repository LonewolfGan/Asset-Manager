import React from 'react';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * OFFICE WORKFLOW VECTOR ARTWORKS (< 200 LOC)
 * Master Vector Artworks for Office, Spreadsheet & Presentation tools.
 * Word (.docx), Excel (.xlsx), CSV (.csv), and PowerPoint (.pptx).
 * ═══════════════════════════════════════════════════════════════════════════
 */

// 1. WORD DOCUMENT (.docx)
export const WordDocGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="wordGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#185ABD" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#185ABD" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="wordGrad" x1="40" y1="40" x2="200" y2="200" gradientUnits="userSpaceOnUse">
        <stop stopColor="#185ABD" />
        <stop offset="1" stopColor="#0078D4" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="90" fill="url(#wordGlow)" />
    {/* Page base with folded corner */}
    <path
      d="M70 45H145L175 75V195C175 200.523 170.523 205 165 205H70C64.4772 205 60 200.523 60 195V55C60 49.4772 64.4772 45 70 45Z"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="currentColor"
      strokeOpacity="0.3"
      strokeWidth="1.5"
    />
    <path d="M145 45V75H175" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
    {/* Typographic flow lines */}
    <line x1="80" y1="95" x2="155" y2="95" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />
    <line x1="80" y1="115" x2="145" y2="115" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />
    <line x1="80" y1="135" x2="155" y2="135" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />
    <line x1="80" y1="155" x2="130" y2="155" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />
    {/* Word Badge 'W' */}
    <rect x="45" y="90" width="60" height="60" rx="14" fill="url(#wordGrad)" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1" />
    <path
      d="M60 106L67 134L75 116L83 134L90 106"
      stroke="#ffffff"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 2. EXCEL SPREADSHEET (.xlsx)
export const ExcelSheetGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="excelGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#107C41" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#107C41" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="excelGrad" x1="40" y1="40" x2="200" y2="200" gradientUnits="userSpaceOnUse">
        <stop stopColor="#107C41" />
        <stop offset="1" stopColor="#16A34A" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="90" fill="url(#excelGlow)" />
    {/* Grid Frame */}
    <rect
      x="55"
      y="55"
      width="130"
      height="130"
      rx="16"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="currentColor"
      strokeOpacity="0.3"
      strokeWidth="1.5"
    />
    {/* Grid cell lines */}
    <line x1="55" y1="95" x2="185" y2="95" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
    <line x1="55" y1="135" x2="185" y2="135" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
    <line x1="100" y1="55" x2="100" y2="185" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
    <line x1="145" y1="55" x2="145" y2="185" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
    {/* Active Cell Highlight */}
    <rect x="102" y="97" width="41" height="36" rx="4" fill="#107C41" fillOpacity="0.15" stroke="#107C41" strokeWidth="1.5" />
    {/* Excel Badge 'X' */}
    <rect x="40" y="85" width="55" height="55" rx="14" fill="url(#excelGrad)" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1" />
    <path
      d="M56 101L78 123M78 101L56 123"
      stroke="#ffffff"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 3. CSV / TABULAR DATA (.csv)
export const CsvTableGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="csvGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0D9488" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="90" fill="url(#csvGlow)" />
    {/* Tabular Matrix */}
    <rect
      x="50"
      y="50"
      width="140"
      height="140"
      rx="16"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="#0D9488"
      strokeOpacity="0.4"
      strokeWidth="1.5"
    />
    {/* Header banner */}
    <path d="M50 66C50 57.1634 57.1634 50 66 50H174C182.837 50 190 57.1634 190 66V82H50V66Z" fill="#0D9488" fillOpacity="0.12" />
    <line x1="50" y1="82" x2="190" y2="82" stroke="#0D9488" strokeOpacity="0.4" strokeWidth="1.5" />
    {/* Columns */}
    <line x1="95" y1="50" x2="95" y2="190" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
    <line x1="145" y1="50" x2="145" y2="190" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
    {/* Comma delimiters in data rows */}
    <text x="65" y="112" fill="currentColor" fillOpacity="0.6" fontSize="16" fontFamily="monospace" fontWeight="bold">col1,</text>
    <text x="110" y="112" fill="currentColor" fillOpacity="0.6" fontSize="16" fontFamily="monospace" fontWeight="bold">col2,</text>
    <text x="155" y="112" fill="currentColor" fillOpacity="0.6" fontSize="16" fontFamily="monospace" fontWeight="bold">col3</text>
    <text x="65" y="145" fill="#0D9488" fontSize="15" fontFamily="monospace" fontWeight="bold">row1,</text>
    <text x="110" y="145" fill="#0D9488" fontSize="15" fontFamily="monospace" fontWeight="bold">row2,</text>
    <text x="155" y="145" fill="#0D9488" fontSize="15" fontFamily="monospace" fontWeight="bold">row3</text>
  </svg>
);

// 4. POWERPOINT PRESENTATION (.pptx)
export const PptxSlideGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="pptxGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#EA580C" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="pptxGrad" x1="40" y1="40" x2="200" y2="200" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EA580C" />
        <stop offset="1" stopColor="#D97706" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="90" fill="url(#pptxGlow)" />
    {/* Slide Frame 16:9 */}
    <rect
      x="50"
      y="65"
      width="140"
      height="95"
      rx="14"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="#EA580C"
      strokeOpacity="0.4"
      strokeWidth="1.5"
    />
    {/* Inner Chart & Analytics */}
    <circle cx="90" cy="112" r="22" stroke="currentColor" strokeOpacity="0.2" strokeWidth="4" />
    <path d="M90 90C102.15 90 112 99.85 112 112H90V90Z" fill="#EA580C" fillOpacity="0.8" />
    {/* Text Lines */}
    <rect x="125" y="98" width="50" height="5" rx="2.5" fill="#EA580C" fillOpacity="0.6" />
    <rect x="125" y="112" width="40" height="5" rx="2.5" fill="currentColor" fillOpacity="0.25" />
    <rect x="125" y="126" width="30" height="5" rx="2.5" fill="currentColor" fillOpacity="0.25" />
    {/* Presentation Stand */}
    <path d="M120 160V185M95 185H145" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
