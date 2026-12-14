import { useEffect, useRef, useState } from 'react';
import { AP, ISO, SH, DEFAULTS, DIALS, exposure, dialLabels, dialTicks, dragTurn } from './exposure.js';
import './exposure-dials.css';

function Dial({ k, index, locked, onChange }) {
  const d = DIALS[k], c = d.size / 2, ref = useRef(null);
  const [drag, setDrag] = useState(null);           // live angle while dragging
  const idx = useRef(index); idx.current = index;
  useEffect(() => {
    let startIndex = 0;
    const el = ref.current;
    const begin = () => { startIndex = idx.current; };
    el.addEventListener('pointerdown', begin);
    const off = dragTurn(el, d.step,
      (steps, deg) => { if (locked) return; onChange(startIndex + steps); setDrag(-startIndex * d.step + deg); },
      () => setDrag(null));
    return () => { off(); el.removeEventListener('pointerdown', begin); };
  }, [locked]);
  const key = (e) => {
    if (['ArrowRight', 'ArrowUp'].includes(e.key)) { onChange(index + 1); e.preventDefault(); }
    if (['ArrowLeft', 'ArrowDown'].includes(e.key)) { onChange(index - 1); e.preventDefault(); }
  };
  const valueText = k === 'iso' ? `ISO ${ISO[index]}` : `1/${SH[index]} second`;
  return (
    <div ref={ref} className={`dial ${k}${drag !== null ? ' drag' : ''}`} tabIndex={0} role="slider" aria-label={k === 'iso' ? 'ISO' : 'Shutter speed'}
      aria-valuetext={valueText} onKeyDown={key} onWheel={(e) => onChange(index + (e.deltaY > 0 ? 1 : -1))}>
      <svg viewBox={`${-c} ${-c} ${d.size} ${d.size}`}>
        <circle className="face" r={c - 1} />
        <g className="rot" style={{ transform: `rotate(${drag ?? -index * d.step}deg)` }}>
          {dialTicks(k).map((t, i) => <line key={i} {...t} stroke="#4a4d52" strokeWidth="1" />)}
          {dialLabels(k).map((l, i) => <text key={i} x={l.x} y={l.y} transform={l.rotate} className={i === index ? 'on' : ''}>{l.text}</text>)}
        </g>
        <path className="idx" d={`M0 ${-c + 6} l-5 -9 h10z`} />
        <circle className="hub" r={d.size * 0.07} />
        <text className="lbl" y={d.size * 0.2}>{d.label}</text>
      </svg>
    </div>
  );
}

export default function ExposureDials() {
  const [s, setS] = useState({ ...DEFAULTS });
  const [mode, setMode] = useState('MATRIX');
  const [locked, setLocked] = useState(false);
  const [grid, setGrid] = useState(false);
  const [shots, setShots] = useState(36);
  const [flash, setFlash] = useState(0);
  const x = exposure(s, mode);
  const set = (k, i, n) => { if (!locked) setS((p) => ({ ...p, [k]: Math.max(0, Math.min(n - 1, i)) })); };

  return (
    <div className="cam" aria-label="Manual camera">
      <div className="vf" style={{ filter: x.filter }}>
        <div className="wall" /><div className="window" /><div className="cord" /><div className="lamp" /><div className="frame" /><div className="shelf" />
        <div key={flash} className={`flash${flash ? ' on' : ''}`} />
      </div>
      <div className="grid" hidden={!grid} />
      <div className="count" aria-live="polite">{shots}</div>
      <section className="tray">
        <div className="grab" />
        <div className="readout">
          <div className="vals">
            <button className="ap" aria-label="Aperture, tap to change" onClick={() => !locked && setS((p) => ({ ...p, ap: (p.ap + 1) % AP.length }))}>
              <b>f/{AP[s.ap]}</b><small>Aperture</small>
            </button>
            <div><b>{ISO[s.iso]}</b><small>ISO</small></div>
            <div><b>{SH[s.sh]}</b><small>Shutter</small></div>
          </div>
          <div className="row">
            <span>EV <strong>{x.ev}</strong></span>
            <span className="meter" aria-hidden="true" style={{ '--m': x.needle }}><span>-3</span><span className="ticks" /><span>+3</span><span className="needle" /></span>
            <span>MODE <strong>{mode}</strong></span>
          </div>
        </div>
        <div className="dials">
          <div className="ruler" />
          <Dial k="iso" index={s.iso} locked={locked} onChange={(i) => set('iso', i, ISO.length)} />
          <div className="link"><i /><i /></div>
          <Dial k="sh" index={s.sh} locked={locked} onChange={(i) => set('sh', i, SH.length)} />
        </div>
        <div className="controls">
          <div className="modes">
            <button aria-pressed={mode === 'MATRIX'} aria-label="Matrix metering" onClick={() => setMode('MATRIX')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M3 9h3M18 9h3M3 15h3M18 15h3"/></svg></button>
            <button aria-pressed={mode === 'SPOT'} aria-label="Spot metering" onClick={() => setMode('SPOT')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg></button>
          </div>
          <button className="shutter" aria-label="Take photo" onClick={() => { setFlash((f) => f + 1); setShots((n) => (n > 1 ? n - 1 : 36)); }} />
          <div className="sec">
            <button aria-pressed={grid} onClick={() => setGrid((g) => !g)}><i />GRID</button>
            <button onClick={() => !locked && setS({ ...DEFAULTS })}><i />RESET</button>
            <button aria-pressed={locked} onClick={() => setLocked((l) => !l)}><i />LOCK</button>
          </div>
        </div>
      </section>
    </div>
  );
}
