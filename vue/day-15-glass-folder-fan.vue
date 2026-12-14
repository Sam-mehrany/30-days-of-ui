<template>
  <div ref="root" class="ff" tabindex="0" @keydown="onKey" aria-label="Contract collections. Use left and right arrows to choose a folder.">
    <div class="ff-row">
      <button v-for="(d, i) in FOLDERS" :key="d.name" :ref="(el) => (folders[i] = el)" class="ff-folder"
        :aria-pressed="i === sel" :aria-label="`${d.name}, ${d.people} people`" @click="select(i)"
        :style="{ '--x': (i - (FOLDERS.length - 1) / 2) * GAP, zIndex: i }">
        <span class="tab"></span>
        <span class="body">
          <span class="docs"><i></i><i></i><i></i><i></i></span>
          <span class="meta"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.4"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M2.5 19c.6-3.6 3.2-5.6 6.5-5.6s5.9 2 6.5 5.6zM15 13.6c3 0 5.6 1.6 6.3 5.4h-4.4c-.3-2-1-3.8-1.9-5.4z"/></svg>{{ d.people }}</span>
          <span class="name">{{ d.name }}</span>
        </span>
      </button>
    </div>
    <article :key="swapKey" :class="['ff-card', { swap: swapKey > 0 }]" aria-live="polite" :style="{ '--cx': pos.x + 'px', '--cy': pos.y + 'px' }">
      <h3>{{ current.name }}</h3><p class="dates">{{ current.dates }}</p>
      <p class="pct"><span>{{ pct }}</span><small>%</small></p><p class="lbl">reviewed this quarter</p>
      <button class="go" aria-label="Open folder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      <span class="dot" aria-hidden="true"></span>
    </article>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { FOLDERS, GAP, countUp, cardPosition } from './glass-folder-fan/folders.js';

const props = defineProps({ initial: { type: Number, default: 5 } });
const sel = ref(props.initial), pct = ref(FOLDERS[props.initial].pct), pos = ref({ x: 280, y: 120 }), swapKey = ref(0);
const root = ref(null), folders = [];
const current = computed(() => FOLDERS[sel.value]);
let stopCount = () => {};

const place = () => { pos.value = cardPosition(root.value, folders[sel.value]); };
const select = (i) => { if (i >= 0 && i < FOLDERS.length) { sel.value = i; swapKey.value++; } };
const onKey = (e) => {
  if (e.key === 'ArrowRight') { select(sel.value + 1); e.preventDefault(); }
  if (e.key === 'ArrowLeft') { select(sel.value - 1); e.preventDefault(); }
};
watch(sel, (i) => {
  stopCount(); stopCount = countUp(pct.value, FOLDERS[i].pct, (v) => (pct.value = v));
  nextTick(() => setTimeout(place, 20));
});
onMounted(() => { place(); addEventListener('resize', place); });
onBeforeUnmount(() => { stopCount(); removeEventListener('resize', place); });
</script>

<style>
/* Font: Urbanist 300/400/500 from Google Fonts. */

.ff{font-family:Urbanist,system-ui,sans-serif;--bg:#121212;--ink:#15161a;--ink2:#45464b;--green:#3fca6b;--green-d:#16852f;--mint:#e4ffe9}
.ff,.ff *{box-sizing:border-box;margin:0;padding:0}
.ff{position:relative;width:860px;height:640px;perspective:1500px;outline:none}
.ff-row{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(14deg) rotateZ(-13deg) translate(30px,70px)}
.ff-folder{position:absolute;left:50%;top:50%;width:170px;height:230px;margin:-115px 0 0 -85px;border:0;cursor:pointer;
 background:none;transform-style:preserve-3d;font:inherit;color:var(--ink);
 transform:translateX(calc(var(--x)*1px)) translateY(var(--lift,0px)) translateZ(var(--z,0px)) rotateY(-46deg);
 transition:transform .7s cubic-bezier(.2,.9,.25,1.15)}
.ff-folder .body{position:absolute;inset:0;border-radius:18px;overflow:hidden;
 background:linear-gradient(165deg,rgba(244,245,248,.78),rgba(196,198,203,.52) 55%,rgba(170,172,178,.42));
 border:1px solid rgba(255,255,255,.55);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),-14px 18px 40px rgba(0,0,0,.45);
 -webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);transition:background .5s,border-color .5s,box-shadow .5s}
