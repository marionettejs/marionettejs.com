// The station's printed mark travels with the CSS in the editor, ZIP and Pen.
const ghost = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 344 225">
 <g stroke="#211634" stroke-linecap="round" stroke-linejoin="round" stroke-width="5" fill="#fff8df">
  <path d="M14 86 47 93 27 63 78 89 44 36 10 34 30 58 5 62Z" fill="#e5ff63" stroke-width="3"/>
  <path d="M311 38q-2 22-17 24 15 1 17 23 2-22 17-23-15-2-17-24Z" fill="#fff8df" stroke-width="3"/>
  <path d="m276 22 9-13m-1 23 17-7M55 149l-18-6m21 18-19 2" fill="none" stroke-width="4"/>
  <g transform="rotate(-12 185 109)">
   <path d="M118 121C74 53 145 6 198 28q53 23 35 82" fill="none" stroke-width="19"/>
   <path d="M118 121C74 53 145 6 198 28q53 23 35 82" fill="none" stroke-width="9" stroke="#e5ff63"/>
   <rect x="92" y="72" width="39" height="60" rx="19" fill="#e5ff63"/>
   <path d="M105 104C103 17 226 4 230 100c2 58 62 85 83 53 9 60-73 69-106 44 1 14-16 19-29 2-22 21-40-2-45-27-12-12-27-33-28-68Z" fill="#211634" stroke-width="10"/>
   <path d="M105 97C103 10 226-3 230 93c2 58 62 85 83 53 9 60-73 69-106 44 1 14-16 19-29 2-22 21-40-2-45-27-12-12-27-33-28-68Z"/>
   <path d="M247 146q30 38 56 17-22 40-89 11 15 1 33-28Z" fill="#c2aff7" stroke="none"/>
   <path d="M213 150q23 4 40 17" fill="none"/>
   <path d="M124 143c-26 8-25-17-41-22-23-8-17 35 10 48 19 10 46 7 57-7"/>
   <path d="M206 139c-8-21-25-13-26 3-1 15 16 27 37 22" />
   <g fill="#211634" stroke="none">
    <ellipse cx="134" cy="87" rx="8" ry="17"/><ellipse cx="170" cy="85" rx="8" ry="17"/>
    <path d="M130 111q21 8 47-5c9 44-33 46-47 5Z"/>
   </g>
   <path d="M145 131q13-11 26-4-10 17-26 4Z" fill="#ff806c" stroke="none"/>
   <path d="m119 102 4-5m60 2 4-5m1 10 5-6" stroke-width="3" stroke="#ef674d"/>
   <rect x="204" y="73" width="44" height="63" rx="18" fill="#211634"/>
   <rect x="215" y="74" width="38" height="60" rx="18" fill="#e5ff63"/>
   <path d="M229 99v12m9-16v20" stroke-width="3"/>
  </g>
  <path d="M242 119c4 28 62 6 67-12 6-20-41-11-39 18 4 61-54 121-161 77-33-14-11-53 21-26 27 24-2 48-54 22" fill="none"/>
  <path d="m58 181 25 10-6 17-26-10Z" fill="#ff806c"/>
  <path d="m56 185-13-5m10 15-13-5" stroke-width="4"/>
  <path d="M84 12q-1 15-11 17 10 1 11 17 2-16 11-17-9-2-11-17Z" fill="#e5ff63" stroke-width="3"/>
 </g>
