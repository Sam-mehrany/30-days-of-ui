<template>
  <div class="cam" aria-label="Manual camera">
    <div class="vf" :style="{ filter: x.filter }">
      <div class="wall"></div><div class="window"></div><div class="cord"></div><div class="lamp"></div><div class="frame"></div><div class="shelf"></div>
      <div :key="flash" :class="['flash', { on: flash > 0 }]"></div>
    </div>
    <div class="grid" :hidden="!grid"></div>
    <div class="count" aria-live="polite">{{ shots }}</div>
    <section class="tray">
      <div class="grab"></div>
      <div class="readout">
        <div class="vals">
          <button class="ap" aria-label="Aperture, tap to change" @click="!locked && (s.ap = (s.ap + 1) % AP.length)"><b>f/{{ AP[s.ap] }}</b><small>Aperture</small></button>
          <div><b>{{ ISO[s.iso] }}</b><small>ISO</small></div>
          <div><b>{{ SH[s.sh] }}</b><small>Shutter</small></div>
        </div>
        <div class="row">
          <span>EV <strong>{{ x.ev }}</strong></span>
          <span class="meter" aria-hidden="true" :style="{ '--m': x.needle }"><span>-3</span><span class="ticks"></span><span>+3</span><span class="needle"></span></span>
          <span>MODE <strong>{{ mode }}</strong></span>
        </div>
      </div>
      <div class="dials">
        <div class="ruler"></div>
        <div :ref="(el) => (dialEls.iso = el)" :class="['dial', 'iso', { drag: live.iso !== null }]" tabindex="0" role="slider" aria-label="ISO"
          :aria-valuetext="`ISO ${ISO[s.iso]}`" @keydown="keyTurn('iso', $event)" @wheel.prevent="set('iso', s.iso + ($event.deltaY > 0 ? 1 : -1))">
          <svg :viewBox="`${-DIALS.iso.size / 2} ${-DIALS.iso.size / 2} ${DIALS.iso.size} ${DIALS.iso.size}`">
            <circle class="face" :r="DIALS.iso.size / 2 - 1" />
            <g class="rot" :style="{ transform: `rotate(${live.iso ?? -s.iso * DIALS.iso.step}deg)` }">
              <line v-for="(t, i) in ticks.iso" :key="'t' + i" v-bind="t" stroke="#4a4d52" stroke-width="1" />
              <text v-for="(l, i) in labels.iso" :key="i" :x="l.x" :y="l.y" :transform="l.rotate" :class="{ on: i === s.iso }">{{ l.text }}</text>
            </g>
            <path class="idx" :d="`M0 ${-DIALS.iso.size / 2 + 6} l-5 -9 h10z`" />
            <circle class="hub" :r="DIALS.iso.size * 0.07" />
            <text class="lbl" :y="DIALS.iso.size * 0.2">{{ DIALS.iso.label }}</text>
          </svg>
        </div>
        <div class="link"><i></i><i></i></div>
        <div :ref="(el) => (dialEls.sh = el)" :class="['dial', 'sh', { drag: live.sh !== null }]" tabindex="0" role="slider" aria-label="Shutter speed"
          :aria-valuetext="`1/${SH[s.sh]} second`" @keydown="keyTurn('sh', $event)" @wheel.prevent="set('sh', s.sh + ($event.deltaY > 0 ? 1 : -1))">
          <svg :viewBox="`${-DIALS.sh.size / 2} ${-DIALS.sh.size / 2} ${DIALS.sh.size} ${DIALS.sh.size}`">
            <circle class="face" :r="DIALS.sh.size / 2 - 1" />
            <g class="rot" :style="{ transform: `rotate(${live.sh ?? -s.sh * DIALS.sh.step}deg)` }">
              <line v-for="(t, i) in ticks.sh" :key="'t' + i" v-bind="t" stroke="#4a4d52" stroke-width="1" />
              <text v-for="(l, i) in labels.sh" :key="i" :x="l.x" :y="l.y" :transform="l.rotate" :class="{ on: i === s.sh }">{{ l.text }}</text>
            </g>
            <path class="idx" :d="`M0 ${-DIALS.sh.size / 2 + 6} l-5 -9 h10z`" />
            <circle class="hub" :r="DIALS.sh.size * 0.07" />
            <text class="lbl" :y="DIALS.sh.size * 0.2">{{ DIALS.sh.label }}</text>
          </svg>
        </div>
      </div>
      <div class="controls">
        <div class="modes">
          <button :aria-pressed="mode === 'MATRIX'" aria-label="Matrix metering" @click="mode = 'MATRIX'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M3 9h3M18 9h3M3 15h3M18 15h3"/></svg></button>
          <button :aria-pressed="mode === 'SPOT'" aria-label="Spot metering" @click="mode = 'SPOT'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg></button>
        </div>
        <button class="shutter" aria-label="Take photo" @click="shoot"></button>
        <div class="sec">
          <button :aria-pressed="grid" @click="grid = !grid"><i></i>GRID</button>
          <button @click="!locked && Object.assign(s, DEFAULTS)"><i></i>RESET</button>
          <button :aria-pressed="locked" @click="locked = !locked"><i></i>LOCK</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { AP, ISO, SH, DEFAULTS, DIALS, exposure, dialLabels, dialTicks, dragTurn } from './exposure-dials/exposure.js';

