import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FOLDERS, GAP, countUp, cardPosition } from './folders.js';
import './glass-folder-fan.css';

const People = () => (<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M2.5 19c.6-3.6 3.2-5.6 6.5-5.6s5.9 2 6.5 5.6zM15 13.6c3 0 5.6 1.6 6.3 5.4h-4.4c-.3-2-1-3.8-1.9-5.4z"/></svg>);
const Arrow = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>);

export default function GlassFolderFan({ initial = 5 }) {
  const [sel, setSel] = useState(initial);
  const [pct, setPct] = useState(FOLDERS[initial].pct);
  const [pos, setPos] = useState({ x: 280, y: 120 });
  const [swapKey, setSwapKey] = useState(0);
  const root = useRef(null), folders = useRef([]), shown = useRef(pct);
  const f = FOLDERS[sel];

  useEffect(() => countUp(shown.current, f.pct, (v) => { shown.current = v; setPct(v); }), [sel]);
  useLayoutEffect(() => {
    const place = () => setPos(cardPosition(root.current, folders.current[sel]));
    const t = setTimeout(place, 20); addEventListener('resize', place);
    return () => { clearTimeout(t); removeEventListener('resize', place); };
  }, [sel]);

  const select = (i) => { if (i >= 0 && i < FOLDERS.length) { setSel(i); setSwapKey((k) => k + 1); } };
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { select(sel + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { select(sel - 1); e.preventDefault(); }
  };

  return (
    <div ref={root} className="ff" tabIndex={0} onKeyDown={onKey} aria-label="Contract collections. Use left and right arrows to choose a folder.">
      <div className="ff-row">
        {FOLDERS.map((d, i) => (
          <button key={d.name} ref={(el) => (folders.current[i] = el)} className="ff-folder" aria-pressed={i === sel}
            aria-label={`${d.name}, ${d.people} people`} onClick={() => select(i)}
            style={{ '--x': (i - (FOLDERS.length - 1) / 2) * GAP, zIndex: i }}>
            <span className="tab" />
            <span className="body">
              <span className="docs"><i /><i /><i /><i /></span>
              <span className="meta"><People />{d.people}</span>
              <span className="name">{d.name}</span>
            </span>
          </button>
        ))}
      </div>
      <article key={swapKey} className={`ff-card${swapKey ? ' swap' : ''}`} aria-live="polite" style={{ '--cx': pos.x + 'px', '--cy': pos.y + 'px' }}>
        <h3>{f.name}</h3><p className="dates">{f.dates}</p>
        <p className="pct"><span>{pct}</span><small>%</small></p><p className="lbl">reviewed this quarter</p>
        <button className="go" aria-label="Open folder"><Arrow /></button>
        <span className="dot" aria-hidden="true" />
      </article>
    </div>
  );
}