</svg>`;

export default `
:root { --ink:#211634; --paper:#fff8df; --lime:#e5ff63; --lilac:#c2aff7; --coral:#ff806c; }
body { margin:0; background:var(--lilac); color:var(--ink); font:16px/1.45 Arial,Helvetica,sans-serif; }
#app { max-width:1120px; padding:clamp(15px,4vw,46px); margin:auto; }
h1,h2,p,ol,pre { margin:0; }
.hero { position:relative; }
.kicker { display:none; }
.mascot { position:absolute; width:32%; aspect-ratio:344/225; right:0; top:-1vw; background:url("data:image/svg+xml,${encodeURIComponent(ghost)}") center / contain no-repeat; }
h1 { width:fit-content; text-transform:uppercase; font-size:min(7.7vw,86px); font-weight:900; line-height:1; letter-spacing:-.034em; transform:skew(-10deg) rotate(-2deg) scaleX(.92); transform-origin:0 50%; margin-left:.04em; -webkit-text-stroke:.018em; text-shadow:.04em .05em 0 var(--paper); }
h1 span { display:block; width:fit-content; padding:.1em .5em .1em .38em; color:var(--lime); background:var(--ink); font-size:.47em; letter-spacing:.015em; text-shadow:none; }
h1 span::after { content:' ///'; letter-spacing:.025em; }
.lesson-question { font-size:clamp(21px,2.5vw,28px); letter-spacing:-.04em; margin:26px 0 1px; }
.lede { width:68%; font-size:clamp(15px,1.6vw,18px); line-height:1.4; text-wrap:balance; }
.lesson-layout { margin-top:26px; }
button,input,summary { color:inherit; cursor:pointer; }
:focus-visible { outline:3px solid var(--ink); outline-offset:4px; }
#experiment>div { background:var(--paper); border:3px solid; border-radius:24px; box-shadow:0 7px var(--ink); padding:clamp(14px,2.3vw,28px); }
.receiver { display:grid; grid-template-columns:minmax(0,1.45fr) minmax(0,1fr) 17%; gap:clamp(16px,3vw,34px); align-items:center; }
.receiver::after { content:""; width:100%; aspect-ratio:1; border-radius:50%; background:radial-gradient(circle at center,var(--ink) 2.1px,transparent 2.35px) center / 8px 8px; }
.receiver .radio-display { background:var(--ink); color:var(--lime); padding:14px 18px; border-radius:14px; box-shadow:0 0 0 2px var(--paper),0 0 0 4px var(--ink); margin:4px; }
.radio-dial, .tuning, .radio-frames, .widget, .retired-radio>p, .story, .lesson-step small { font:700 14px/1.35 ui-monospace,Consolas,monospace; }
.radio-dial, .tuning, .retired-radio>p { text-transform:uppercase; letter-spacing:.05em; }
.radio-dial, .readout>div, .tuning { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:3px; }
.radio-dial span { font-size:11px; }
.radio-dial span::before { content:''; display:inline-block; background:currentColor; height:.8em; width:.8em; border-radius:50%; margin-right:.5em; }
.equalizer { display:flex; align-items:stretch; height:88px; gap:3%; padding:9px 0; }
.equalizer i { flex:1; background:currentColor; mask:repeating-linear-gradient(to bottom,black 0 5px,transparent 5px 7px); }
.radio-frames { font-size:12px; font-weight:400; }
.widget { order:-1; }
.tuning b { background:var(--ink); color:var(--paper); padding:3px 10px; }
.tuning input { appearance:none; width:100%; height:50px; margin:4px 0 10px; background:linear-gradient(var(--ink) 0 0) center / 100% 4px no-repeat,repeating-linear-gradient(90deg,var(--ink) 0 2px,transparent 2px calc((100% - 2px)/8)) center 100%/calc(100% - 20px) 10px no-repeat; }
.tuning input::-webkit-slider-thumb { appearance:none; width:22px; height:35px; background:var(--coral); border:3px solid; border-radius:5px; box-shadow:0 3px var(--ink); }
.tuning input::-moz-range-thumb { width:18px; height:30px; background:var(--coral); border:3px solid; border-radius:5px; box-shadow:0 3px var(--ink); }
#experiment button { font:bold 16px/1.2 Arial,sans-serif; padding:10px 12px; border:2px solid; border-radius:7px; min-height:46px; background:var(--paper); box-shadow:0 4px var(--ink); margin:0; }
#experiment button:hover { background:white; }
#experiment button:active { box-shadow:none; transform:translateY(4px); }
#experiment .pause-radio { width:100%; }
.pause-radio span { display:inline-block; width:1.1em; margin-right:.32em; }
.controls { margin-top:22px; padding-top:18px; border-top:2px solid; display:grid; grid-template-columns:1fr 1fr auto; gap:14px; }
.controls b { padding-right:.5em; font-family:monospace; }
#experiment #replace-widget { background:var(--lime); }
#experiment #broadcast-radio { background:var(--coral); }
#experiment .controls button:hover { filter:brightness(1.08); }
#experiment #destroy-owner { background:transparent; border:0; box-shadow:none; }
#destroy-owner::before { content:'⏻'; margin-right:.5em; font-size:18px; }
.retired-radio { display:flex; gap:18px; align-items:center; margin:22px 0 4px; background:var(--paper); border-block:2px dashed; padding:10px 16px; }
.retired-radio>p { flex:none; }
.retired-radio span { display:block; font-weight:normal; font-size:12px; }
.retired-radio .radio-display { display:flex; align-items:center; gap:12px; flex-wrap:wrap; flex:1; }
.retired-radio .equalizer { flex:auto; height:52px; padding:4px 0; order:-2; }
.story { background:var(--ink); color:var(--paper); font-weight:400; padding:12px 16px; margin:21px 0 28px; }
.story::before { content:'FM 404 / '; color:var(--lime); font-weight:bold; }
.lesson-explanation { display:flex; flex-direction:column; }
.story-slot { order:-1; }
.lesson-step { border-top:2px solid; padding-top:22px; display:grid; grid-template-columns:2fr 3fr; align-items:start; column-gap:32px; grid-template-rows:auto auto auto auto 1fr; }
.lesson-step h2 { line-height:1.12; letter-spacing:-.04em; margin:7px 0 14px; font-size:clamp(24px,3vw,34px); }
.lesson-step>small, .lesson-step h2, .cause-chain, .lesson-step>p { grid-column:1; }
.lesson-step>p { align-self:start; }
.cause-chain { list-style-type:decimal-leading-zero; margin-left:2em; padding:0; font-size:15px; }
.cause-chain:empty { display:none; }
.cause-chain:not(:empty) { margin-bottom:12px; }
.source-excerpt { grid-column:2; grid-row:1 / span 5; min-width:0; }
.source-excerpt + .source-excerpt { grid-row:6; margin-top:16px; }
.source-link { background:none; border:0; padding:4px 0; font:bold 14px/1.4 monospace; text-align:left; text-decoration:underline; text-underline-offset:4px; overflow-wrap:anywhere; }
.source-link:hover { color:#52209d; }
.lesson-step .source-caption { display:block; margin:6px 0; font-size:11px; }
.source-lines { border-left:3px solid var(--ink); padding:6px 0 6px 12px; font:13px/1.55 monospace; }
.source-lines pre { white-space:pre-wrap; overflow-wrap:anywhere; }
.syntax-keyword,.syntax-string { color:#522059; font-weight:bold; }
.syntax-comment { color:#493968; }
.proof { border-top:2px solid; padding-top:16px; margin-top:28px; }
.proof summary { font-weight:bold; }
.proof p,.proof li { margin-top:10px; }
.proof ol { padding:0; list-style:none; }
.proof li[data-result=pass] { font-weight:bold; }
.object-board { display:flex; gap:24px; flex-wrap:wrap; }
.object-board h3 { margin-bottom:0; }
@media(max-width:820px) {
  .receiver { grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); }
  .receiver::after { display:none; }
  .readout>div { flex-direction:column; align-items:start; }
}
@media(max-width:640px) {
  h1 { font-size:8.3vw; transform:skew(-10deg) rotate(-2deg) scaleX(.83); margin-top:6px; }
  .mascot { width:34%; right:-2%; top:-2.5vw; }
  .lesson-question { margin-top:max(26px,8vw); font-size:clamp(18px,6vw,24px); line-height:1.12; margin-bottom:6px; }
  .lede { width:auto; }
  .receiver { display:block; }
  .readout>div { flex-direction:row; align-items:center; }
  .equalizer { height:65px; }
  .receiver .radio-display { padding:10px 13px; }
  .tuner>div { display:flex; gap:12px; align-items:center; margin-top:14px; }
  .tuning { flex:1; min-width:0; font-size:12px; }
  .tuning input { margin:0; height:44px; }
  #experiment .pause-radio { width:auto; font-size:14px; padding-inline:8px; }
  .controls { grid-template-columns:1fr 1fr; gap:10px; padding-top:14px; margin-top:10px; }
  #experiment .controls button { padding-inline:4px; font-size:14px; }
  #experiment #destroy-owner { grid-column:1/-1; min-height:40px; padding:4px; }
  .retired-radio { display:block; padding:8px 10px; }
  .retired-radio>p { display:flex; justify-content:space-between; align-items:center; font-size:12px; }
  .retired-radio .radio-display { column-gap:8px; row-gap:0; justify-content:space-between; }
  .retired-radio .equalizer { width:100%; height:35px; }
  .story { font-size:13px; }
  .lesson-step { display:block; }
  .source-excerpt { margin-block:18px; }
}
@media(max-width:370px) {
  .retired-radio .radio-display { flex-direction:column; align-items:start; }
  .readout>div { flex-direction:column; align-items:start; }
  .pause-radio span { display:none; }
  .tuning b { padding:2px 6px; }
  .tuning { font-size:11px; letter-spacing:0; }
  .controls b { padding-right:0; }
}
@media(forced-colors:active) {
  .tuning input { appearance:auto; }
  .equalizer i { background:CanvasText; forced-color-adjust:none; }
  .mascot { display:none; }
}
`;
