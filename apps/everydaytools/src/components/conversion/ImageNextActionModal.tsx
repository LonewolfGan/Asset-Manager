import React, { useMemo } from 'react';
import { useLocation } from 'wouter';
import { NextActionModalShell, type WorkflowActionItem } from './NextActionModalShell';
import { getActionVisual } from './workflow-action-visuals';
import { setHandoffFile } from '@/lib/file-handoff';
import { useLocale } from '@/hooks/use-locale';
import { getFollowUpActions } from '@/lib/workflow-follow-up-registry';

interface ImageNextActionModalProps {
  toolId: string;
  isOpen: boolean;
  onClose: () => void;
  resultBlob?: Blob | null;
  resultFilename?: string;
  file?: File | null;
}

/**
 * Harmonized Image Next Action Modal (< 100 LOC)
 * Fully bilingual (FR/EN) and routed through canonical localized URLs.
 */
export function ImageNextActionModal({
  toolId,
  isOpen,
  onClose,
  resultBlob,
  resultFilename,
  file,
}: ImageNextActionModalProps) {
  const [, setLocation] = useLocation();
  const { locale, isFr } = useLocale();

  const rawActions = getFollowUpActions(toolId, 'image', locale);

  const displayedActions: WorkflowActionItem[] = useMemo(() => {
    return rawActions.slice(0, 6).map((action, idx) => {
      const visual = getActionVisual(action.id);
      return {
        id: action.id,
        shortTag: action.id.replace('image-', '').toUpperCase(),
        tagColor: visual.tagColor,
        title: action.title,
        description: action.description,
        ctaText: action.ctaText,
        route: action.route,
        supportsHandoff: action.supportsHandoff,
        graphic: visual.graphic,
        accentBorder: visual.accentBorder,
        glowColor: visual.glowColor,
        tag: `0${idx + 1} // ${action.id.replace('image-', '').toUpperCase()}`,
      };
    });
  }, [rawActions]);

  const handleActionSelect = (action: WorkflowActionItem) => {
    if (action.supportsHandoff) {
      if (resultBlob && resultFilename) {
        setHandoffFile(resultBlob, resultFilename);
      } else if (file) {
        setHandoffFile(file, file.name);
      }
    }
    onClose();
    setLocation(action.route);
  };

  return (
    <NextActionModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={isFr ? 'Actions recommandées' : 'Recommended Actions'}
      subtitleMobile={isFr ? 'Sélectionnez l’étape suivante pour votre image' : 'Select next step for your image'}
      closeLabel={isFr ? 'Fermer' : 'Close'}
      actions={displayedActions}
      onSelectAction={handleActionSelect}
    />
  );
}

export default ImageNextActionModal;
