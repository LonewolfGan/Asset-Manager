import React from 'react';
import { motion } from 'framer-motion';
import {
  Lock,
  Unlock,
  Printer,
  Copy,
  FileEdit,
  CheckCircle2,
  ShieldAlert,
  Shield,
  ShieldCheck,
  BadgeCheck,
} from 'lucide-react';
import type { PasswordStrength } from '@/lib/pdf-protect-logic';

export interface PdfProtectSecurityStageProps {
  file?: File;
  userPassword: string;
  strength: PasswordStrength | null;
  allowPrinting: boolean;
  allowCopying: boolean;
  allowModifying: boolean;
  hasOwnerPassword: boolean;
  isFr?: boolean;
}

interface StrengthTheme {
  bg: string;
  text: string;
  border: string;
  badgeBg: string;
  iconName: 'shield-alert' | 'shield' | 'shield-check' | 'badge-check';
  IconComponent: React.ComponentType<{ size?: number; className?: string; 'data-testid'?: string; 'data-icon'?: string }>;
  labelFr: string;
  labelEn: string;
}

function getStrengthTheme(strength: PasswordStrength | null): StrengthTheme {
  if (!strength) {
    return {
      bg: 'bg-zinc-100 dark:bg-zinc-800/60',
      text: 'text-zinc-400 dark:text-zinc-500',
      border: 'border-zinc-200/60 dark:border-white/5',
      badgeBg: 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border-zinc-200/60 dark:border-white/10',
      iconName: 'shield',
      IconComponent: Shield,
      labelFr: 'Aucun',
      labelEn: 'None',
    };
  }

  const label = (strength.label || '').toLowerCase();
  const color = strength.color || '';

  // 1. Strong / Fort / Très fort -> Émeraude haute sécurité avec BadgeCheck et anneau
  if (label.includes('strong') || label.includes('fort') || (!label && strength.score >= 5)) {
    return {
      bg: 'bg-emerald-500/20 dark:bg-emerald-500/25',
      text: 'text-emerald-600 dark:text-emerald-300',
      border: 'border-emerald-500/40 ring-2 ring-emerald-500/20',
      badgeBg: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-emerald-500/30',
      iconName: 'badge-check',
      IconComponent: BadgeCheck,
      labelFr: 'Fort',
      labelEn: 'Strong',
    };
  }

  // 2. Good / Bon -> Émeraude sécurité validée avec ShieldCheck (Zéro bleu)
  if (label === 'good' || label === 'bon' || (!label && strength.score === 4)) {
    return {
      bg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
      text: 'text-emerald-600 dark:text-emerald-400',
      border: 'border-emerald-500/25',
      badgeBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
      iconName: 'shield-check',
      IconComponent: ShieldCheck,
      labelFr: 'Bon',
      labelEn: 'Good',
    };
  }

  // 3. Fair / Moyen / Medium -> Ambre avec Shield basique
  if (
    label.includes('fair') ||
    label.includes('moyen') ||
    label.includes('medium') ||
    color === 'bg-amber-500' ||
    (!label && (strength.score === 2 || strength.score === 3))
  ) {
    return {
      bg: 'bg-amber-500/10 dark:bg-amber-500/15',
      text: 'text-amber-600 dark:text-amber-400',
      border: 'border-amber-500/25',
      badgeBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
      iconName: 'shield',
      IconComponent: Shield,
      labelFr: 'Moyen',
      labelEn: 'Fair',
    };
  }

  // Weak / Faible / default fallback -> Rose alerte avec ShieldAlert
  return {
    bg: 'bg-rose-500/10 dark:bg-rose-500/15',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-500/25',
    badgeBg: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
    iconName: 'shield-alert',
    IconComponent: ShieldAlert,
    labelFr: 'Faible',
    labelEn: 'Weak',
  };
}

