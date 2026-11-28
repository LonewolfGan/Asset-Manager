import { marked } from 'marked';
import {
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ExternalHyperlink,
  AlignmentType,
  BorderStyle,
} from 'docx';
import type { MarkdownToDocxOptions } from './markdown-to-docx-handler.js';

const headingMap: Record<number, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = {
  1: HeadingLevel.HEADING_1,
  2: HeadingLevel.HEADING_2,
  3: HeadingLevel.HEADING_3,
  4: HeadingLevel.HEADING_4,
  5: HeadingLevel.HEADING_5,
  6: HeadingLevel.HEADING_6,
};

export interface InlineRunOverrides {
  bold?: boolean;
  italics?: boolean;
}

export function renderInlineRuns(
  tokens: any[] = [],
  font: string,
  fontSizeHalfPt: number,
  overrides?: InlineRunOverrides
): (TextRun | ExternalHyperlink)[] {
  const runs: (TextRun | ExternalHyperlink)[] = [];
  const defaultBold = overrides?.bold ?? false;
  const defaultItalics = overrides?.italics ?? false;

  for (const token of tokens) {
    if (token.type === 'text') {
      runs.push(new TextRun({ text: token.text, bold: defaultBold, italics: defaultItalics, font, size: fontSizeHalfPt }));
    } else if (token.type === 'strong') {
      runs.push(new TextRun({ text: token.text, bold: true, italics: defaultItalics, font, size: fontSizeHalfPt }));
    } else if (token.type === 'em') {
      runs.push(new TextRun({ text: token.text, italics: true, bold: defaultBold, font, size: fontSizeHalfPt }));
    } else if (token.type === 'codespan') {
      runs.push(
        new TextRun({
          text: token.text,
          bold: defaultBold,
          italics: defaultItalics,
          font: 'Courier New',
          size: fontSizeHalfPt,
          color: '24292e',
        })
      );
    } else if (token.type === 'del') {
      runs.push(new TextRun({ text: token.text, strike: true, bold: defaultBold, italics: defaultItalics, font, size: fontSizeHalfPt }));
    } else if (token.type === 'link') {
      const linkRuns = token.tokens?.length
        ? renderInlineRuns(token.tokens, font, fontSizeHalfPt, {
            bold: defaultBold,
            italics: defaultItalics,
          })
        : [
            new TextRun({
              text: token.text || token.href,
              font,
              size: fontSizeHalfPt,
              bold: defaultBold,
              italics: defaultItalics,
              color: '0066CC',
              underline: {},
            }),
          ];
      runs.push(
        new ExternalHyperlink({
          children: linkRuns,
          link: token.href,
        })
      );
    } else if (token.text) {
      runs.push(new TextRun({ text: token.text, bold: defaultBold, italics: defaultItalics, font, size: fontSizeHalfPt }));
    }
  }

  return runs.length > 0 ? runs : [new TextRun({ text: '', bold: defaultBold, italics: defaultItalics, font, size: fontSizeHalfPt })];
}

