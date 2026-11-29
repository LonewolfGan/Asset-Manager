import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeRawOcrText,
  sanitizeOcrWords,
  isDiagramOrEmptyNoise,
  type OcrWordInfo,
} from "./ocr-sanitizer.js";

describe("OCR Sanitizer (Server - TDD RED)", () => {
  it("detects diagram and empty noise", () => {
    assert.strictEqual(isDiagramOrEmptyNoise("ON\nO\n"), true);
    assert.strictEqual(isDiagramOrEmptyNoise("~\n| \n°"), true);
    assert.strictEqual(isDiagramOrEmptyNoise("(&) | 247"), true);
    assert.strictEqual(isDiagramOrEmptyNoise(""), true);
  });

  it("detects geometric 3D shape/sculpture noise with scattered micro-tokens", () => {
    const geometricNoise = `yy
2
po dl
Ce Cu >
ee 4
ee à
À
D
SiN
f
Ne
Ah é`;
    assert.strictEqual(isDiagramOrEmptyNoise(geometricNoise), true);
    assert.strictEqual(sanitizeRawOcrText(geometricNoise), "");
  });

  it("does not flag genuine text as diagram noise", () => {
    assert.strictEqual(isDiagramOrEmptyNoise("Facture N° 12345"), false);
    assert.strictEqual(
      isDiagramOrEmptyNoise("المدرسة الوطنية العليا للذكاء الاصطناعي"),
      false
    );
  });

  it("strips diagram noise to empty string", () => {
    assert.strictEqual(sanitizeRawOcrText("ON\nO\n"), "");
    assert.strictEqual(sanitizeRawOcrText("~\n| \n°"), "");
  });

  it("filters out low-confidence words", () => {
    const words: OcrWordInfo[] = [
      { text: "ON", confidence: 40 },
      { text: "O", confidence: 30 },
    ];
    assert.strictEqual(sanitizeOcrWords(words, { minWordConfidence: 55 }), "");
  });
});
