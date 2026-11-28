import React from 'react';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * TEXT & CODE CONTINUUM VECTOR ARTWORKS (< 280 LOC)
 * Bespoke 240x240 precision vector artworks for text extraction, metrics,
 * diff comparison, AI sanitization and metadata privacy.
 * ═══════════════════════════════════════════════════════════════════════════
 */

// 1. TXT TO PDF : Crimson Adobe Acrobat Folio & Vector Beam
export const TxtToPdfGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="txtPdfGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#DC2626" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="pdfGrad" x1="40" y1="40" x2="200" y2="200" gradientUnits="userSpaceOnUse">
        <stop stopColor="#DC2626" />
        <stop offset="1" stopColor="#B91C1C" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#txtPdfGlow)" />
    {/* Page base with folded corner */}
    <path
      d="M70 45H145L175 75V195C175 200.523 170.523 205 165 205H70C64.4772 205 60 200.523 60 195V55C60 49.4772 64.4772 45 70 45Z"
      fill="currentColor"
      fillOpacity="0.04"
      stroke="#DC2626"
      strokeOpacity="0.35"
      strokeWidth="1.5"
    />
    <path d="M145 45V75H175" stroke="#DC2626" strokeOpacity="0.5" strokeWidth="1.5" />
    {/* Monospace Code Stream */}
    <text x="75" y="70" fill="#DC2626" fontSize="10" fontFamily="monospace" fontWeight="bold">%PDF-1.7</text>
    <line x1="75" y1="95" x2="160" y2="95" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
    <line x1="75" y1="112" x2="145" y2="112" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
    <line x1="75" y1="129" x2="165" y2="129" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
    {/* PDF Acrobat Red Seal */}
    <rect x="45" y="135" width="62" height="42" rx="10" fill="url(#pdfGrad)" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1" />
    <text x="76" y="161" textAnchor="middle" fill="#ffffff" fontSize="15" fontFamily="monospace" fontWeight="900" letterSpacing="1">PDF</text>
    {/* Corner calibration tick */}
    <circle cx="160" cy="180" r="3" fill="#DC2626" fillOpacity="0.8" />
  </svg>
);

// 2. WORD COUNTER : Analytical Speedometer, Digital Counter & Histogram
export const WordCounterGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="wordCountGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#wordCountGlow)" />
    {/* Concentric Gauge Dial Arc */}
    <path
      d="M55 140A75 75 0 1 1 185 140"
      stroke="#10B981"
      strokeOpacity="0.2"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M55 140A75 75 0 0 1 155 70"
      stroke="#10B981"
      strokeOpacity="0.85"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Metric Display Window */}
    <rect x="70" y="85" width="100" height="48" rx="12" fill="currentColor" fillOpacity="0.06" stroke="#10B981" strokeOpacity="0.4" strokeWidth="1.5" />
    <text x="120" y="112" textAnchor="middle" fill="#10B981" fontSize="19" fontFamily="monospace" fontWeight="900">1,420</text>
    <text x="120" y="126" textAnchor="middle" fill="currentColor" fillOpacity="0.5" fontSize="8.5" fontFamily="monospace" letterSpacing="1.5">WORDS</text>
    {/* Metric Chips (Reading Time & WPM) */}
    <rect x="62" y="145" width="54" height="20" rx="6" fill="#10B981" fillOpacity="0.12" stroke="#10B981" strokeOpacity="0.3" strokeWidth="1" />
    <text x="89" y="159" textAnchor="middle" fill="#10B981" fontSize="9" fontFamily="monospace" fontWeight="bold">3 MIN</text>
    <rect x="124" y="145" width="54" height="20" rx="6" fill="currentColor" fillOpacity="0.04" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
    <text x="151" y="159" textAnchor="middle" fill="currentColor" fillOpacity="0.6" fontSize="9" fontFamily="monospace" fontWeight="bold">240 WPM</text>
    {/* Bottom Histogram Frequency Bars */}
    <rect x="75" y="178" width="6" height="14" rx="2" fill="#10B981" fillOpacity="0.3" />
    <rect x="87" y="172" width="6" height="20" rx="2" fill="#10B981" fillOpacity="0.5" />
    <rect x="99" y="168" width="6" height="24" rx="2" fill="#10B981" fillOpacity="0.8" />
    <rect x="111" y="174" width="6" height="18" rx="2" fill="#10B981" fillOpacity="0.6" />
    <rect x="123" y="165" width="6" height="27" rx="2" fill="#10B981" />
    <rect x="135" y="170" width="6" height="22" rx="2" fill="#10B981" fillOpacity="0.7" />
    <rect x="147" y="176" width="6" height="16" rx="2" fill="#10B981" fillOpacity="0.4" />
    <rect x="159" y="180" width="6" height="12" rx="2" fill="#10B981" fillOpacity="0.25" />
  </svg>
);

