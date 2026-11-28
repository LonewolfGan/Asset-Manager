import React, { useMemo } from 'react';
import CodeMirror, {
  Extension,
  oneDark,
  GutterMarker,
  lineNumberMarkers,
  RangeSetBuilder,
  Decoration,
} from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';
import { json } from '@codemirror/lang-json';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { javascript } from '@codemirror/lang-javascript';
import { markdown } from '@codemirror/lang-markdown';
import { useTheme } from '@/hooks/use-theme';

class ErrorLineGutterMarker extends GutterMarker {
  elementClass = 'cm-error-gutter-marker';
}
const errorMarker = new ErrorLineGutterMarker();

const errorLineDeco = Decoration.line({
  attributes: { class: 'cm-error-line' },
});

export type CodeEditorLanguage =
  | 'json'
  | 'css'
  | 'html'
  | 'javascript'
  | 'typescript'
  | 'markdown'
  | 'text';

export interface StudioCodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language?: CodeEditorLanguage;
  readOnly?: boolean;
  wordWrap?: boolean;
  placeholder?: string;
  className?: string;
  height?: string;
  minHeight?: string;
  maxHeight?: string;
  autoFocus?: boolean;
  theme?: 'dark' | 'light';
  errorLine?: number;
}

export const StudioCodeEditor: React.FC<StudioCodeEditorProps> = ({
  value,
  onChange,
  language = 'text',
  readOnly = false,
  wordWrap = false,
  placeholder,
  className = '',
  height = '100%',
  minHeight = '100%',
  maxHeight = '100%',
  autoFocus = false,
  theme: propTheme,
  errorLine,
}) => {
  const { theme: appTheme } = useTheme();
  const effectiveTheme = propTheme || appTheme;
  const isDark = effectiveTheme === 'dark';

  const studioTheme = useMemo(() => {
    return EditorView.theme(
      {
        '&': {
          height: '100% !important',
          maxHeight: '100% !important',
          position: 'absolute !important',
          top: '0 !important',
          bottom: '0 !important',
          left: '0 !important',
          right: '0 !important',
          backgroundColor: 'transparent !important',
          color: isDark ? '#f4f4f5' : '#18181b',
          fontSize: '12px',
          fontFamily:
            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
        },
        '&.cm-focused': {
          outline: 'none',
        },
        '.cm-scroller': {
          height: '100% !important',
          maxHeight: '100% !important',
          overflow: 'auto !important',
          fontFamily: 'inherit',
          lineHeight: '1.625',
        },
        '.cm-content': {
          padding: '12px 0 !important',
          caretColor: isDark ? '#f4f4f5' : '#18181b',
        },
        '.cm-line': {
          padding: '0 16px !important',
        },
        '.cm-gutters': {
          backgroundColor: 'transparent !important',
          color: isDark ? '#71717a' : '#a1a1aa',
          borderRight: isDark
            ? '1px solid rgba(255, 255, 255, 0.12) !important'
            : '1px solid rgba(228, 228, 231, 0.8) !important',
          paddingLeft: '4px',
          userSelect: 'none',
        },
        '.cm-lineNumbers .cm-gutterElement': {
          padding: '0 8px 0 4px',
          minWidth: '28px',
          textAlign: 'right',
        },
        '.cm-lineNumbers .cm-gutterElement.cm-error-gutter-marker': {
          color: '#f43f5e !important',
          fontWeight: '700 !important',
          backgroundColor: isDark
            ? 'rgba(244, 63, 94, 0.15) !important'
            : 'rgba(244, 63, 94, 0.1) !important',
          borderRadius: '2px',
        },
        '.cm-line.cm-error-line': {
          backgroundColor: isDark
            ? 'rgba(244, 63, 94, 0.08) !important'
            : 'rgba(244, 63, 94, 0.05) !important',
        },
        '.cm-activeLine': {
          backgroundColor: isDark
            ? 'rgba(255, 255, 255, 0.04) !important'
            : 'rgba(0, 0, 0, 0.03) !important',
        },
        '.cm-activeLineGutter': {
          backgroundColor: isDark
            ? 'rgba(255, 255, 255, 0.04) !important'
            : 'rgba(0, 0, 0, 0.03) !important',
          color: isDark ? '#f4f4f5 !important' : '#18181b !important',
          fontWeight: '600',
        },
        '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, ::selection': {
          backgroundColor: isDark
            ? 'rgba(255, 255, 255, 0.18) !important'
            : 'rgba(0, 0, 0, 0.10) !important',
        },
        '.cm-selectionMatch': {
          backgroundColor: isDark
            ? 'rgba(255, 255, 255, 0.10) !important'
            : 'rgba(0, 0, 0, 0.06) !important',
        },
        '.cm-cursor, &.cm-focused .cm-cursor': {
          borderLeftColor: isDark ? '#f4f4f5 !important' : '#18181b !important',
        },
        '.cm-placeholder': {
          color: isDark ? '#71717a' : '#a1a1aa',
          fontStyle: 'normal',
        },
      },
      { dark: isDark }
    );
  }, [isDark]);

  const extensions = useMemo(() => {
    const list: Extension[] = [];

    if (isDark) {
      list.push(oneDark);
    }
    list.push(studioTheme);

    if (wordWrap) {
      list.push(EditorView.lineWrapping);
    }

    switch (language) {
      case 'json':
        list.push(json());
        break;
      case 'css':
        list.push(css());
        break;
      case 'html':
        list.push(html());
        break;
      case 'javascript':
        list.push(javascript({ jsx: true }));
        break;
      case 'typescript':
        list.push(javascript({ jsx: true, typescript: true }));
        break;
      case 'markdown':
        list.push(markdown());
        break;
      default:
        break;
    }

    if (errorLine && errorLine >= 1) {
      list.push(
        lineNumberMarkers.compute(['doc'], (state) => {
          const builder = new RangeSetBuilder<GutterMarker>();
          if (errorLine <= state.doc.lines) {
            const line = state.doc.line(errorLine);
            builder.add(line.from, line.from, errorMarker);
          }
          return builder.finish();
        })
      );
      list.push(
        EditorView.decorations.compute(['doc'], (state) => {
          const builder = new RangeSetBuilder<Decoration>();
          if (errorLine <= state.doc.lines) {
            const line = state.doc.line(errorLine);
            builder.add(line.from, line.from, errorLineDeco);
          }
          return builder.finish();
        })
      );
    }

    return list;
  }, [language, wordWrap, isDark, studioTheme, errorLine]);

  return (
    <div
      data-testid="studio-code-editor"
      data-error-line={errorLine || undefined}
      className={`relative w-full h-full min-h-0 flex-1 overflow-hidden ${className || ''}`}
    >
      <CodeMirror
        value={value}
        height={height}
        minHeight={minHeight}
        maxHeight={maxHeight}
        theme={isDark ? 'dark' : 'light'}
        editable={!readOnly}
        readOnly={readOnly}
        placeholder={placeholder}
        autoFocus={autoFocus}
        extensions={extensions}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          dropCursor: false,
          allowMultipleSelections: false,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: false,
          highlightActiveLine: !readOnly,
          highlightActiveLineGutter: !readOnly,
        }}
        className="absolute inset-0 w-full h-full min-h-0 overflow-hidden font-mono text-xs"
      />
    </div>
  );
};