const s = reactive({ ...DEFAULTS });
const mode = ref('MATRIX'), locked = ref(false), grid = ref(false), shots = ref(36), flash = ref(0);
const live = reactive({ iso: null, sh: null });
const dialEls = {};
const labels = { iso: dialLabels('iso'), sh: dialLabels('sh') };
const ticks = { iso: dialTicks('iso'), sh: dialTicks('sh') };
const x = computed(() => exposure(s, mode.value));

const set = (k, i) => { if (!locked.value) s[k] = Math.max(0, Math.min(DIALS[k].values.length - 1, i)); };
const keyTurn = (k, e) => {
  if (['ArrowRight', 'ArrowUp'].includes(e.key)) { set(k, s[k] + 1); e.preventDefault(); }
  if (['ArrowLeft', 'ArrowDown'].includes(e.key)) { set(k, s[k] - 1); e.preventDefault(); }
};
const shoot = () => { flash.value++; shots.value = shots.value > 1 ? shots.value - 1 : 36; };

const cleanups = [];
onMounted(() => {
  for (const k of ['iso', 'sh']) {
    const el = dialEls[k]; let start = 0;
    const begin = () => (start = s[k]);
    el.addEventListener('pointerdown', begin);
    const off = dragTurn(el, DIALS[k].step,
      (steps, deg) => { if (locked.value) return; set(k, start + steps); live[k] = -start * DIALS[k].step + deg; },
      () => (live[k] = null));
    cleanups.push(off, () => el.removeEventListener('pointerdown', begin));
  }
});
onBeforeUnmount(() => cleanups.forEach((f) => f()));
</script>

<style>
/* Fonts: JetBrains Mono 400/600/700 and Inter 400/500/600 from Google Fonts. */