// 3. AI TEXT SCRUBBER : Purification Chamber & Humanized Serif Typography
export const AiScrubberGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="aiScrubGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="scrubBeam" x1="120" y1="50" x2="120" y2="190" gradientUnits="userSpaceOnUse">
        <stop stopColor="#A78BFA" stopOpacity="0.8" />
        <stop offset="0.5" stopColor="#8B5CF6" stopOpacity="0.9" />
        <stop offset="1" stopColor="#6D28D9" stopOpacity="0.8" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#aiScrubGlow)" />
    {/* Purification Chamber Frame */}
    <rect x="45" y="55" width="150" height="130" rx="18" fill="currentColor" fillOpacity="0.04" stroke="#8B5CF6" strokeOpacity="0.35" strokeWidth="1.5" />
    {/* Left Side : Synthetic AI Glitch Text */}
    <text x="56" y="86" fill="#8B5CF6" fillOpacity="0.4" fontSize="11" fontFamily="monospace">{"{ai_halluc}"}</text>
    <line x1="56" y1="102" x2="105" y2="102" stroke="#8B5CF6" strokeOpacity="0.3" strokeWidth="2.5" strokeDasharray="3 3" />
    <line x1="56" y1="120" x2="98" y2="120" stroke="#8B5CF6" strokeOpacity="0.3" strokeWidth="2.5" strokeDasharray="4 2" />
    <line x1="56" y1="138" x2="108" y2="138" stroke="#8B5CF6" strokeOpacity="0.3" strokeWidth="2.5" strokeDasharray="2 4" />
    <line x1="56" y1="156" x2="92" y2="156" stroke="#8B5CF6" strokeOpacity="0.3" strokeWidth="2.5" strokeDasharray="3 3" />
    {/* Central Ultrasonic Purification Beam */}
    <line x1="120" y1="55" x2="120" y2="185" stroke="url(#scrubBeam)" strokeWidth="3" />
    <circle cx="120" cy="90" r="5" fill="#C4B5FD" />
    <circle cx="120" cy="120" r="6" fill="#FFFFFF" />
    <circle cx="120" cy="150" r="5" fill="#C4B5FD" />
    {/* Right Side : Clean, Organic Humanized Typography */}
    <line x1="135" y1="90" x2="182" y2="90" stroke="#8B5CF6" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="135" y1="108" x2="175" y2="108" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
    <line x1="135" y1="126" x2="184" y2="126" stroke="#8B5CF6" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
    <line x1="135" y1="144" x2="168" y2="144" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
    <line x1="135" y1="162" x2="178" y2="162" stroke="#8B5CF6" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
    {/* Sparkling 4-Point Polish Star */}
    <path d="M175 70L177 75L182 77L177 79L175 84L173 79L168 77L173 75Z" fill="#C4B5FD" />
    <path d="M152 64L153 67L156 68L153 69L152 72L151 69L148 68L151 67Z" fill="#8B5CF6" />
  </svg>
);

