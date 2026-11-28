import { useMemo } from 'react';
import { useLocation } from 'wouter';
import { NextActionModalShell, type WorkflowActionItem } from './NextActionModalShell';
import { getActionVisual } from './workflow-action-visuals';
import { setHandoffFile } from '@/lib/file-handoff';
import { useLocale } from '@/hooks/use-locale';
import { getFollowUpActions } from '@/lib/workflow-follow-up-registry';

interface NextActionModalProps {
  toolId: string;
  isOpen: boolean;
  onClose: () => void;
  resultBlob?: Blob | null;
  resultFilename?: string;
  file?: File | null;
}

/**
 * Harmonized PDF Next Action Modal (< 100 LOC)
 * Fully bilingual (FR/EN) with authentic artworks, specific color themes, and canonical URLs.
 */
export function NextActionModal({
  toolId,
  isOpen,
  onClose,
  resultBlob,
  resultFilename,
  file,
}: NextActionModalProps) {
  const [, setLocation] = useLocation();
  const { locale, isFr } = useLocale();

  const rawActions = getFollowUpActions(toolId, 'pdf', locale);

  const displayedActions: WorkflowActionItem[] = useMemo(() => {
    return rawActions.slice(0, 6).map((action, idx) => {
      const visual = getActionVisual(action.id);
      return {
        id: action.id,
        shortTag: action.id.replace('pdf-', '').toUpperCase(),
        tagColor: visual.tagColor,
        title: action.title,
        description: action.description,
        ctaText: action.ctaText,
        route: action.route,
        supportsHandoff: action.supportsHandoff,
        graphic: visual.graphic,
        accentBorder: visual.accentBorder,
        glowColor: visual.glowColor,
        tag: `0${idx + 1} // ${action.id.replace('pdf-', '').toUpperCase()}`,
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
      closeLabel={isFr ? 'Fermer' : 'Close'}
      actions={displayedActions}
      onSelectAction={handleActionSelect}
    />
  );
}

export default NextActionModal;
