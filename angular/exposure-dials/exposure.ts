/* Exposure maths and dial geometry, shared by every framework version. */
export const ISO = [100, 200, 400, 800, 1600, 3200, 6400];
export const SH = [30, 60, 125, 250, 500, 1000, 2000, 4000];   // 1/x second
export const AP = [1.4, 2, 2.8, 4, 5.6, 8];
export const SCENE = { MATRIX: 10, SPOT: 10.6 };                // the room's light, as EV100
export const DEFAULTS = { iso: 2, sh: 4, ap: 2 };
export const DIALS = {
  iso: { values: ISO, step: 45, radius: 37, size: 112, label: 'ISO' },
  sh: { values: SH, step: 36, radius: 60, size: 170, label: '1/S' },
};
export const short = (v: number) => (v >= 1000 ? v / 1000 + 'K' : String(v));

export function exposure({ iso, sh, ap }: { iso: number; sh: number; ap: number }, mode: 'MATRIX' | 'SPOT') {
  const N = AP[ap], t = 1 / SH[sh];
  const ev = Math.log2((N * N) / t) - Math.log2(ISO[iso] / 100);
  const off = Math.max(-3, Math.min(3, SCENE[mode] - ev));   // + means overexposed
  return {
    ev: ev.toFixed(1),
    needle: ((off / 3) * 3.3).toFixed(2),
    filter: `brightness(${Math.pow(2, off * 0.4).toFixed(3)}) contrast(${(1 + Math.abs(off) * 0.04).toFixed(3)}) saturate(${(1 - Math.max(0, off) * 0.12).toFixed(3)})`,
  };
}

/* Numerals around the rim, each turned to sit along the circle. */
export function dialLabels(key: 'iso' | 'sh') {
  const d = DIALS[key];
  return d.values.map((v, i) => {
    const a = ((i * d.step - 90) * Math.PI) / 180;
    const x = Math.cos(a) * d.radius, y = Math.sin(a) * d.radius;
    return { text: short(v), x, y, rotate: `rotate(${i * d.step} ${x} ${y})` };
  });
}
export function dialTicks(key: 'iso' | 'sh') {
  const c = DIALS[key].size / 2, out: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let deg = 0; deg < 360; deg += 6) {
    const a = (deg * Math.PI) / 180, r1 = c - 4, r2 = c - (deg % 30 ? 7 : 10);
    out.push({ x1: Math.cos(a) * r1, y1: Math.sin(a) * r1, x2: Math.cos(a) * r2, y2: Math.sin(a) * r2 });
  }
  return out;
}

/* Turn a dial by dragging. Angles accumulate so a long turn never wraps.
   onTurn(deltaSteps, degrees) fires on every move; onEnd() on release. */
export function dragTurn(el: HTMLElement, step: number, onTurn: (steps: number, deg: number) => void, onEnd: () => void) {
  let last: number | null = null, turned = 0;
  const ang = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI; };
  const down = (e: PointerEvent) => { el.setPointerCapture(e.pointerId); last = ang(e); turned = 0; };
  const move = (e: PointerEvent) => {
    if (last === null) return;
    const a = ang(e); let da = a - (last as number); if (da > 180) da -= 360; if (da < -180) da += 360;
    last = a; turned += da; onTurn(-Math.round(turned / step), turned);
  };
  const up = () => { if (last === null) return; last = null; onEnd(); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
}
