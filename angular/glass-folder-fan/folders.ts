export const FOLDERS = [
  { name: 'Licensing', people: 3, pct: 64, dates: 'Jan 01 – Mar 31' },
  { name: 'Finance', people: 5, pct: 72, dates: 'Feb 10 – Apr 30' },
  { name: 'Corporate', people: 4, pct: 91, dates: 'Jan 01 – Mar 31' },
  { name: 'Unclaimed', people: 2, pct: 38, dates: 'Mar 01 – May 15' },
  { name: 'Training', people: 4, pct: 56, dates: 'Jan 15 – Jun 30' },
  { name: 'Compliance', people: 4, pct: 87, dates: 'Jan 01 – Mar 31' },
  { name: 'Templates', people: 2, pct: 100, dates: 'Always on' },
];
export const GAP = 96;
/* Animates a number from `from` to `to`, calling onFrame(value). Returns a cancel function. */
export function countUp(from: number, to: number, onFrame: (v: number) => void): () => void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { onFrame(to); return () => {}; }
  let raf = 0; const t0 = performance.now();
  const step = (t: number) => { const k = Math.min(1, (t - t0) / 650), e = 1 - Math.pow(1 - k, 3);
    onFrame(Math.round(from + (to - from) * e)); if (k < 1) raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
}
/* Where the stat card sits: above-left of the selected folder, kept inside the stage. */
export function cardPosition(root: HTMLElement, folder: HTMLElement) {
  const r = folder.getBoundingClientRect(), o = root.getBoundingClientRect();
  return { x: Math.max(0, Math.min(o.width - 300, r.left - o.left - 220)), y: Math.max(0, r.top - o.top - 150) };
}
