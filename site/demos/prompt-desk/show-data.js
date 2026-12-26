// A fictional company, on a fictional night. Any resemblance to a real dragon
// is regrettable.
export const show = {
  title: 'No Strings Attached',
  house: 'The Little Wooden Playhouse',
  performance: 47,
  curtain: 19 * 60 + 30,
};

export const me = 'June Abara';

export const crew = [me, 'Theo Marsh', 'Wren Okafor', 'Dev Castellanos', 'Mabel Ito', 'Priya Raman'];

export const departments = {
  AUT: 'Automata',
  LX: 'Lighting',
  SND: 'Sound',
  WRD: 'Wardrobe',
  PRP: 'Props',
  STG: 'Stage',
  FOH: 'Front of house',
};

export const urgencies = {
  now: 'Now',
  curtain: 'By curtain',
  run: 'This week',
};

const note = (id, urgency, cast, title, place, assignee, entries, status = 'open') => ({
  id,
  dept: id.split('-')[0],
  urgency,
  cast,
  title,
  place,
  assignee,
  status,
  entries: entries.map(([time, author, text], index) => ({ id: `${id}/${index}`, time, author, text })),
});

export const notes = [
  note('AUT-07', 'now', 'knight', 'Sir Splinter can’t stop saluting', 'Bridge, stage left', 'Wren Okafor', [
    ['6:31', 'Wren Okafor', 'His arm string is caught on the bridge. He has been saluting since 6:20.'],
    ['6:36', 'Theo Marsh', 'It looks respectful.'],
    ['6:44', 'Wren Okafor', 'He salutes the villain in Act 2. Untangling him now.'],
  ]),
  note('STG-19', 'now', 'dragon', 'Gerald is stuck in the chandelier', 'Above the ballroom', null, [
    ['6:40', 'Mabel Ito', 'The dragon went up. The chandelier came down to meet him.'],
    ['6:42', 'Mabel Ito', 'He is caught by the tail and being very brave. Need someone with the tall ladder.'],
  ]),
  note('WRD-12', 'curtain', 'wolf', 'The Wolf won’t give Grandmother’s bonnet back', 'Wardrobe', 'Priya Raman', [
    ['5:58', 'Priya Raman', 'I asked nicely. He said, “All the better to keep it on.”'],
    ['6:20', 'Priya Raman', 'Offered him a hat. He would like a hat as well.'],
    ['6:39', 'June Abara', 'Grandmother is on at 7:40. Please have it off him by 7:10.'],
  ]),
  note('SND-09', 'curtain', 'swan', 'The Swan clacks in the quiet scene', 'The lake, downstage left', 'Dev Castellanos', [
    ['6:15', 'Dev Castellanos', 'Two clacks in the walk-through. It’s her knees.'],
    ['6:33', 'Dev Castellanos', 'Felt pads are on. Need her to cross the lake once more before the house opens.'],
  ]),
  note('LX-33', 'curtain', 'moon', 'The moon rises backwards in cue 112', 'Night sky, upstage', null, [
    ['6:22', 'Theo Marsh', 'He comes up facing the wall. We can see his hook.'],
    ['6:25', 'June Abara', 'Is it a mysterious hook?'],
    ['6:26', 'Theo Marsh', 'It has “MOON” written on it.'],
  ]),
  note('PRP-23', 'curtain', 'queen', 'The Queen’s love letter says “Dearest Keith”', 'Props table, stage left', 'June Abara', [
    ['6:28', 'Mabel Ito', 'New batch from the printer. There is no Keith in this play.'],
    ['6:35', 'June Abara', 'Can we fold it? She only has to read it, sob and be lowered gently.'],
  ]),
  note('FOH-03', 'curtain', 'knight', 'Thirty-two puppeteers have booked the front row', 'Main doors', 'June Abara', [
    ['6:10', 'Theo Marsh', 'They’re coming by coach. They’ve brought opinions.'],
    ['6:18', 'June Abara', 'Row A, both sides. Please check nobody is holding anything.'],
  ]),
  note('STG-18', 'curtain', 'queen', 'The throne is set for someone taller', 'Centre stage', 'Mabel Ito', [
    ['6:12', 'Mabel Ito', 'Her feet don’t reach the floor. To be fair, they never do.'],
  ]),
  note('LX-31', 'curtain', 'moon', 'Followspot 1 keeps finding the hands', 'Spot booth', 'Theo Marsh', [
    ['6:05', 'Theo Marsh', 'Every time the puppeteer sneezes, he gets a solo.'],
    ['6:07', 'Theo Marsh', 'Aiming lower. Sent up a tissue.'],
  ]),
  note('AUT-08', 'run', 'swan', 'Someone tied a bow in the Swan’s neck string', 'Bridge, centre', 'Wren Okafor', [
    ['Mon', 'Wren Okafor', 'It’s a very good bow. It’s also holding her head on.'],
    ['Tue', 'Dev Castellanos', 'Leave it until Sunday.'],
  ]),
  note('SND-10', 'run', 'dragon', 'Gerald’s roar is louder than the band', 'Pit', 'Dev Castellanos', [
    ['Mon', 'Dev Castellanos', 'Pulled him down 3 dB. The oboe has written to thank me.'],
  ]),
  note('WRD-13', 'run', 'knight', 'Sir Splinter has been varnished shut', 'Quick-change booth', 'Priya Raman', [
    ['Tue', 'Priya Raman', 'Eased the elbows with a butter knife. He saluted by accident.'],
  ]),
  note('FOH-04', 'run', 'wolf', 'Row F seat 11 says the Wolf winked at her', 'Stalls', null, [
    ['Tue', 'Theo Marsh', 'He has one working eyelid. It wasn’t personal.'],
  ]),
  note('PRP-22', 'curtain', 'moon', 'The stars are shedding glitter', 'Props table, stage right', 'Mabel Ito', [
    ['5:50', 'Mabel Ito', 'Swept. There will always be some glitter.'],
  ], 'done'),
  note('LX-30', 'run', 'dragon', 'Dragon smoke sets off the lobby alarm', 'Lobby', 'Theo Marsh', [
    ['Mon', 'Theo Marsh', 'Gerald now holds his breath until the overture.'],
  ], 'done'),
];

