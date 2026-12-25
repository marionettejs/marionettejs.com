import { html, svg } from '@mnjs/html';

// Drawings only, in four inks. Nothing here moves or knows about the app.
const ink = '#1a1018';
const cheese = '#ffc61a';
const rind = '#e29500';
const pink = '#ff8fa3';
const green = '#0e4238';
const red = '#e23a2e';

const holes = (...circles) =>
  circles.map(([x, y, r]) => svg`<ellipse cx=${x} cy=${y} rx=${r} ry=${r * 0.84} fill=${rind}/>`);

const letters = {
  C: 'M66 24Q52 2 32 5 4 9 4 52 5 97 36 96 58 95 69 74L47 61Q41 72 34 70 26 67 26 50 27 31 35 30 42 30 46 38Z',
  H: 'M5 6 27 3 28 38 46 36 45 5 67 6 65 96 45 94 46 59 28 61 29 97 6 95Z',
  E: 'M6 5 58 3 57 26 28 26 28 39 52 37 53 58 28 60 29 74 60 71 61 94 5 97Z',
  S: 'M60 24Q46 2 26 6 4 12 6 34 8 51 28 57 40 60 39 67 37 74 29 73 19 72 15 61L2 77Q12 97 32 96 61 93 61 65 61 48 40 41 27 37 28 31 30 26 36 27 42 29 44 37Z',
  P: 'M6 5 36 3Q65 5 64 35 63 65 36 66L28 66 30 96 6 97ZM28 25 28 46 36 45Q43 42 42 34 42 25 35 24Z',
  A: 'M26 4 50 5 75 95 51 97 46 78 28 79 24 96 1 94ZM33 60 43 60 38 34Z',
  T: 'M2 7 66 3 67 27 46 28 47 96 23 95 23 29 3 31Z',
  R: 'M6 5 38 4Q65 6 63 34 62 50 50 57L68 93 43 97 30 64 29 96 6 95ZM28 24 28 44 36 43Q42 40 41 33 41 25 35 24Z',
  O: 'M37 3Q72 5 71 50 70 97 36 97 3 95 4 49 5 4 37 3Z',
  L: 'M6 4 29 6 28 72 60 69 61 95 5 97Z',
};
const word = placed => placed.map(([letter, x, y, turn]) => svg`
  <path d=${letters[letter]} transform=${`translate(${x} ${y}) rotate(${turn} 35 50)`}
    fill=${cheese} fill-rule="evenodd" stroke=${ink} stroke-width="4" stroke-linejoin="round"/>`);

const mouseHead = svg`
  <circle cx="-9" cy="-13" r="9" fill="#fff"/><circle cx="-9" cy="-13" r="4" fill=${pink} stroke="none"/>
  <circle cx="9" cy="-15" r="9" fill="#fff"/><circle cx="9" cy="-15" r="4" fill=${pink} stroke="none"/>
  <path d="M-15 1Q-12-12 3-11 17-7 26 4 17 13-2 12-15 11-15 1Z" fill="#fff"/>
  <path d="M-15-2 1-3" stroke-width="4"/><circle cx="7" cy="-1" r="6" fill=${pink}/><circle cx="9" cy="-1" r="2" fill=${ink} stroke="none"/>
  <circle cx="26" cy="4" r="3" fill=${ink}/><path d="M16 7 24 13M13 8 18 16" stroke-width="1.5"/>`;

export const masthead = html`
  <svg class="word" viewBox="0 -22 446 128">
    ${word([['C', 2, 2, -4], ['H', 74, 0, 2], ['E', 148, 3, -2], ['E', 214, -1, 4], ['S', 282, 3, -3], ['E', 350, 0, 3]])}
    ${holes([19, 40, 6], [92, 78, 7], [165, 15, 5], [224, 60, 6], [317, 84, 6], [366, 47, 6])}
    <g fill="none" stroke=${ink} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(318 -1)">
      <path d="M-20 0Q-38 4-44-9-48-17-56-12"/>
      <path d="M-22 2Q-20-14-4-12 8-10 10 2Z" fill="#fff"/><path d="M-14 2-20 8M2 2 8 8"/>
      <path d="M16-3 52-18 50 3Z" fill=${cheese}/><g transform="translate(12 -8) scale(.62)">${mouseHead}</g>
    </g>
  </svg>
  <svg class="word" viewBox="0 -22 446 128">
    ${word([['P', 2, 1, 3], ['A', 70, 0, -3], ['T', 146, 2, 3], ['R', 218, 0, -3], ['O', 292, 2, 2], ['L', 372, 0, -3]])}
    ${holes([18, 78, 6], [94, 20, 5], [181, 70, 6], [231, 80, 6], [304, 66, 5], [386, 30, 6])}
    <g transform="translate(329 52)">
      <path d="M-22-6Q-22-26 0-26T22-6Q24 25 0 25T-22-6Z" fill=${ink}/>
      <path d="M-15-2Q-8-11-2 0-9 6-15-2ZM15-2Q8-11 2 0 9 6 15-2Z" fill="#fff"/>
      <circle cx="-7" cy="-1" r="2.6"/><circle cx="7" cy="-1" r="2.6"/>
    </g>
    <path d="M296 7Q304-3 312-4L317-18Q329-23 342-17L347-3Q357-1 362 8 329 16 296 7Z" fill=${green} stroke=${ink} stroke-width="4" stroke-linejoin="round"/>
    <path d="M313-3Q330 3 347-2" stroke=${pink} stroke-width="5" fill="none"/>
  </svg>`;

