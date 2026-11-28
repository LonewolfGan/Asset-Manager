import { useMemo } from 'react';
import { useLocation } from 'wouter';
import { NextActionModalShell, type WorkflowActionItem } from './NextActionModalShell';
import { getActionVisual } from './workflow-action-visuals';
import { setHandoffFile } from '@/lib/file-handoff';
import { useLocale } from '@/hooks/use-locale';
import {
  getFollowUpActions,
  type FollowUpFormatCategory,
} from '@/lib/workflow-follow-up-registry';

export interface DocumentNextActionModalProps {
  toolId: string;
  isOpen: boolean;
  onClose: () => void;
  resultBlob?: Blob | null;
  resultFilename?: string;
  file?: File | null;
  formatType?: 'docx' | 'xlsx' | 'csv' | 'json' | 'md' | 'pptx' | 'txt' | 'html' | 'epub' | 'odt' | 'rtf';
}

/**
 * Harmonized Document Next Action Modal (< 100 LOC)
 * Connects to the centralized Workflow Follow-Up Registry (SSOT)
 * with authentic artworks, specific color themes, and canonical URLs.
 */
export function DocumentNextActionModal({
  toolId,
  isOpen,
  onClose,
  resultBlob,
  resultFilename,
  file,
  formatType = 'docx',
}: DocumentNextActionModalProps) {
  const [, setLocation] = useLocation();
  const { locale, isFr } = useLocale();

  const category: FollowUpFormatCategory = formatType ?? 'docx';

  const rawActions = getFollowUpActions(toolId, category, locale);

  const displayedActions: WorkflowActionItem[] = useMemo(() => {
    return rawActions.map((action, idx) => {
      const visual = getActionVisual(action.id);
      return {
        id: action.id,
        shortTag: action.id.toUpperCase(),
        tagColor: visual.tagColor,
        title: action.title,
        description: action.description,
        ctaText: action.ctaText,
        route: action.route,
        supportsHandoff: action.supportsHandoff,
        graphic: visual.graphic,
        accentBorder: visual.accentBorder,
        glowColor: visual.glowColor,
        tag: `0${idx + 1} // ${action.id.toUpperCase()}`,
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

export default DocumentNextActionModal;