.cam{font-family:Inter,system-ui,sans-serif;--tray:#05060a;--amber:#c8822e;--amber-hi:#e0a93a;--ink-a:#2a0600;--lab-a:#3d1a02;--num:#d9d3d4;--red:#e0574f;--grey:#2c3134}
.cam,.cam *{box-sizing:border-box;margin:0;padding:0}
.cam{position:relative;width:400px;height:800px;border-radius:48px;background:#000;overflow:hidden;box-shadow:0 0 0 10px #1b1c1f,0 0 0 11px #3a3b40,0 40px 80px rgba(0,0,0,.6);user-select:none;-webkit-user-select:none}
/* viewfinder */
.vf{position:absolute;inset:0 0 auto 0;height:470px;overflow:hidden;filter:brightness(var(--b,1)) contrast(var(--c,1)) saturate(var(--s,1));transition:filter .35s ease}
.vf .wall{position:absolute;inset:0;background:linear-gradient(180deg,#d9d6d2 0%,#c9c6c2 55%,#a9a5a0 100%)}
.vf .window{position:absolute;right:-20px;top:170px;width:150px;height:260px;background:linear-gradient(180deg,#f4f6f8,#e3e8ec);box-shadow:inset 0 0 0 8px #8d8f92}
.vf .window::after{content:"";position:absolute;left:0;right:0;top:120px;height:8px;background:#8d8f92}
.vf .cord{position:absolute;left:150px;top:0;width:3px;height:150px;background:#2a2a2a}
.vf .lamp{position:absolute;left:96px;top:146px;width:112px;height:100px;border-radius:46% 46% 40% 40%;
 background:radial-gradient(60% 55% at 50% 40%,#fff,#f1efea 60%,#d8d4cc);box-shadow:0 0 50px rgba(255,248,230,.65)}
.vf .lamp::before{content:"";position:absolute;inset:16px 8px;border-top:2px solid rgba(0,0,0,.08);border-bottom:2px solid rgba(0,0,0,.08);border-radius:50%}
.vf .shelf{position:absolute;left:0;top:405px;width:240px;height:10px;background:#5b4a3b}
.vf .frame{position:absolute;left:40px;top:350px;width:46px;height:55px;background:#2b2b2b;box-shadow:inset 0 0 0 5px #111}
.vf .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.vf .flash.on{animation:flash .45s ease-out}
@keyframes flash{0%{opacity:.95}100%{opacity:0}}
.grid{position:absolute;inset:0 0 auto 0;height:470px;pointer-events:none;
 background:linear-gradient(90deg,transparent calc(33.33% - .5px),rgba(255,255,255,.25) 0,rgba(255,255,255,.25) calc(33.33% + .5px),transparent 0,transparent calc(66.66% - .5px),rgba(255,255,255,.25) 0,rgba(255,255,255,.25) calc(66.66% + .5px),transparent 0),
 linear-gradient(180deg,transparent calc(33.33% - .5px),rgba(255,255,255,.25) 0,rgba(255,255,255,.25) calc(33.33% + .5px),transparent 0,transparent calc(66.66% - .5px),rgba(255,255,255,.25) 0,rgba(255,255,255,.25) calc(66.66% + .5px),transparent 0)}
.count{position:absolute;right:18px;top:20px;font:600 12px "JetBrains Mono",monospace;color:#fff;background:rgba(0,0,0,.45);padding:5px 9px;border-radius:999px}
/* tray */
.tray{position:absolute;left:0;right:0;bottom:0;height:372px;background:var(--tray);border-radius:22px 22px 0 0;padding:12px 14px 0}
.tray .grab{width:36px;height:4px;border-radius:2px;background:#3a3d42;margin:0 auto 10px}
.readout{background:var(--amber);border-radius:14px;padding:12px 14px 10px;color:var(--ink-a)}
.readout .vals{display:grid;grid-template-columns:repeat(3,1fr);text-align:center}
.readout button{background:none;border:0;color:inherit;font:inherit;cursor:pointer;border-radius:8px;padding:2px 0}
.readout button:focus-visible{outline:2px solid var(--ink-a)}
.readout b{display:block;font:700 22px/1.1 "JetBrains Mono",monospace;letter-spacing:.02em;font-variant-numeric:tabular-nums}
.readout small{display:block;font:500 12px Inter,sans-serif;color:var(--lab-a);margin-top:2px}
.readout .row{display:flex;align-items:center;justify-content:space-between;margin-top:9px;font:600 11px "JetBrains Mono",monospace;color:var(--lab-a)}
.readout .row strong{color:var(--ink-a)}
.meter{position:relative;width:132px;height:14px;display:flex;align-items:center;gap:0}
.meter .ticks{flex:1;height:10px;background:repeating-linear-gradient(90deg,var(--lab-a) 0 1.5px,transparent 1.5px 6.4px);opacity:.75}
.meter .needle{position:absolute;top:-1px;left:calc(50% + var(--m,0) * 18px);width:3px;height:16px;margin-left:-1.5px;background:var(--ink-a);border-radius:2px;transition:left .35s cubic-bezier(.3,1.4,.5,1)}
.meter span{padding:0 4px}
/* dials */
.dials{position:relative;height:178px;margin-top:4px}
.dial{position:absolute;border-radius:50%;cursor:grab;touch-action:none;outline:none}
.dial:active{cursor:grabbing}
.dial:focus-visible{box-shadow:0 0 0 2px var(--amber-hi)}
.dial.iso{left:22px;top:44px;width:112px;height:112px}
.dial.sh{right:6px;top:6px;width:170px;height:170px}
.dial svg{width:100%;height:100%;overflow:visible}
.dial .face{fill:#000;stroke:#26282c}
.dial .rot{transition:transform .35s cubic-bezier(.25,1.2,.5,1);transform-origin:0 0}
.dial.drag .rot{transition:none}
.dial .lbl,.dial text{pointer-events:none}
.dial text{fill:var(--num);font:600 11px "JetBrains Mono",monospace;text-anchor:middle;dominant-baseline:middle}
.dial text.on{fill:var(--amber-hi)}
.dial .hub{fill:#e8e4e4}
.dial .idx{fill:var(--red)}
.dial .lbl{fill:#8f9399;font:500 9px Inter,sans-serif;letter-spacing:.12em}
.link{position:absolute;left:150px;top:96px;display:flex;gap:10px}
.link i{display:block;width:12px;height:3px;border-radius:2px;background:var(--amber)}
.ruler{position:absolute;left:28px;top:8px;width:96px;height:14px;background:repeating-linear-gradient(90deg,#5c6066 0 1.5px,transparent 1.5px 7px)}
/* bottom row */
.controls{display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding:0 4px}
.modes{display:flex;gap:6px;background:#111317;border-radius:12px;padding:4px}
.modes button{width:44px;height:38px;border-radius:9px;border:0;background:transparent;color:#a7abb1;cursor:pointer;display:grid;place-items:center}
.modes button[aria-pressed="true"]{background:var(--amber-hi);color:var(--ink-a)}
.modes svg{width:20px;height:20px}
.shutter{width:64px;height:64px;border-radius:50%;border:0;background:#ece6e7;box-shadow:0 0 0 4px var(--tray),0 0 0 6px #3a3d42;cursor:pointer;transition:transform .12s}
.shutter:active,.shutter.press{transform:scale(.9)}
.sec{display:flex;gap:10px}
.sec button{display:grid;justify-items:center;gap:4px;background:none;border:0;cursor:pointer;color:#9ca0a6;font:600 9px "JetBrains Mono",monospace;letter-spacing:.06em}
.sec button i{display:block;width:30px;height:30px;border-radius:50%;background:var(--grey);box-shadow:inset 0 0 0 1px #464b50;transition:background .2s}
.sec button:hover i,.sec button[aria-pressed="true"] i{background:#4a5055}
.sec button[aria-pressed="true"]{color:var(--amber-hi)}
@media (prefers-reduced-motion:reduce){.vf,.dial .rot,.meter .needle{transition:none}.vf .flash.on{animation:none}}

</style>