export const ship = html`
  <svg viewBox="0 0 130 88" fill="none" stroke=${ink} stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M28 46Q12 38 1 47 10 50 5 57 16 61 28 58Z" fill="#fff"/>
    <path d="M38 38 19 18Q42 18 56 36ZM38 66 22 85Q44 84 56 64Z" fill=${red}/>
    <path d="M28 36 116 49Q127 53 116 57L28 70Q21 53 28 36Z" fill=${cheese}/>
    <g stroke="none">${holes([45, 57, 7], [68, 53, 5], [88, 55, 4], [60, 63, 3])}</g>
    <path d="M66 38Q46 28 32 32 42 35 38 43 54 38 66 42Z" fill=${red}/>
    <g transform="translate(76 31)">${mouseHead}</g>
  </svg>`;

// The ship that has not been shown yet.
export const shipOutline = html`
  <svg viewBox="0 0 130 88" fill="none" stroke="#c4e8de" stroke-width="2" stroke-dasharray="4 4" stroke-linejoin="round">
    <path d="M28 36 19 18Q42 18 56 36L62 36Q62 28 63 25 56 15 65 10 74 6 77 14 82 5 90 10 97 18 88 24 96 26 102 35 99 42 92 46L116 49Q127 53 116 57L56 65Q44 84 22 85L31 70Q24 62 28 58 16 61 5 57 10 50 1 47 12 38 27 45Z"/>
  </svg>`;

export const wedge = html`
  <svg viewBox="0 0 130 88" fill="none" stroke=${ink} stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M18 52 74 22Q82 36 95 29 98 42 112 40L112 72 18 76Z" fill=${cheese}/><path d="M18 52 112 48"/>
    <g stroke="none">${holes([40, 65, 6], [66, 60, 4], [88, 64, 6])}</g>
    <path d="M44 22 40 10M60 14 60 2M26 34 16 26" stroke="#fff"/>
  </svg>`;

export const bang = html`
  <svg viewBox="0 0 130 88" stroke=${ink} stroke-width="3" stroke-linejoin="round">
    <path d="M65 2 76 20 98 8 95 28 126 30 104 45 122 62 94 62 94 82 73 68 58 87 50 67 24 80 32 58 4 54 28 42 10 22 40 26 42 6 58 20Z" fill="#fff"/>
    <text x="65" y="53" text-anchor="middle" fill=${red} stroke="none" font-size="25" font-weight="900">PFFT</text>
  </svg>`;

export const launchBay = html`
  <svg class="bay" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice">
    <path d="M0 0H600V300H0Z" fill=${green}/><path d="M300-30 60 262H540Z" fill="#1c6051"/><path d="M300-30 176 262H424Z" fill="#2b7a68"/>
    <path d="M0 262H600V300H0Z" fill=${pink} stroke=${ink} stroke-width="4"/>
    <path d="M206 262 224 226H376L394 262" fill="none" stroke=${ink} stroke-width="8"/>
  </svg>`;

// A vault built by somebody with a great deal of cheese.
const halfDoor = (side, bites) => html`
  <svg viewBox="0 0 300 300" preserveAspectRatio=${side === 'left' ? 'xMaxYMid slice' : 'xMinYMid slice'}>
    <g transform=${side === 'left' ? '' : 'translate(300) scale(-1 1)'} stroke=${ink} stroke-width="4">
      <path d="M-2-2H300V302H-2Z" fill=${green}/><path d="M-2-2H300V26H-2ZM-2 274H300V302H-2Z" fill="#fff"/>
      <g fill=${pink} stroke-width="2.5">${[0, 60, 120, 180, 240].map(x => svg`<path d=${`M${x}-2h30l16 28h-30zM${x} 274h30l16 28h-30z`}/>`)}
        ${[64, 122, 178, 236].map(y => svg`<circle cx="150" cy=${y} r="6"/>`)}</g>
      <path d="M300 36A114 114 0 0 0 300 264Z" fill=${rind}/><path d="M300 50A100 100 0 0 0 300 250Z" fill=${cheese}/>
      <g stroke="none">${holes(...bites)}</g>
      <path d="M300 116 270 98M300 150H262M300 184 270 202" stroke-width="13" stroke-linecap="round"/>
      <path d="M300 122A28 28 0 0 0 300 178Z" fill=${red}/>
    </g>
  </svg>`;
export const leftDoor = halfDoor('left', [[232, 108, 13], [246, 200, 17], [280, 74, 8], [216, 156, 7], [286, 226, 8]]);
export const rightDoor = halfDoor('right', [[238, 190, 14], [252, 94, 15], [222, 138, 8], [282, 232, 9]]);