// 4. DIFF CHECKER : Split-Pane Git Comparison Window
export const DiffCheckerGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="diffGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#6366F1" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#diffGlow)" />
    {/* Terminal Code Window */}
    <rect x="45" y="55" width="150" height="130" rx="16" fill="currentColor" fillOpacity="0.04" stroke="#6366F1" strokeOpacity="0.35" strokeWidth="1.5" />
    {/* Titlebar with Mac dots */}
    <path d="M45 74C45 65.1634 52.1634 58 61 58H179C187.837 58 195 65.1634 195 74V78H45V74Z" fill="currentColor" fillOpacity="0.05" />
    <circle cx="60" cy="68" r="3" fill="#EF4444" fillOpacity="0.8" />
    <circle cx="70" cy="68" r="3" fill="#F59E0B" fillOpacity="0.8" />
    <circle cx="80" cy="68" r="3" fill="#10B981" fillOpacity="0.8" />
    <text x="120" y="71" textAnchor="middle" fill="currentColor" fillOpacity="0.5" fontSize="8" fontFamily="monospace">diff --git v1 v2</text>
    {/* Split Spine */}
    <line x1="120" y1="78" x2="120" y2="185" stroke="#6366F1" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="3 3" />
    {/* Left Pane : Deletions (Red) */}
    <rect x="48" y="92" width="69" height="16" fill="#EF4444" fillOpacity="0.15" />
    <text x="53" y="104" fill="#EF4444" fontSize="11" fontFamily="monospace" fontWeight="bold">-</text>
    <line x1="62" y1="100" x2="110" y2="100" stroke="#EF4444" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
    <line x1="62" y1="122" x2="104" y2="122" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
    <rect x="48" y="136" width="69" height="16" fill="#EF4444" fillOpacity="0.15" />
    <text x="53" y="148" fill="#EF4444" fontSize="11" fontFamily="monospace" fontWeight="bold">-</text>
    <line x1="62" y1="144" x2="98" y2="144" stroke="#EF4444" strokeOpacity="0.75" strokeWidth="2" strokeLinecap="round" />
    {/* Right Pane : Insertions (Green) */}
    <rect x="123" y="92" width="69" height="16" fill="#10B981" fillOpacity="0.15" />
    <text x="128" y="104" fill="#10B981" fontSize="11" fontFamily="monospace" fontWeight="bold">+</text>
    <line x1="137" y1="100" x2="185" y2="100" stroke="#10B981" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
    <line x1="137" y1="122" x2="178" y2="122" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
    <rect x="123" y="136" width="69" height="16" fill="#10B981" fillOpacity="0.15" />
    <text x="128" y="148" fill="#10B981" fontSize="11" fontFamily="monospace" fontWeight="bold">+</text>
    <line x1="137" y1="144" x2="188" y2="144" stroke="#10B981" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
    <line x1="137" y1="164" x2="168" y2="164" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// 5. METADATA CLEANER : Holographic Privacy Shield with Strikethrough EXIF Tags
export const MetadataCleanGraphic: React.FC = () => (
  <svg viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="metaGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#0D9488" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="shieldGrad" x1="50" y1="40" x2="190" y2="200" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0D9488" stopOpacity="0.25" />
        <stop offset="1" stopColor="#14B8A6" stopOpacity="0.05" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="95" fill="url(#metaGlow)" />
    {/* Outer Defense Shield */}
    <path
      d="M120 45L185 70V125C185 165 155 195 120 205C85 195 55 165 55 125V70L120 45Z"
      fill="url(#shieldGrad)"
      stroke="#0D9488"
      strokeOpacity="0.5"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Inner Concentric Shield Core */}
    <path
      d="M120 62L170 82V125C170 155 148 178 120 186C92 178 70 155 70 125V82L120 62Z"
      stroke="#14B8A6"
      strokeOpacity="0.3"
      strokeWidth="1.2"
      strokeDasharray="4 3"
    />
    {/* Stripped Telemetry Tags (EXIF, GPS, AUTHOR) */}
    <g opacity="0.65">
      <rect x="75" y="92" width="38" height="16" rx="4" fill="#0D9488" fillOpacity="0.2" stroke="#0D9488" strokeWidth="1" />
      <text x="94" y="104" textAnchor="middle" fill="#0D9488" fontSize="8" fontFamily="monospace" fontWeight="bold">EXIF</text>
      <line x1="72" y1="100" x2="116" y2="100" stroke="#EF4444" strokeWidth="1.5" />
    </g>
    <g opacity="0.65">
      <rect x="127" y="92" width="38" height="16" rx="4" fill="#0D9488" fillOpacity="0.2" stroke="#0D9488" strokeWidth="1" />
      <text x="146" y="104" textAnchor="middle" fill="#0D9488" fontSize="8" fontFamily="monospace" fontWeight="bold">GPS</text>
      <line x1="124" y1="100" x2="168" y2="100" stroke="#EF4444" strokeWidth="1.5" />
    </g>
    {/* Central Sanitized Padlock */}
    <rect x="104" y="132" width="32" height="26" rx="6" fill="#0D9488" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1.5" />
    <path d="M110 132V124C110 118.477 114.477 114 120 114C125.523 114 130 118.477 130 124V132" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="120" cy="143" r="3" fill="#ffffff" />
    <path d="M120 146V151" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