export function PdfProtectSecurityStage({
  userPassword,
  strength,
  allowPrinting,
  allowCopying,
  allowModifying,
  hasOwnerPassword,
  isFr = true,
}: PdfProtectSecurityStageProps) {
  const hasPassword = userPassword.trim().length > 0;
  const theme = getStrengthTheme(strength);

  return (
    <div className="w-full flex flex-col space-y-6">
      {/* 1. Visualisation Centrale : La Feuille Document & Statut Cryptographique */}
      <div className="rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200/60 dark:border-white/5 p-6 sm:p-8 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[210px]">
        {/* Subtle vignette dots background - fades toward the edges to avoid rigid AI-slop framing */}
        <div
          className="absolute inset-0 pointer-events-none text-zinc-400/25 dark:text-zinc-600/30 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1.2px, transparent 0)',
            backgroundSize: '18px 18px',
          }}
        />

        <motion.div
          animate={{ scale: hasPassword ? [0.96, 1] : 1 }}
          transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
          className="relative z-10 flex flex-col items-center max-w-md"
        >
          <div
            data-testid="security-lock-icon"
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-colors duration-200 border ${
              hasPassword
                ? `${theme.bg} ${theme.text} ${theme.border} shadow-xs`
                : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-400 dark:text-zinc-500 border-zinc-200/60 dark:border-white/5'
            }`}
          >
            {hasPassword ? <Lock size={22} /> : <Unlock size={22} />}
          </div>

          <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
            {hasPassword
              ? isFr
                ? 'Document prêt pour chiffrement fort'
                : 'Document ready for strong encryption'
              : isFr
              ? 'Mot de passe d’ouverture requis'
              : 'Opening password required'}
          </h4>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {hasPassword
              ? isFr
                ? 'Le contenu et les métadonnées seront intégralement chiffrés en AES-256 avant téléchargement.'
                : 'Content and metadata will be fully encrypted in AES-256 before download.'
              : isFr
              ? 'Définissez un mot de passe dans le panneau de droite pour verrouiller l’accès au document.'
              : 'Set a password in the right panel to secure document access.'}
          </p>

          {hasPassword && strength && (
            <div
              data-testid="security-stage-strength-badge"
              className={`mt-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono border ${theme.badgeBg}`}
            >
              <theme.IconComponent
                data-testid="security-badge-icon"
                data-icon={theme.iconName}
                size={13}
                className="shrink-0"
              />
              <span className="font-medium">
                {isFr ? theme.labelFr : theme.labelEn}
              </span>
            </div>
          )}
        </motion.div>
      </div>

      {/* 2. Matrice des Restrictions en Direct */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400 px-1">
          <span className="uppercase tracking-wider">
            {isFr ? 'Statut des restrictions lecteurs' : 'Reader restrictions status'}
          </span>
          <span>{isFr ? 'Temps réel' : 'Live'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Tuile 1 : Impression */}
          <div className="p-3.5 rounded-xl bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200/60 dark:border-white/5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <Printer size={15} className="text-zinc-500 dark:text-zinc-400 shrink-0" />
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-medium ${
                  allowPrinting
                    ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500'
                }`}
              >
                {allowPrinting ? (isFr ? 'Autorisée' : 'Allowed') : isFr ? 'Bloquée' : 'Blocked'}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                {isFr ? 'Impression' : 'Printing'}
              </p>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                {allowPrinting
                  ? isFr
                    ? 'Documents imprimables'
                    : 'Printing enabled'
                  : isFr
                  ? 'Impression désactivée'
                  : 'Printing disabled'}
              </p>
            </div>
          </div>

          {/* Tuile 2 : Copie */}
          <div className="p-3.5 rounded-xl bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200/60 dark:border-white/5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <Copy size={15} className="text-zinc-500 dark:text-zinc-400 shrink-0" />
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-medium ${
                  allowCopying
                    ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500'
                }`}
              >
                {allowCopying ? (isFr ? 'Autorisée' : 'Allowed') : isFr ? 'Bloquée' : 'Blocked'}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                {isFr ? 'Copie de texte' : 'Text copying'}
              </p>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                {allowCopying
                  ? isFr
                    ? 'Extraction permise'
                    : 'Extraction allowed'
                  : isFr
                  ? 'Extraction verrouillée'
                  : 'Extraction locked'}
              </p>
            </div>
          </div>

          {/* Tuile 3 : Modification */}
          <div className="p-3.5 rounded-xl bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200/60 dark:border-white/5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <FileEdit size={15} className="text-zinc-500 dark:text-zinc-400 shrink-0" />
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-medium ${
                  allowModifying
                    ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500'
                }`}
              >
                {allowModifying ? (isFr ? 'Autorisée' : 'Allowed') : isFr ? 'Bloquée' : 'Blocked'}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                {isFr ? 'Modification' : 'Modification'}
              </p>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                {allowModifying
                  ? isFr
                    ? 'Édition permise'
                    : 'Editing allowed'
                  : isFr
                  ? 'Pages verrouillées'
                  : 'Pages locked'}
              </p>
            </div>
          </div>
        </div>

        {/* Note Master Password épurée et sans boîte */}
        {hasOwnerPassword && (
          <div
            data-testid="master-key-status"
            className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 font-mono px-1 pt-1"
          >
            <CheckCircle2 size={14} className="text-emerald-500/90 dark:text-emerald-400/90 shrink-0" />
            <span>
              {isFr
                ? 'Clé maître définie : les administrateurs pourront lever ces restrictions'
                : 'Master key configured: administrators can lift these restrictions'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