export const fallenAntenna = html`
  <svg class="fallen-antenna" viewBox="0 0 220 200" fill="none" stroke=${ink} stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M112 128 152 38" stroke-width="9"/><path d="M116 12Q172-6 204 46 156 66 116 12Z" fill=${pink}/><path d="M160 34 182 8"/><circle cx="184" cy="7" r="6" fill=${red}/>
    <path d="M58 142 78 132 70 112 96 122 108 100 120 122 146 110 142 132 166 140 142 150 148 172 120 160 106 184 94 160 68 172 78 150Z" fill=${cheese}/>
  </svg>`;

const stars = [[70, 58], [168, 30], [232, 92], [330, 40], [402, 84], [128, 118]];
export const scenery = html`
  <svg class="sky" viewBox="0 0 600 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 0H600V320H0Z" fill=${green}/><circle cx="560" cy="250" r="210" fill="#14564a"/><circle cx="560" cy="250" r="146" fill="#1c6a5b"/>
    ${stars.map(([x, y]) => svg`<path d=${`M${x} ${y - 9}q2 7 9 9-7 2-9 9-2-7-9-9 7-2 9-9z`} fill="#fff"/>`)}
    <path d="M0 320V262H46V236H72V262H128V276H166V228H176V218H190V228H200V276H262V288H352V250H374V232H396V250H424V282H486V264H600V320Z" fill="#072820"/>
    <g fill=${cheese}><path d="M178 242h8v11h-8zM364 262h8v11h-8zM404 262h8v11h-8zM500 278h8v11h-8z"/></g>
  </svg>
  <svg class="shop" viewBox="0 0 130 120" stroke=${ink} stroke-width="3" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 44H118V122H12Z" fill="#fff"/><path d="M92 44V18M80 8Q92 24 106 10" fill="none"/>
    <path d="M22 24H84V44H22Z" fill=${cheese}/><text x="53" y="39" text-anchor="middle" font-size="14" font-weight="900" stroke="none" fill=${ink}>BRIE’S</text>
    <path d="M6 44H124L118 66H12Z" fill=${pink}/><path d="M27 44H45L44 66H28ZM64 44H82L81 66H63ZM101 44H116L112 66H98Z" fill="#fff"/>
    <path d="M22 78H58V104H22ZM74 78H104V122H74Z" fill=${green}/><path d="M28 104 52 90 52 104Z" fill=${cheese}/>
  </svg>
  <svg class="patrol" viewBox="0 0 150 120" stroke=${ink} stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <path d="M56 122 62 92H88L94 122Z" fill=${red}/><path d="M61 92 53 40H97L89 92Z" fill="#fff"/><path d="M50 40Q75 30 100 40L97 52Q75 42 53 52Z" fill=${pink}/>
    <path d="M64 58h0M75 58h0M86 58h0M66 68h0M75 68h0M84 68h0M66 78h0M75 78h0M84 78h0" stroke-width="5"/>
    <path d="M2 122Q4 92 26 88 48 90 52 122Z" fill=${cheese}/><path d="M26 90 18 104 27 112 35 103Z" fill="#fff"/>
    <path d="M44 106 66 84" stroke-width="10"/><path d="M8 82 6 54 18 62H36L48 54 45 82Q27 98 8 82Z" fill="#33262f"/>
    <path d="M14 70Q19 63 25 70 19 76 14 70ZM30 70Q36 63 41 70 35 76 30 70Z" fill="#fff" stroke="none"/><circle cx="21" cy="69" r="2.3" stroke="none" fill=${ink}/><circle cx="37" cy="69" r="2.3" stroke="none" fill=${ink}/>
    <path d="M25 78 27 81 30 78" stroke="#fff" stroke-width="2" fill="none"/>
    <path d="M-1 60Q8 52 13 52L16 36Q27 30 38 36L42 51Q50 52 57 58 27 68-1 60Z" fill=${green}/><path d="M14 50Q27 56 41 50" stroke=${pink} stroke-width="5" fill="none"/>
  </svg>
  <svg class="moon" viewBox="0 0 130 130" stroke=${ink} stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <circle cx="66" cy="66" r="58" fill=${cheese}/><g stroke="none">${holes([28, 48, 9], [100, 92, 10], [92, 28, 7], [22, 82, 5])}</g>
    <g class="happy"><path d="M42 48q7-9 14 0M72 48q7-9 14 0" fill="none" stroke-width="4"/><path d="M42 64Q64 72 88 62 86 90 64 90 45 89 42 64Z" fill=${ink}/><path d="M53 82Q64 74 77 81 71 89 64 89 57 89 53 82Z" fill=${red} stroke="none"/></g>
    <g class="hungry" fill="none" stroke-width="4"><path d="M40 42 55 48M90 42 75 48M48 57v1M82 57v1M46 86Q64 68 84 86"/><path d="M88 62Q94 71 88 74 82 71 88 62Z" fill="#fff" stroke-width="2"/></g>
    <path d="M34 104Q64 88 98 102L88 130H42Z" fill="#fff"/><path d="M10 128V92M3 92V76M10 92V74M17 92V76M3 92H17" fill="none" stroke="#fff" stroke-width="4"/>
  </svg>`;
