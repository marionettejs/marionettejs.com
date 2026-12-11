import { CollectionView, Region, View, html } from '/assets/demo-setup.js';

// Wick tips, measured on a 1100 × 619 preview of the cake photograph.
const wicks = [
  [266, 127], [326, 126], [384, 124], [447, 124], [512, 125], [608, 121], [662, 123],
  [243, 228], [306, 231], [360, 230], [429, 231], [484, 232], [557, 232], [626, 233], [681, 228],
];

const Flame = View.extend({
  tagName: 'span',
  className: 'candle-flame',
  template: false,
});

const Smoke = View.extend({
  tagName: 'span',
  className: 'candle-smoke',
  attributes() {
    const drift = Math.random() * 1.8 - .8;
    const rise = (1.25 + Math.random() * .75).toFixed(2);
    const curl = Math.random() < .5 ? -1 : 1;
    const duration = 880 + Math.round(Math.random() * 320);
    return { style: `--smoke-drift:${drift.toFixed(2)}cqw;--smoke-turn:${Math.round(drift * 20)}deg;--smoke-duration:${duration}ms;--smoke-rise:${rise}cqw;--smoke-curl:${curl}` };
  },
  events: { animationend: 'onFade' },
  template: false,
  onFade() { this.destroy(); },
});

const Candle = View.extend({
  tagName: 'li',
  className: 'cake-wick',
  attributes() {
    const { x, y, number } = this.options;
    return { style: `--x:${x / 11}%;--y:${y / 6.19}%;--phase:${number * -139}ms` };
  },
  createState() { return { lit: true }; },
  regions: { flame: '.candle-flame-slot' },
  events: {
    'pointerover button': 'onPointerOver',
    'click button': 'blowOut',
  },
  templateContext() {
    return { lit: this.getState().lit, number: this.options.number };
  },
  template: ({ lit, number }) => html`
    <button type="button" aria-label=${`Blow out candle ${number}`} aria-pressed=${String(!lit)}>
      <span class="candle-flame-slot" aria-hidden="true"></span>
    </button>
  `,
  onRender() {
    if (this.getState().lit) this.showChildView('flame', new Flame());
  },
  onPointerOver(event) {
    if (event.pointerType === 'mouse') this.blowOut();
  },
  blowOut() {
    const state = this.getState();
    if (!state.lit) return;
    state.lit = false;
    this.getRegion('flame').empty();
    this.render();
    this.showChildView('flame', new Smoke());
  },
});

const Candles = CollectionView.extend({
  tagName: 'ul',
  className: 'cake-candles',
  attributes: { 'aria-label': 'Birthday candles' },
  onRender() {
    wicks.forEach(([x, y], i) => {
      this.addChildView(new Candle({ x, y, number: i + 1 }));
    });
  },
});

new Region({ el: '#cake-candles' }).show(new Candles());
