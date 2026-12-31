import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { TIPS } from '../src/content/tips';
it('bảng nào cũng có hướng dẫn, mẹo nào cũng được dùng', () => {
  const guide = readFileSync('src/ui/guide.tsx', 'utf8'), app = readFileSync('src/ui/App.tsx', 'utf8'), ui = guide + readFileSync('src/ui/panels.tsx', 'utf8');
  for (const k in TIPS) expect(ui.includes(`'${k}'`) || ui.includes(`k="${k}"`), k).toBe(true);
  // bảng mới trong App mà quên viết mẹo thì test này báo; các bảng dưới đây đã được hướng dẫn 8 bài hoặc bảng cha giải thích
  const free = ['work', 'sign', 'rent', 'intro', 'set', 'help']; const sheets = [...app.slice(app.indexOf('function Panel()')).matchAll(/case '(\w+)'/g)].map((m) => m[1]); expect(sheets.length).toBeGreaterThan(15);
  for (const s of sheets) if (!free.includes(s)) expect(guide, `bảng ${s} chưa có mẹo`).toContain(`case '${s}':`);
});
