import React from 'react';

// Re-export Office Suite graphics for 100% backward compatibility
export {
  WordDocGraphic,
  ExcelSheetGraphic,
  CsvTableGraphic,
  PptxSlideGraphic,
} from './OfficeWorkflowGraphics';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * DOCUMENT & DATA WORKFLOW GRAPHICS (< 200 LOC)
 * Master Vector Artworks for Document, Data, Markdown & Code tools.
 * JSON, Markdown, Plain Text, HTML, and EPUB.
 * ═══════════════════════════════════════════════════════════════════════════
 */

// 1. JSON TREE & CODE (.json)
export const JsonTreeGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="jsonGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="90" fill="url(#jsonGlow)" />
    {/* Code Frame */}
    <rect
      x="50"
      y="50"
      width="140"
      height="140"
      rx="16"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="#F59E0B"
      strokeOpacity="0.4"
      strokeWidth="1.5"
    />
    {/* JSON Curly Brackets & Hierarchy Tree */}
    <text x="65" y="86" fill="#F59E0B" fontSize="24" fontFamily="monospace" fontWeight="900">{"{"}</text>
    <line x1="85" y1="92" x2="85" y2="152" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="3 3" />
    <line x1="85" y1="106" x2="105" y2="106" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
    <line x1="85" y1="128" x2="105" y2="128" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
    <line x1="85" y1="150" x2="105" y2="150" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
    <rect x="110" y="100" width="40" height="12" rx="3" fill="#F59E0B" fillOpacity="0.2" />
    <rect x="110" y="122" width="55" height="12" rx="3" fill="currentColor" fillOpacity="0.08" />
    <rect x="110" y="144" width="30" height="12" rx="3" fill="#F59E0B" fillOpacity="0.3" />
    <text x="65" y="176" fill="#F59E0B" fontSize="24" fontFamily="monospace" fontWeight="900">{"}"}</text>
  </svg>
);

// 2. MARKDOWN DOCUMENT (.md)
export const MarkdownGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="mdGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="90" fill="url(#mdGlow)" />
    {/* Page base */}
    <rect
      x="55"
      y="50"
      width="130"
      height="140"
      rx="16"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="#0EA5E9"
      strokeOpacity="0.4"
      strokeWidth="1.5"
    />
    {/* Markdown Emblem 'M' and Arrow */}
    <path
      d="M75 110V85L90 100L105 85V110"
      stroke="#0EA5E9"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M120 95L130 85L140 95M130 87V110"
      stroke="#0EA5E9"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Header & bullet list simulation */}
    <line x1="75" y1="130" x2="165" y2="130" stroke="currentColor" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
    <circle cx="80" cy="148" r="3" fill="#0EA5E9" />
    <line x1="92" y1="148" x2="155" y2="148" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
    <circle cx="80" cy="164" r="3" fill="#0EA5E9" />
    <line x1="92" y1="164" x2="140" y2="164" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// 3. TEXT & TERMINAL (.txt)
export const TextDocGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="txtGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#6B7280" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#6B7280" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="90" fill="url(#txtGlow)" />
    {/* Terminal / Code Card */}
    <rect
      x="50"
      y="55"
      width="140"
      height="130"
      rx="14"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="currentColor"
      strokeOpacity="0.3"
      strokeWidth="1.5"
    />
    {/* Command prompt & typing cursor */}
    <text x="68" y="92" fill="currentColor" fillOpacity="0.8" fontSize="18" fontFamily="monospace" fontWeight="bold">&gt;_</text>
    <rect x="94" y="78" width="8" height="15" fill="#6B7280" rx="1" />
    {/* Plain monospaced lines */}
    <line x1="68" y1="115" x2="172" y2="115" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
    <line x1="68" y1="135" x2="155" y2="135" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
    <line x1="68" y1="155" x2="165" y2="155" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// 4. HTML5 CODE (.html)
export const HtmlCodeGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="htmlGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#E34F26" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#E34F26" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="90" fill="url(#htmlGlow)" />
    {/* Browser Viewport Frame */}
    <rect
      x="50"
      y="55"
      width="140"
      height="130"
      rx="14"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="#E34F26"
      strokeOpacity="0.4"
      strokeWidth="1.5"
    />
    {/* Browser Bar */}
    <path d="M50 69C50 61.268 56.268 55 64 55H176C183.732 55 190 61.268 190 69V75H50V69Z" fill="#E34F26" fillOpacity="0.1" />
    <circle cx="64" cy="65" r="3" fill="#E34F26" fillOpacity="0.8" />
    <circle cx="74" cy="65" r="3" fill="currentColor" fillOpacity="0.3" />
    <circle cx="84" cy="65" r="3" fill="currentColor" fillOpacity="0.3" />
    {/* Code Tag Brackets </> */}
    <path
      d="M95 105L75 125L95 145"
      stroke="#E34F26"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line x1="128" y1="100" x2="112" y2="150" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2.8" strokeLinecap="round" />
    <path
      d="M145 105L165 125L145 145"
      stroke="#E34F26"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// 5. EPUB E-BOOK (.epub)
export const EpubBookGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="epubGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#84CC16" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#84CC16" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="90" fill="url(#epubGlow)" />
    {/* Open Book Base */}
    <path
      d="M60 80C80 72 105 75 120 85C135 75 160 72 180 80V165C160 157 135 160 120 170C105 160 80 157 60 165V80Z"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="#84CC16"
      strokeOpacity="0.5"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Spine line */}
    <line x1="120" y1="85" x2="120" y2="170" stroke="#84CC16" strokeWidth="2" />
    {/* Book Page Lines Left */}
    <line x1="75" y1="102" x2="108" y2="98" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="75" y1="118" x2="105" y2="114" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="75" y1="134" x2="108" y2="130" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.8" strokeLinecap="round" />
    {/* Book Page Lines Right */}
    <line x1="132" y1="98" x2="165" y2="102" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="132" y1="114" x2="162" y2="118" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="132" y1="130" x2="165" y2="134" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