// What happens while you are busy doing something else.
export const eveningFeed = [
  { id: 'AUT-07', author: 'Wren Okafor', text: 'Arm is down. He looks relieved. I may be projecting.' },
  { add: note('STG-20', 'now', 'wolf', 'The Wolf and the Queen are sharing a string', 'Prompt corner', null, [
    ['now', 'Mabel Ito', 'She waves, he waves. It’s upstaging the wedding.'],
  ]) },
  { id: 'WRD-12', author: 'Priya Raman', text: 'Got the bonnet. He has asked for a receipt.' },
  { id: 'LX-33', author: 'Theo Marsh', text: 'Found it: someone hung him by his matinee string. Taking it.', changes: { assignee: 'Theo Marsh' } },
  { id: 'SND-09', author: 'Dev Castellanos', text: 'She crossed the lake. Not a sound. One small splash.', changes: { status: 'done' } },
  { add: note('FOH-05', 'curtain', 'queen', 'The interval lemonade went to the puppets', 'Bar', null, [
    ['now', 'Theo Marsh', 'Fourteen cups. No takers.'],
  ]) },
  { id: 'STG-19', author: 'Mabel Ito', text: 'Gerald is down. The chandelier has asked for a different dragon.' },
  { id: 'PRP-23', author: 'Mabel Ito', text: 'Folded. It now says “Dearest”. Honestly, an improvement.' },
  { id: 'FOH-03', author: 'Theo Marsh', text: 'Coach is here. They’re all looking up.' },
];
