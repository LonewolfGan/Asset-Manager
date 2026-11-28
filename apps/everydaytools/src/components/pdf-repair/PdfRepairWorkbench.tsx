import React from 'react';
import { motion } from 'framer-motion';
import { StudioCommandBar, StudioActionDock } from '@workspace/ui';
import { getFileFormatIcon } from '@/lib/file-format-icon';
import { PdfRepairDiagnostics } from './PdfRepairDiagnostics';

export interface PdfRepairWorkflow {
  file: File | null;
  isProcessing: boolean;
  handleReset: () => void;
  handleRepair: () => void;
  [key: string]: unknown;
}

interface PdfRepairWorkbenchProps {
  workflow: PdfRepairWorkflow;
  isFr: boolean;
  repairBtnLabel?: string;
  repairingLabel?: string;
  onOpenMoreActions?: () => void;
}

export function PdfRepairWorkbench({
  workflow,
  isFr,
  repairBtnLabel,
  repairingLabel,
  onOpenMoreActions,
}: PdfRepairWorkbenchProps) {
  const { file, isProcessing, handleReset, handleRepair } = workflow;

  if (!file) return null;

  return (
    <motion.div
      key="staging-scene"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
      className="w-full py-4 sm:py-8 flex flex-col max-w-4xl mx-auto"
    >
      <StudioCommandBar
        meta={{
          name: file.name,
          size: file.size,
          icon: getFileFormatIcon(file.name),
        }}
        onReset={handleReset}
        resetLabel={isFr ? 'Changer de document' : 'Change document'}
        actionSlot={
          <StudioActionDock
            primaryLabel={repairBtnLabel ?? (isFr ? 'Réparer et télécharger' : 'Repair & Download')}
            processingLabel={repairingLabel ?? (isFr ? 'Réparation en cours...' : 'Repairing...')}
            isProcessing={isProcessing}
            disabled={isProcessing}
            onPrimaryClick={() => {
              void handleRepair();
            }}
            moreActionsLabel={isFr ? "Plus d'actions" : 'More actions'}
            onMoreActionsClick={onOpenMoreActions}
          />
        }
      />

      <PdfRepairDiagnostics
        isProcessing={isProcessing}
        isFr={isFr}
      />
    </motion.div>
  );
}
