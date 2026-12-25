export default `/* Cheese Patrol: a caper comic in four inks. The drawings are in art.js.
   Nothing here animates. Everything that moves is the app doing its job. */
:root {
  --ink:#1a1018; --pink:#ff8fa3; --cheese:#ffc61a; --green:#0e4238; --red:#b3201a; --paper:#fff;
  --display:Futura,'Century Gothic','Trebuchet MS',sans-serif;
  --frame:polygon(0 7px,100% 0,calc(100% - 5px) 100%,4px calc(100% - 8px));
  --frame-line:polygon(evenodd,0 7px,100% 0,calc(100% - 5px) 100%,4px calc(100% - 8px),0 7px,5px 12px,calc(100% - 5px) 5px,calc(100% - 10px) calc(100% - 5px),9px calc(100% - 13px),5px 12px);
}
body { background:var(--pink); color:var(--ink); font:15px/1.6 'Avenir Next','Segoe UI',system-ui,sans-serif; }
#app { max-width:1120px; margin:auto; padding:26px 30px 34px; }
[hidden] { display:none !important; }
svg { display:block; overflow:visible; }

/* Masthead */
.hero { position:relative; margin:0 -30px; padding:26px 30px 6px; }
.hero::before { content:''; position:absolute; inset:-26px 0 -6px; background:radial-gradient(#ee6480 30%,transparent 33%) 0 0/11px 11px; -webkit-mask:radial-gradient(80% 100% at 0 0,#000 25%,transparent 96%); mask:radial-gradient(80% 100% at 0 0,#000 25%,transparent 96%); }
.mascot { position:relative; display:flex; flex-wrap:wrap; gap:0 34px; }
.word { flex:0 1 446px; min-width:0; width:446px; filter:drop-shadow(4px 5px 0 var(--ink)); }
.hero h1 { position:absolute; width:1px; height:1px; margin:0; overflow:hidden; clip-path:inset(50%); }
.kicker { position:absolute; top:-10px; right:30px; padding:4px 12px; background:var(--ink); color:var(--paper); font:700 11px/1.6 var(--display); letter-spacing:.12em; transform:rotate(1.5deg); }
.lede { position:relative; max-width:46em; margin:20px 0 0; font-size:17px; line-height:1.55; font-weight:500; }

/* Page */
.lesson-layout { display:grid; grid-template-columns:minmax(0,1.42fr) minmax(0,1fr); align-items:start; gap:26px; margin:24px 0 30px; }
.lesson-play,.lesson-explanation { min-width:0; }
button { padding:10px 18px; border:2.5px solid var(--ink); border-radius:20px 17px 22px 15px/17px 22px 15px 20px; background:var(--paper); color:var(--ink); font:700 15px/1.4 var(--display); cursor:pointer; }
button.primary { background:var(--ink); color:var(--cheese); }
button:hover:not(:disabled) { background:var(--cheese); color:var(--ink); }
button:disabled { background:transparent; border-style:dashed; color:#4a2f3c; cursor:default; }
button:focus-visible,summary:focus-visible { outline:3px solid var(--paper); outline-offset:0; box-shadow:0 0 0 6px var(--ink); }
summary { width:fit-content; padding:4px 0; font-weight:600; cursor:pointer; }
.fine { margin:4px 0; font-size:14px; line-height:1.55; }

/* Chapters */
.mission-chapters { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:16px; }
.mission-chapters button { display:flex; align-items:center; gap:14px; padding:10px 16px; text-align:left; line-height:1.3; }
.mission-chapters b { font-size:44px; line-height:1; font-weight:900; }
.mission-chapters small { display:block; margin-bottom:2px; font-size:12px; font-weight:600; }
.mission-chapters [aria-pressed=true] { background:var(--cheese); box-shadow:inset 0 -6px 0 var(--ink); padding-bottom:16px; }
.mission-chapters [aria-pressed=true]:focus-visible { box-shadow:inset 0 -6px 0 var(--ink),0 0 0 6px var(--ink); }
.mission-console[data-chapter="1"] .station-screen,
.mission-console[data-chapter="2"] .loader-slot,
.mission-console[data-chapter="2"] .station-controls { display:none; }

/* Comic panels */
.hangar,.flight-arena,.lesson-step { position:relative; clip-path:var(--frame); }
.hangar,.flight-arena { height:330px; overflow:hidden; background:var(--green); }
.hangar::after,.flight-arena::after,.lesson-step::after { content:''; position:absolute; inset:0; z-index:5; background:var(--ink); clip-path:var(--frame-line); pointer-events:none; }

/* Chapter 1 */
.bay,.sky { position:absolute; inset:0; width:100%; height:100%; }
.floor-marks { position:absolute; inset:auto 0 11px; display:flex; }
.floor-marks i { flex:1; text-align:center; font:900 22px/1 var(--display); }
.hangar-ship { position:absolute; left:50%; bottom:82px; width:230px; transform:translateX(-50%); }
.station-loader[data-phase=destroyed] .hangar-ship,
.station-loader[data-phase=destroyed] .hangar-door,
.station-loader[data-phase=open] .hangar-door { display:none; }
.hangar-door { position:absolute; top:0; left:0; width:50%; height:100%; overflow:hidden; }
.hangar-door:nth-of-type(3) { left:50%; }
.hangar-door svg { width:100%; height:100%; }
.hangar-sign { position:absolute; top:16px; left:50%; padding:4px 16px; border:3px solid var(--ink); background:var(--cheese); font:900 15px/1.5 var(--display); white-space:nowrap; transform:translateX(-50%) rotate(-1.5deg); }
.station-loader[data-phase=destroyed] .hangar-sign { top:38%; font-size:21px; padding:12px 24px; transform:translateX(-50%) rotate(-4deg); }
.fallen-antenna { position:absolute; left:50%; top:62px; width:220px; }
.station-status { min-height:2.9em; margin:12px 4px 4px; font-size:16px; font-weight:700; }

/* Chapter 2 */
.shop { position:absolute; left:1.5%; bottom:26px; width:20%; }
.moon { position:absolute; right:1%; bottom:26px; width:22%; }
.hungry,.flight-arena:has(.slot:empty) .happy { display:none; }
.flight-arena:has(.slot:empty) .hungry { display:inline; }
.patrol { position:absolute; left:50%; bottom:26px; width:25%; transform:translateX(-50%); }
.beam-label { position:absolute; inset:auto 0 0; z-index:1; height:28px; background:var(--ink); text-align:center; color:var(--cheese); font:700 12px/20px var(--display); letter-spacing:.06em; }
.beam-zone,.beam { position:absolute; left:42%; width:16%; top:0; bottom:104px; }
.beam-zone { background:#ff8fa324; border:dashed #ff8fa3; border-width:0 2px; }
.beam-slot { position:absolute; inset:0; pointer-events:none; }
.beam { bottom:92px; background:linear-gradient(90deg,var(--pink),#fff 35% 65%,var(--pink)); clip-path:polygon(0 0,100% 0,88% 14%,100% 26%,87% 40%,99% 55%,86% 70%,96% 84%,70% 100%,30% 100%,12% 86%,1% 70%,13% 56%,0 41%,12% 27%,1% 13%); }
.slot { position:absolute; inset:0; }
.rocket { position:absolute; left:10%; top:96px; width:18.5%; transform:translateX(-50%); }
.result { position:absolute; top:18px; left:20px; max-width:calc(100% - 40px); margin:0; }
.result,.slot:empty::before { box-sizing:border-box; padding:5px 13px; border:2.5px solid var(--ink); background:var(--cheese); color:var(--ink); font-size:14.5px; line-height:1.45; font-weight:700; }
.slot:empty::before { content:'Called off. Zero cheese delivered.'; position:absolute; top:18px; left:20px; max-width:calc(100% - 40px); }
.slot:empty::after { content:'POOF'; position:absolute; left:50%; top:84px; width:150px; height:104px; display:grid; place-items:center; background:var(--paper); color:var(--red); font:900 27px/1 var(--display); transform:translateX(-50%) rotate(-6deg); clip-path:polygon(50% 0,59% 19%,78% 5%,77% 25%,100% 26%,84% 43%,98% 62%,77% 63%,80% 90%,60% 76%,49% 100%,39% 77%,17% 92%,22% 66%,0 66%,16% 48%,2% 27%,25% 28%,24% 6%,41% 20%); }
.feedback-slot { min-height:88px; margin-top:13px; }
.flight-arena text { font-family:var(--display); }
.beam-feedback { position:relative; padding:12px 18px; border:2.5px solid var(--ink); border-radius:24px 20px 26px 18px/20px 26px 18px 24px; background:var(--paper); line-height:1.5; font-weight:500; text-wrap:pretty; }
.beam-feedback::before { content:''; position:absolute; top:-19px; left:calc(50% - 64px); width:30px; height:17px; background:var(--ink); clip-path:polygon(60% 0,0 100%,100% 100%); }
.beam-feedback::after { content:''; position:absolute; top:-13px; left:calc(50% - 59px); width:21px; height:14px; background:var(--paper); clip-path:polygon(62% 0,0 100%,100% 100%); }

.controls { display:flex; flex-wrap:wrap; align-items:center; gap:10px 12px; margin:12px 0 0; }
.controls details,.flight-game-label { flex-basis:100%; }
.flight-game-label { margin:10px 0 0; padding-top:12px; border-top:2.5px solid var(--ink); }
.controls details button { margin:8px 8px 0 0; }
.station-controls:has(#reset-station:not([hidden])) #open-station { display:none; }

/* Case file */
.lesson-step { padding:26px 26px 28px; background:var(--paper); }
.lesson-step>small { font:700 12px/1.4 var(--display); color:var(--red); }
.lesson-step h2 { margin:6px 0 14px; font:900 23px/1.22 var(--display); letter-spacing:-.01em; }
.lesson-step p { margin:14px 0 0; }
.source-excerpt { margin:0 0 14px; min-width:0; }
.lesson-step .source-link { display:block; max-width:100%; padding:0; border:0; border-radius:3px; background:none; color:var(--ink); text-align:left; text-decoration:underline; text-decoration-thickness:2px; text-underline-offset:4px; font:700 13px/1.6 ui-monospace,Menlo,Consolas,monospace; overflow-wrap:anywhere; }
.lesson-step .source-link:hover { background:var(--cheese); }
.lesson-step .source-caption { display:block; margin:3px 0 6px; font-size:11px; color:#63505b; }
.source-lines { margin:0 -8px; background:#ffeef1; border-left:5px solid var(--pink); }
.source-lines pre { margin:0; padding:12px 6px 12px 6px; font:12px/1.75 ui-monospace,Menlo,Consolas,monospace; white-space:pre-wrap; overflow-wrap:anywhere; }
.syntax-keyword { color:#a3123f; font-weight:700; } .syntax-string { color:#7a4a00; } .syntax-number { color:#7a4a00; } .syntax-comment { color:#63505b; } .syntax-name { color:#0b5244; } .syntax-punctuation { color:#4a3a44; }
.cause-chain { list-style:none; counter-reset:causes; margin:0 0 18px; padding:0; }
.cause-chain:empty { display:none; }
.cause-chain li { position:relative; counter-increment:causes; padding:0 0 10px 38px; font-weight:600; line-height:1.5; }
.cause-chain li::before { content:counter(causes); position:absolute; left:0; top:-2px; z-index:1; width:23px; height:23px; display:grid; place-items:center; border:2.5px solid var(--ink); border-radius:52% 48% 55% 45%; background:var(--cheese); font:900 13px/1 var(--display); }
.cause-chain li:not(:last-child)::after { content:''; position:absolute; left:12.5px; top:22px; bottom:0; border-left:2.5px solid var(--ink); }
.source-missing { font-weight:600; }
.story { margin:14px 6px 0 14px; padding:9px 15px; border:2.5px solid var(--ink); background:var(--cheese); font-weight:600; transform:rotate(-.7deg); }

/* Inspector */
.proof { padding-top:16px; border-top:2.5px solid var(--ink); }
.proof>summary { font:700 17px/1.5 var(--display); }
.proof ol { list-style:none; margin:16px 0 0; padding:0; }
.proof li { margin:0 0 5px; padding:7px 12px; background:#ffd9e0; font-size:14px; }
.proof li[data-result=pass] { background:var(--green); color:#fff; }
.proof li[data-result=fail] { background:var(--red); color:#fff; }
.retired-flight { margin:18px 0; }
.retired-flight>small { display:block; margin-bottom:8px; font-weight:600; }
.retired-flight .rocket { opacity:.55; }
.object-board { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:18px 0; }
.object-board section { padding:14px 18px; border:2.5px solid var(--ink); background:var(--paper); }
.object-board h3 { margin:0 0 4px; font:700 15px/1.4 var(--display); }
.object-board strong { font:900 20px/1.4 var(--display); }
.object-board p { margin:2px 0 0; font-size:14px; }

@media(max-width:800px) {
  .lesson-layout { grid-template-columns:minmax(0,1fr); }
}
@media(max-width:480px) {
  #app { padding:20px 16px 26px; }
  .hero { margin:0 -16px; padding:26px 16px 4px; }
  .hero::before { inset:-20px 0 -4px; }
  .kicker { right:16px; }
  .lede { font-size:16px; }
  .mission-chapters { grid-template-columns:minmax(0,1fr); }
  .mission-chapters b { font-size:34px; }
  .hangar,.flight-arena { height:290px; }
  .hangar-ship { bottom:70px; width:170px; }
  .fallen-antenna { width:min(38%,190px); }
  .station-loader[data-phase=destroyed] .hangar-sign { padding:9px 14px; font-size:16px; }
  .rocket { top:108px; width:19%; }
  .shop { width:24%; } .moon { width:27%; } .patrol { width:36%; }
  .beam-zone { bottom:96px; } .beam { bottom:86px; }
  .result,.slot:empty::before { top:15px; left:14px; max-width:calc(100% - 28px); font-size:13.5px; }
  .slot:empty::after { width:124px; height:88px; font-size:22px; }
  .feedback-slot { min-height:134px; }
  .source-lines pre,.lesson-step .source-link { font-size:11.5px; }
  .lesson-step { padding:22px 18px 24px; }
}
@media(max-width:400px) { .object-board { grid-template-columns:1fr; } }
`;
