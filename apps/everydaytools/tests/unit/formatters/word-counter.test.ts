import { describe, it, expect } from 'vitest';
import {
  analyzeText,
  transformTextCase,
  validateWordCounterInput,
  cleanErrorMessage,
  MAX_WORD_COUNTER_FILE_BYTES,
  MAX_WORD_COUNTER_TEXT_CHARS,
} from '../../../src/lib/word-counter-logic';

describe('word-counter-logic', () => {
  it('correctly calculates words, characters, sentences and paragraphs', () => {
    const sample = `EverydayTools is completely private. All processing is done client-side!\n\nNo server upload is needed.`;
    const res = analyzeText(sample);

    expect(res.words).toBe(14);
    expect(res.sentences).toBe(3);
    expect(res.paragraphs).toBe(2);
    expect(res.characters).toBe(101);
    expect(res.readingTimeSec).toBeGreaterThan(0);
    expect(res.speakingTimeSec).toBeGreaterThan(0);
  });

  it('handles empty input cleanly', () => {
    const res = analyzeText('   ');
    expect(res.words).toBe(0);
    expect(res.characters).toBe(0);
    expect(res.sentences).toBe(0);
    expect(res.topKeywords).toHaveLength(0);
  });

  it('extracts top keywords excluding stop words', () => {
    const text = `javascript react javascript typescript react javascript frontend web`;
    const res = analyzeText(text);

    expect(res.topKeywords[0].word).toBe('javascript');
    expect(res.topKeywords[0].count).toBe(3);
    expect(res.topKeywords[1].word).toBe('react');
    expect(res.topKeywords[1].count).toBe(2);
  });

  it('transforms case accurately', () => {
    const str = 'hello world. how are you?';
    expect(transformTextCase(str, 'upper')).toBe('HELLO WORLD. HOW ARE YOU?');
    expect(transformTextCase(str, 'title')).toBe('Hello World. How Are You?');
    expect(transformTextCase(str, 'sentence')).toBe('Hello world. How are you?');
    expect(transformTextCase('Événement Développeur Web', 'slug')).toBe('evenement-developpeur-web');
  });

  it('validates file input correctly against 50MB ceiling and 0-byte size', () => {
    const emptyFile = { name: 'empty.txt', size: 0 } as File;
    const emptyRes = validateWordCounterInput(emptyFile, true);
    expect(emptyRes.isValid).toBe(false);
    expect(emptyRes.error).toContain('vide');

    const oversizedFile = { name: 'huge.txt', size: MAX_WORD_COUNTER_FILE_BYTES + 1 } as File;
    const overRes = validateWordCounterInput(oversizedFile, false);
    expect(overRes.isValid).toBe(false);
    expect(overRes.error).toContain('50MB');

    const validFile = { name: 'doc.txt', size: 1024 } as File;
    const validRes = validateWordCounterInput(validFile, true);
    expect(validRes.isValid).toBe(true);
  });

  it('validates text length against 50M character ceiling', () => {
    const hugeText = { length: MAX_WORD_COUNTER_TEXT_CHARS + 1 } as string;
    const overRes = validateWordCounterInput(hugeText, true);
    expect(overRes.isValid).toBe(false);
    expect(overRes.error).toContain('50M');

    const validRes = validateWordCounterInput('Valid small text', false);
    expect(validRes.isValid).toBe(true);
  });

  it('sanitizes error messages avoiding internal path leaks', () => {
    const err = new Error('Crash at /home/user/project/api-server/secret.ts');
    const cleaned = cleanErrorMessage(err, true);
    expect(cleaned).not.toContain('/home/');
    expect(cleaned).not.toContain('api-server');
    expect(cleaned).toContain('Erreur');
  });

  it('correctly segments CJK non-spaced text using Intl.Segmenter', () => {
    // In Chinese, words are not separated by spaces
    const cjkSample = '这是一个测试。我们正在分析文本。';
    const res = analyzeText(cjkSample);
    // With Intl.Segmenter, it segments into distinct words rather than 1 word
    expect(res.words).toBeGreaterThan(1);
    expect(res.characters).toBe(16);
    expect(res.sentences).toBe(2);
  });
});