.ff-folder .tab{position:absolute;left:14px;top:-14px;width:74px;height:22px;border-radius:10px 10px 0 0;
 background:rgba(236,237,241,.7);border:1px solid rgba(255,255,255,.5);border-bottom:0;transition:background .5s}
.ff-folder .docs{position:absolute;left:40px;right:18px;top:20px;display:grid;gap:7px;opacity:.35}
.ff-folder .docs i{display:block;height:7px;border-radius:4px;background:currentColor}
.ff-folder .docs i:nth-child(2){width:72%}.ff-folder .docs i:nth-child(3){width:86%}.ff-folder .docs i:nth-child(4){width:54%}
.ff-folder .meta{position:absolute;right:18px;bottom:60px;display:flex;align-items:center;gap:6px;font-weight:500;font-size:15px}
.ff-folder .meta svg{width:18px;height:18px;fill:currentColor}
.ff-folder .name{position:absolute;right:16px;bottom:20px;text-align:right;font-weight:400;font-size:21px;letter-spacing:-.01em;white-space:nowrap}
.ff-folder:hover{--lift:-14px}
.ff-folder:focus-visible .body{outline:2px solid #fff;outline-offset:3px}
.ff-folder[aria-pressed="true"]{--lift:-34px;--z:30px;color:var(--mint)}
.ff-folder[aria-pressed="true"] .body{background:linear-gradient(160deg,rgba(120,240,160,.95),rgba(63,202,107,.92) 45%,rgba(22,133,47,.95));
 border-color:rgba(190,255,205,.7);box-shadow:inset 0 1px 0 rgba(220,255,228,.8),0 0 60px rgba(63,202,107,.45),-14px 18px 40px rgba(0,0,0,.5)}
.ff-folder[aria-pressed="true"] .tab{background:rgba(110,230,150,.9)}
.ff-folder[aria-pressed="true"] .name,.ff-folder[aria-pressed="true"] .meta{color:#05310f}
/* stat card */
.ff-card{position:absolute;width:300px;padding:22px 24px 22px;border-radius:22px;z-index:5;color:var(--ink);
 background:linear-gradient(180deg,rgba(250,250,252,.9),rgba(232,233,236,.86));border:1px solid rgba(255,255,255,.8);
 box-shadow:0 30px 60px rgba(0,0,0,.45),inset 0 1px 0 #fff;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);overflow:hidden;
 left:var(--cx,280px);top:var(--cy,120px);transition:left .7s cubic-bezier(.2,.9,.25,1.1),top .7s cubic-bezier(.2,.9,.25,1.1)}
.ff-card::after{content:"";position:absolute;right:-40px;bottom:-60px;width:220px;height:160px;border-radius:50%;
 background:radial-gradient(closest-side,rgba(63,202,107,.55),rgba(63,202,107,0));pointer-events:none}
.ff-card h3{font-weight:400;font-size:24px;letter-spacing:-.01em}
.ff-card .dates{margin-top:4px;font-size:15px;color:var(--ink2)}
.ff-card .pct{margin-top:22px;font-weight:300;font-size:64px;line-height:1;letter-spacing:-.03em;position:relative;z-index:1}
.ff-card .pct small{font-size:30px;margin-left:2px}
.ff-card .lbl{font-size:13px;color:var(--ink2);margin-top:6px;position:relative;z-index:1}
.ff-card .go{position:absolute;right:18px;top:18px;width:34px;height:34px;border-radius:50%;border:0;background:transparent;cursor:pointer;display:grid;place-items:center;color:var(--ink);transition:background .2s,transform .2s}
.ff-card .go:hover{background:rgba(0,0,0,.07);transform:translateX(2px)}
.ff-card .go svg{width:18px;height:18px}
.ff-card .dot{position:absolute;right:30px;bottom:30px;width:14px;height:14px;border-radius:50%;background:#0b0c0e;box-shadow:0 0 0 6px rgba(63,202,107,.6);z-index:1}
.ff-card.swap h3,.ff-card.swap .dates{animation:swap .45s ease}
@keyframes swap{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.ff-folder,.ff-card{transition:none}.ff-card.swap h3,.ff-card.swap .dates{animation:none}}

</style>
