import { CollectionView, View, html } from '/assets/demo-setup.js';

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
    this.triggerMethod('candle:out');
  },
});

const Candles = CollectionView.extend({
  tagName: 'ul',
  className: 'cake-candles',
  attributes: { 'aria-label': 'Birthday candles' },
  createState() { return { remaining: wicks.length }; },
  childViewEvents: { 'candle:out': 'countBlownOut' },
  countBlownOut() {
    const state = this.getState();
    state.remaining -= 1;
    if (state.remaining === 0) this.triggerMethod('candles:out');
  },
  onRender() {
    wicks.forEach(([x, y], i) => {
      this.addChildView(new Candle({ x, y, number: i + 1 }));
    });
  },
});

const colors = ['#ff557c', '#ffc547', '#69d9ea', '#ad8aff', '#79ddb3', '#ff875b'];

const Confetti = View.extend({
  className: 'birthday-confetti',
  events: { animationend: 'onAnimationEnd' },
  onAnimationEnd(event) {
    if (event.target === this.el) this.destroy();
  },
  templateContext() {
    const pieces = Array.from({ length: 72 }, (_, i) => {
      const left = i % 2 === 0;
      const size = 7 + Math.random() * 10;
      return {
        shape: ['birthday-paper', 'birthday-ribbon', 'birthday-dot'][i % 3],
        style: [
          `--start-x:${left ? '-4vw' : '104vw'}`,
          `--start-y:${34 + Math.random() * 40}vh`,
          `--mid-x:${(left ? 1 : -1) * (26 + Math.random() * 47)}vw`,
          `--mid-y:-${22 + Math.random() * 51}vh`,
          `--end-x:${(left ? 1 : -1) * (43 + Math.random() * 59)}vw`,
          `--spin:${(left ? 1 : -1) * (160 + Math.random() * 560)}deg`,
          `--size:${size}px`,
          `--color:${colors[Math.floor(i / 3) % colors.length]}`,
          `--delay:${Math.random() * 220}ms`,
          `--duration:${1280 + Math.random() * 660}ms`,
        ].join(';'),
      };
    });
    return { pieces };
  },
  template: ({ pieces }) => html`${pieces.map(({ shape, style }) => html`<i class=${shape} style=${style}></i>`)}`,
});

const BirthdayMessage = View.extend({
  tagName: 'p',
  className: 'birthday-message',
  template: () => html`Happy 15th, Marionette!`,
});

const Cake = View.extend({
  template: false,
  regions: { candles: '#cake-candles', result: '#cake-result', celebration: '#cake-celebration' },
  childViewEvents: { 'candles:out': 'celebrate' },
  initialize() {
    this.showChildView('candles', new Candles());
  },
  celebrate() {
    this.showChildView('result', new BirthdayMessage());
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.showChildView('celebration', new Confetti());
    }
  },
});

new Cake({ el: document.getElementById('anniversary-story') });
