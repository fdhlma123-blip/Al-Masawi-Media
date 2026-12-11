// تطبيع النص العربي للمطابقة (يزيل التشكيل وعلامات الترقيم ويوحّد الألف والياء والتاء المربوطة)
export const normalizeText = (s: string): string =>
  s
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
