/** RNG theo khoá: kết quả chỉ phụ thuộc seed + khoá, không phụ thuộc thứ tự gọi hay FPS. */
export function hash(...parts: (string | number)[]): number {
  let h = 2166136261;
  const s = parts.join('|');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return h >>> 0;
}
export const rnd = (...k: (string | number)[]) => hash(...k) / 4294967296;
export const rint = (n: number, ...k: (string | number)[]) => Math.floor(rnd(...k) * n);
export const pick = <T>(a: readonly T[], ...k: (string | number)[]): T => a[rint(a.length, ...k)];
export const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export function weighted<T>(a: readonly T[], w: (x: T) => number, ...k: (string | number)[]): T | undefined {
  const ws = a.map((x) => Math.max(0, w(x))); const sum = ws.reduce((x, y) => x + y, 0);
  if (sum <= 0) return undefined;
  let r = rnd(...k) * sum;
  for (let i = 0; i < a.length; i++) { r -= ws[i]; if (r < 0) return a[i]; }
  return a[a.length - 1];
}
