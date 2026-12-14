<template>
<footer class="kd-footer">
 <canvas ref="field" class="kd-field" aria-hidden="true"></canvas>
 <div class="kd-inner">
  <div class="kd-top">
   <h2 class="kd-head">Give your <b>customers</b><br>the help they<br>came for</h2>
   <a class="kd-cta" href="#">Book a demo</a>
  </div>
  <nav class="kd-cols" aria-label="Footer">
   <div><h4>Platform</h4><ul><li><a href="#">Live chat</a></li><li><a href="#">Voice &amp; video</a></li><li><a href="#">Task queues</a></li><li><a href="#">Call handling</a></li><li><a href="#">Email inbox</a></li></ul></div>
   <div><h4>Product</h4><ul><li><a href="#">Chat support</a></li><li><a href="#">Callbacks</a></li><li><a href="#">Workflows</a></li><li><a href="#">Routing</a></li><li><a href="#">Messages</a></li></ul></div>
   <div><h4>Help center</h4><ul><li><a href="#">Getting started</a></li><li><a href="#">Guides</a></li><li><a href="#">API docs</a></li><li><a href="#">Status</a></li><li><a href="#">Contact</a></li></ul></div>
   <div><h4>Company</h4><ul><li><a href="#">About</a></li><li><a href="#">Careers</a></li><li><a href="#">Customers</a></li><li><a href="#">Privacy</a></li><li><a href="#">Terms</a></li></ul></div>
  </nav>
  <div class="kd-base">© 2026 Kindred. All rights reserved.</div>
 </div>
</footer>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { startKindredField } from './kindred/kindred-field.js';

const field = ref(null);
let stop = null;
onMounted(() => { stop = startKindredField(field.value); });
onBeforeUnmount(() => stop && stop());
</script>

<style>
/* Fonts: JetBrains Mono 400/500 and Inter 400/500 from Google Fonts. */

.kd-footer{--bg:#0e0e0e;--ink:#fcfcfc;--dim:#8a8a8a;--label:#8c8c8c;--rule:#2a2a2a}
*{box-sizing:border-box;margin:0;padding:0}
.kd-footer{position:relative;overflow:hidden;background:var(--bg)}
.kd-footer::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.07;
 background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.kd-field{display:block;width:100%;aspect-ratio:1376/700;cursor:crosshair}
.kd-inner{position:relative;z-index:1;max-width:1100px;margin:-7% auto 0;padding:0 48px}
.kd-top{display:flex;justify-content:space-between;align-items:flex-start;gap:32px}
.kd-head{font-family:"JetBrains Mono",monospace;font-weight:400;font-size:clamp(28px,3.6vw,46px);line-height:1.22;letter-spacing:-.02em;color:var(--dim);max-width:560px}
.kd-head b{font-weight:500;color:var(--ink)}
.kd-cta{flex:none;background:var(--ink);color:#121317;font:500 15px Inter,sans-serif;padding:13px 18px;border:0;text-decoration:none;transition:background .2s}
.kd-cta:hover{background:#d9d9d9}
.kd-cta:focus-visible,.kd-cols a:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.kd-cols{display:grid;grid-template-columns:repeat(4,1fr);gap:32px;margin-top:96px}
.kd-cols h4{font:500 12px "JetBrains Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--label);margin-bottom:18px}
.kd-cols ul{list-style:none;display:grid;gap:14px}
.kd-cols a{color:var(--ink);font-size:14px;text-decoration:none;opacity:.92}
.kd-cols a:hover{opacity:1;text-decoration:underline;text-underline-offset:4px}
.kd-base{margin-top:88px;padding:28px 0 36px;border-top:1px solid var(--rule);font:500 12px Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:var(--label)}
@media (max-width:760px){.kd-top{flex-direction:column}.kd-cols{grid-template-columns:repeat(2,1fr);margin-top:56px}.kd-inner{padding:0 24px}}

</style>