export function compileMarkdownToDocxElements(
  markdown: string,
  options?: MarkdownToDocxOptions
): (Paragraph | Table)[] {
  const font = options?.font ?? 'Calibri';
  const fontSizeHalfPt = (options?.fontSize ?? 11) * 2;
  const tokens = marked.lexer(markdown);
  const elements: (Paragraph | Table)[] = [];

  for (const token of tokens) {
    if (token.type === 'heading') {
      elements.push(
        new Paragraph({
          heading: headingMap[token.depth] ?? HeadingLevel.HEADING_1,
          children: renderInlineRuns(token.tokens, font, fontSizeHalfPt + 4),
          spacing: { before: 180, after: 80 },
        })
      );
    } else if (token.type === 'paragraph') {
      elements.push(
        new Paragraph({
          children: renderInlineRuns(token.tokens, font, fontSizeHalfPt),
          spacing: { after: 120 },
        })
      );
    } else if (token.type === 'list') {
      const isOrdered = Boolean(token.ordered);
      token.items.forEach((item: any, idx: number) => {
        const inlineTokens = (item.tokens || []).filter((t: any) => t.type !== 'list');
        const nestedLists = (item.tokens || []).filter((t: any) => t.type === 'list');
        const tokenList = inlineTokens.length > 0 ? inlineTokens : item.tokens;

        elements.push(
          new Paragraph({
            bullet: isOrdered ? undefined : { level: 0 },
            children: isOrdered
              ? [
                  new TextRun({ text: `${idx + 1}.  `, bold: true, font, size: fontSizeHalfPt }),
                  ...renderInlineRuns(tokenList, font, fontSizeHalfPt),
                ]
              : renderInlineRuns(tokenList, font, fontSizeHalfPt),
            spacing: { after: 60 },
          })
        );

        for (const subList of nestedLists) {
          const isSubOrdered = Boolean(subList.ordered);
          subList.items.forEach((subItem: any, subIdx: number) => {
            elements.push(
              new Paragraph({
                bullet: isSubOrdered ? undefined : { level: 1 },
                indent: { left: 720 },
                children: isSubOrdered
                  ? [
                      new TextRun({ text: `${subIdx + 1}.  `, bold: true, font, size: fontSizeHalfPt }),
                      ...renderInlineRuns(subItem.tokens, font, fontSizeHalfPt),
                    ]
                  : renderInlineRuns(subItem.tokens, font, fontSizeHalfPt),
                spacing: { after: 40 },
              })
            );
          });
        }
      });
    } else if (token.type === 'table') {
      const rows: TableRow[] = [];

      // Header row
      if (token.header?.length) {
        rows.push(
          new TableRow({
            children: token.header.map(
              (cell: any) =>
                new TableCell({
                  children: [
                    new Paragraph({
                      children: renderInlineRuns(cell.tokens, font, fontSizeHalfPt, { bold: true }),
                    }),
                  ],
                })
            ),
          })
        );
      }

      // Body rows
      for (const row of token.rows || []) {
        rows.push(
          new TableRow({
            children: row.map(
              (cell: any) =>
                new TableCell({
                  children: [
                    new Paragraph({
                      children: renderInlineRuns(cell.tokens, font, fontSizeHalfPt),
                    }),
                  ],
                })
            ),
          })
        );
      }

      const hasBorders = options?.tableBorders !== false;
      const tableBorders = hasBorders
        ? {
            top: { style: BorderStyle.SINGLE, size: 4, color: 'D3D3D3' },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: 'D3D3D3' },
            left: { style: BorderStyle.SINGLE, size: 4, color: 'D3D3D3' },
            right: { style: BorderStyle.SINGLE, size: 4, color: 'D3D3D3' },
            insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'E5E5E5' },
            insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'E5E5E5' },
          }
        : {
            top: { style: BorderStyle.NONE, size: 0, color: 'auto' },
            bottom: { style: BorderStyle.NONE, size: 0, color: 'auto' },
            left: { style: BorderStyle.NONE, size: 0, color: 'auto' },
            right: { style: BorderStyle.NONE, size: 0, color: 'auto' },
            insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'auto' },
            insideVertical: { style: BorderStyle.NONE, size: 0, color: 'auto' },
          };

      elements.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows,
          borders: tableBorders,
        })
      );
    } else if (token.type === 'hr') {
      elements.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: '───', color: '888888', font, size: fontSizeHalfPt })],
          spacing: { before: 120, after: 120 },
        })
      );
    } else if (token.type === 'code') {
      elements.push(
        new Paragraph({
          children: [
            new TextRun({
              text: token.text,
              font: 'Courier New',
              size: fontSizeHalfPt - 2,
            }),
          ],
          spacing: { before: 100, after: 100 },
        })
      );
    } else if (token.type === 'blockquote') {
      const quoteTokens = token.tokens?.flatMap((t: any) => t.tokens || [t]) || [];
      elements.push(
        new Paragraph({
          children: renderInlineRuns(quoteTokens, font, fontSizeHalfPt, { italics: true }),
          spacing: { before: 80, after: 80 },
          indent: { left: 720 },
        })
      );
    }
  }

  if (elements.length === 0) {
    elements.push(new Paragraph({ children: [new TextRun({ text: '', font, size: fontSizeHalfPt })] }));
  }

  return elements;
}
