import type React from 'react';

export interface DocumentPageItem {
  id: string | number;
  pageNumber: number;
  dataUrl?: string;
  thumbnailUrl?: string;
  rotation?: number;
  rotationDeg?: number;
  isSelected?: boolean;
  selected?: boolean;
  isRotated?: boolean;
  isExcluded?: boolean;
  orderIndex?: number;
  badge?: string;
}

export interface DocumentPageGridProps {
  pages: DocumentPageItem[];
  selectedCount?: number;
  isLoading?: boolean;
  loadingMessage?: string;
  loadingProgress?: { current: number; total: number };
  isFr?: boolean;
  emptyMessage?: string;
  onSelectAll?: () => void;
  onClearSelection?: () => void;
  onSelectOdd?: () => void;
  onSelectEven?: () => void;
  headerSlot?: React.ReactNode;
  renderPageCard?: (page: DocumentPageItem, index: number) => React.ReactNode;
  className?: string;
  gridRef?: React.Ref<HTMLDivElement>;
  onPointerDownGrid?: (e: React.PointerEvent) => void;
}

export interface ActiveFileMeta {
  name: string;
  size?: number | string;
  onRemove: () => void;
  removeLabel?: string;
}

export interface UploadTriggerMeta {
  onFileSelect: (file: File) => void;
  accept?: string;
  label?: string;
  tooltipLabel?: string;
  disabled?: boolean;
}

export interface WrapToggleMeta {
  wrapped: boolean;
  onToggle: (wrapped: boolean) => void;
  label?: string;
  activeLabel?: string;
}

export interface CopyActionMeta {
  text: string;
  label?: string;
  onCopy?: () => void;
}

export interface DownloadActionMeta {
  onDownload: () => void;
  label?: string;
  filename?: string;
  extension?: string;
}

export interface StudioMobileTabsProps {
  activeTab: 'source' | 'output';
  onTabChange: (tab: 'source' | 'output') => void;
  sourceLabel?: string;
  outputLabel?: string;
  sourceBadge?: string | number;
  outputBadge?: string | number;
  isFr?: boolean;
  className?: string;
}

export interface StudioWorkbenchSplitProps {
  sourceTitle?: React.ReactNode;
  sourceIcon?: React.ReactNode;
  sourceMetrics?: React.ReactNode;
  outputTitle?: React.ReactNode;
  outputIcon?: React.ReactNode;
  outputMetrics?: React.ReactNode;
  sourceMobileLabel?: string;
  outputMobileLabel?: string;
  mobileSourceLabel?: string;
  mobileOutputLabel?: string;
  sourceUpload?: UploadTriggerMeta;
  sourceActiveFile?: ActiveFileMeta | null;
  sourceWrap?: WrapToggleMeta;
  outputWrap?: WrapToggleMeta;
  outputCopy?: CopyActionMeta;
  outputDownload?: DownloadActionMeta;
  sourceActions?: React.ReactNode;
  outputActions?: React.ReactNode;
  sourceContent?: React.ReactNode;
  outputContent?: React.ReactNode;
  children?: React.ReactNode;
  isDragOver?: boolean;
  dragMessage?: string;
  onDropFile?: (file: File) => void;
  onDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave?: (e: React.DragEvent<HTMLDivElement>) => void;
  isProcessing?: boolean;
  processingMessage?: string;
  height?: number;
  mobileLayout?: 'tabs' | 'stack';
  desktopLayout?: 'split' | 'source' | 'output';
  footerSlot?: React.ReactNode;
  className?: string;
  isFr?: boolean;
}
