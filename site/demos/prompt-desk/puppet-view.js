import { View } from 'marionette';
import { html, svg } from '@mnjs/html';

// Where each joint hangs. The hands, knees and feet are left first, then right.
const poses = {
  now: { head: [106, 150, -20], hands: [[34, 142], [172, 256]], knees: [[62, 258], [122, 302]], feet: [[34, 284], [128, 346]] },
  curtain: { head: [94, 158, 13], hands: [[54, 262], [144, 268]], knees: [[82, 304], [120, 300]], feet: [[70, 346], [126, 346]] },
  run: { head: [100, 146, 0], hands: [[44, 226], [156, 226]], knees: [[84, 300], [116, 300]], feet: [[78, 346], [122, 346]] },
  done: { head: [100, 140, 0], hands: [[26, 134], [174, 134]], knees: [[74, 300], [126, 300]], feet: [[52, 342], [148, 342]] },
};

// Heads are drawn around their own neck joint; the pose places them.
const cast = {
  knight: { cloth: '#e9e7ef', limb: '#a9a5b8', head: svg`
    <path d="M2-24Q-8-58 30-54 12-44 14-24z" fill="#d6301f"/>
    <path d="M-26-26h52v32q0 24-26 24T-26 6z" fill="#e9e7ef" stroke="#17131f" stroke-width="3"/>
    <path d="M-26-6h52" stroke="#17131f" stroke-width="8"/><path d="M-9 8v12M0 8v14M9 8v12" stroke="#17131f" stroke-width="3"/>` },
  wolf: { cloth: '#fff', limb: '#6c6480', skirt: true, head: svg`
    <path d="M-27-10-31-48-9-28H9L31-48 27-10 9 28H-9z" fill="#6c6480"/>
    <path d="M-34-4Q-34-38 0-38T34-4Q18-18 0-18T-34-4z" fill="#fff" stroke="#17131f" stroke-width="3"/>
    <circle cx="-11" cy="-4" r="4" fill="#ffc93c"/><circle cx="11" cy="-4" r="4" fill="#ffc93c"/>
    <path d="M-9 14 0 20 9 14" fill="none" stroke="#fff" stroke-width="3"/><circle cy="8" r="5" fill="#17131f"/>` },
  swan: { cloth: '#fff', limb: '#f08a24', skirt: true, head: svg`
    <path d="M-10 40C-22 10-26-34 2-36 24-37 24-14 10-12-2-10 2 14 8 40z" fill="#fff" stroke="#17131f" stroke-width="3"/>
    <path d="M19-32 46-20 18-15z" fill="#f08a24"/><circle cx="8" cy="-25" r="3.5" fill="#17131f"/>` },
  moon: { cloth: '#2b2550', limb: '#2b2550', head: svg`
    <circle cy="-4" r="35" fill="#ffc93c" stroke="#17131f" stroke-width="3"/>
    <circle cx="-17" cy="-20" r="5" fill="#eba91d"/><circle cx="20" cy="10" r="6" fill="#eba91d"/>
    <path d="M-19-5q6 7 12 0M5-5q6 7 12 0M-7 11q6 6 13 0" fill="none" stroke="#17131f" stroke-width="3" stroke-linecap="round"/>` },
  dragon: { cloth: '#2f8f63', limb: '#2f8f63', head: svg`
    <path d="M-28-14-34-38-16-28-12-50 0-32 12-48 14-26z" fill="#d6301f"/>
    <path d="M-30 6Q-30-30 0-30 20-30 24-14L44-8Q48 14 22 16L4 28Q-30 30-30 6z" fill="#2f8f63" stroke="#17131f" stroke-width="3"/>
    <circle cx="4" cy="-12" r="6" fill="#fff"/><circle cx="6" cy="-12" r="3" fill="#17131f"/><circle cx="37" cy="-1" r="2.5" fill="#17131f"/>
    <path d="M12 8 38 7" stroke="#17131f" stroke-width="3"/>` },
  queen: { cloth: '#d6301f', limb: '#f7d8c4', skirt: true, head: svg`
    <path d="M-32 14Q-38-32 0-32T32 14z" fill="#17131f"/><circle r="25" fill="#f7d8c4"/>
    <path d="M-20-24-26-52-11-38 0-58 11-38 26-52 20-24z" fill="#ffc93c" stroke="#17131f" stroke-width="3"/>
    <circle cx="-15" cy="8" r="5" fill="#ef7d6c"/><circle cx="15" cy="8" r="5" fill="#ef7d6c"/>
    <circle cx="-9" cy="-3" r="3" fill="#17131f"/><circle cx="9" cy="-3" r="3" fill="#17131f"/><path d="M-6 14q6 5 12 0" fill="none" stroke="#17131f" stroke-width="3"/>` },
};

const limb = (color, ...points) => svg`<polyline points=${points.join(' ')} stroke=${color}/>`;
const string = (from, to) => svg`<path d=${`M${from} 30L${to[0]} ${to[1]}`}/>`;

// The state is already written beside the drawing, so this stays out of the
// accessibility tree.
export const Puppet = View.extend({
  className: 'puppet',
  attributes: { 'aria-hidden': 'true' },
  modelEvents: { 'change:status': 'render', 'change:urgency': 'render' },
  templateContext() {
    const pose = this.model.get('status') === 'done' ? 'done' : this.model.get('urgency');
    return { ...poses[pose], pose, costume: cast[this.model.get('cast')] };
  },
  template: ({ pose, head, hands, knees, feet, costume: { cloth, limb: color, skirt, head: face } }) => html`
    <svg viewBox="0 0 200 364" data-pose=${pose}>
      <g class="strings">${string(100, [head[0], head[1] - 30])}
        ${string(pose === 'now' ? 148 : 40, hands[0])}${string(pose === 'now' ? 40 : 160, hands[1])}
        ${string(74, knees[0])}${string(126, knees[1])}</g>
      <path class="control" d="M34 26H166M100 8V46"/>
      <g class="limbs">${limb(color, [80, 198], hands[0])}${limb(color, [120, 198], hands[1])}
        ${limb(color, [88, 262], knees[0], feet[0])}${limb(color, [112, 262], knees[1], feet[1])}</g>
      <path class="cloth" d=${skirt ? 'M78 186h44l24 92H54z' : 'M74 186h52l-4 84H78z'} fill=${cloth}/>
      <g class="joints">${[...hands, ...knees].map(([x, y]) => svg`<circle cx=${x} cy=${y} r="6"/>`)}</g>
      <g transform=${`translate(${head[0]} ${head[1]}) rotate(${head[2]})`}>${face}</g>
    </svg>`,
});
