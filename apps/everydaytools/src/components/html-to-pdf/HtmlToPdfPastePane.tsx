import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CodeWorkspace } from '@/components/ui/code-workspace';

interface HtmlToPdfPastePaneProps {
  htmlInput: string;
  onHtmlInputChange: (val: string) => void;
  onSubmit: () => void;
  isFr: boolean;
}

export function HtmlToPdfPastePane({
  htmlInput,
  onHtmlInputChange,
  onSubmit,
  isFr,
}: HtmlToPdfPastePaneProps) {
  const placeholder = isFr
    ? '<!DOCTYPE html>\n<html>\n<head><title>Document</title></head>\n<body>\n  <h1>Titre</h1>\n  <p>Insérez votre code HTML ici pour le compiler directement en PDF haute fidélité.</p>\n</body>\n</html>'
    : '<!DOCTYPE html>\n<html>\n<head><title>Document</title></head>\n<body>\n  <h1>Title</h1>\n  <p>Insert your HTML code here to compile directly into high-fidelity PDF.</p>\n</body>\n</html>';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
      className="space-y-4"
    >
      <CodeWorkspace
        value={htmlInput}
        onChange={onHtmlInputChange}
        mode="input"
        format="html"
        formatLabel={isFr ? 'Document HTML5' : 'HTML5 Document'}
        placeholder={placeholder}
        onSubmit={onSubmit}
        minHeight="380px"
        maxHeight="520px"
      />

      <div className="flex items-center justify-end">
        <button
          type="button"
          disabled={!htmlInput.trim()}
          onClick={onSubmit}
          className="h-11 px-6 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 font-medium text-sm transition-[background-color,transform,opacity] duration-150 disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98] flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <span>{isFr ? 'Valider et configurer' : 'Confirm and configure'}</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </motion.div>
  );
}
