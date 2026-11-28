/**
 * Logic for JSON repair, recursive key sorting, and error parsing.
 */

import { jsonrepair } from 'jsonrepair';

export type ViewTab = 'code' | 'tree' | 'table';
export type IndentSize = 2 | 4 | 'tab';

export interface JsonErrorInfo {
  message: string;
  line?: number;
  column?: number;
  snippet?: string;
}

/**
 * Correction automatique déterministe des erreurs de syntaxe JSON
 * Utilise le moteur standard de machine à états `jsonrepair` avec
 * heuristiques sur les brouillons incomplets (clés sans deux-points ou sans valeur).
 */
export function autoRepairJsonString(str: string): { repaired: string; modified: boolean } {
  const original = str.trim();
  if (!original) return { repaired: '', modified: false };

  // 1. Tentative directe avec le parseur AST jsonrepair
  try {
    const repaired = jsonrepair(original);
    return { repaired, modified: repaired !== original };
  } catch {
    // 2. Gestion des sets type Python {"alpha", "beta"} convertis en tableaux valides ["alpha", "beta"]
    // Un set comporte {} sans aucun deux-points : et avec des virgules séparatrices
    try {
      if (
        original.startsWith('{') &&
        original.endsWith('}') &&
        !original.includes(':') &&
        original.includes(',')
      ) {
        const asArray = '[' + original.slice(1, -1) + ']';
        const repaired = jsonrepair(asArray);
        return { repaired, modified: repaired !== original };
      }
    } catch {}

    // 3. Gestion des brouillons d'objets incomplets (ex: {""} ou {"key"} ou {key} sans deux-points)
    try {
      let fixed = original.replace(/([{,]\s*"[^"]*")\s*(?=[,}])/g, '$1: null');
      fixed = fixed.replace(/([{,]\s*[a-zA-Z0-9_$-]+)\s*(?=[,}])/g, '$1: null');
      const repaired = jsonrepair(fixed);
      return { repaired, modified: repaired !== original };
    } catch {
      // En cas d'échec absolu sur des chaînes complètement corrompues
      return { repaired: original, modified: false };
    }
  }
}

/**
 * Détermine avec certitude si une chaîne JSON malformée peut être réparée
 * de manière valide et déterministe. Évite les faux boutons Réparer.
 */
export function canRepairJsonString(str: string): boolean {
  if (!str || !str.trim()) return false;
  const trimmed = str.trim();

  // Si c'est déjà du JSON parfaitement valide, aucune réparation nécessaire
  try {
    JSON.parse(trimmed);
    return false;
  } catch {
    // Continuer pour tester la réparabilité
  }

  // Si l'entrée ne comporte aucun délimiteur structurel JSON ({ [ " ')
  const hasJsonStructure = /[{}\[\]"']/.test(trimmed);

  try {
    const { repaired, modified } = autoRepairJsonString(trimmed);
    if (!modified || !repaired || repaired === trimmed) return false;
    const parsed = JSON.parse(repaired);

    // Si l'entrée n'avait aucune structure JSON et que le résultat est simplement une chaîne quotée
    if (!hasJsonStructure && typeof parsed === 'string') {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Tri alphabétique récursif des clés
 */
export function sortObjectKeysRecursively(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(sortObjectKeysRecursively);
  }
  if (obj !== null && typeof obj === 'object') {
    const keys = Object.keys(obj).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    );
    const sorted: Record<string, any> = {};
    for (const k of keys) {
      sorted[k] = sortObjectKeysRecursively(obj[k]);
    }
    return sorted;
  }
  return obj;
}

/**
 * Diagnostic précis de la SyntaxError JSON
 */
export function parseJsonError(err: Error, text: string, isFr: boolean): JsonErrorInfo {
  const msg = err.message;
  let line: number | undefined;
  let column: number | undefined;

  const lineColMatch = msg.match(/line (\d+)(?:,\s*|\s+)column (\d+)/i);
  if (lineColMatch) {
    line = parseInt(lineColMatch[1], 10);
    column = parseInt(lineColMatch[2], 10);
  }

  const posMatch = msg.match(/at position (\d+)/i);
  if (posMatch) {
    const pos = parseInt(posMatch[1], 10);
    const lines = text.slice(0, pos).split('\n');
    line = lines.length;
    column = lines[lines.length - 1].length + 1;
  }

  let snippet = '';
  if (line !== undefined) {
    const allLines = text.split('\n');
    const targetIdx = line - 1;
    if (targetIdx >= 0 && targetIdx < allLines.length) {
      snippet = allLines[targetIdx];
    }
  }

  return {
    message: isFr
      ? msg
          .replace('Unexpected token', 'Symbole inattendu')
          .replace('Unexpected end of JSON input', 'Fin inattendue des données JSON')
      : msg,
    line,
    column,
    snippet: snippet.trim(),
  };
}
