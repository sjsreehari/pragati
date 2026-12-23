type Item = { str?: string; transform?: number[]; width?: number; height?: number };

/** Rebuilds lines of text from the loose fragments a PDF stores, using their positions. */
export function toLines(items: Item[]): string[] {
  const rows: { y: number; h: number; parts: { x: number; w: number; s: string }[] }[] = [];
  for (const it of items) {
    if (!it.str?.trim() || !it.transform) continue;
    const [, , , , x, y] = it.transform, h = it.height || 10;
    const row = rows.findLast((r) => Math.abs(r.y - y) < Math.max(2, Math.min(r.h, h) * 0.5));
    const part = { x, w: it.width ?? 0, s: it.str };
    if (row) row.parts.push(part); else rows.push({ y, h, parts: [part] });
  }
  return rows.sort((a, b) => b.y - a.y).map((r) => {
    let out = "", end = -Infinity;
    for (const p of r.parts.sort((a, b) => a.x - b.x)) {
      out += (out && p.x - end > r.h * 0.12 ? " " : "") + p.s;
      end = p.x + p.w;
    }
    return out.replace(/\s+/g, " ").trim();
  }).filter(Boolean);
}
