import { setDomApi, setStateApi } from 'marionette';
import { html } from '@mnjs/html';
import { StateApi } from '@mnjs/data';
import { HtmlDomApi } from '@mnjs/html/marionette';
import { RadioStation } from './app.js';
import { RadioLesson } from './lesson.js';
export { inspectRecipe } from './lesson-ui.js';

// Configure the app adapters once, before constructing Views or Regions.
setDomApi(HtmlDomApi);
setStateApi(StateApi);

export const controller = new RadioLesson({
  ViewClass: RadioStation,
  configuration: {
    icon: '',
    title: html`<span>Radio</span> Ghostbusters`,
    question: 'Can a dead radio still listen?',
    introduction:
      'Swap the receiver, then send a broadcast. If the old counter moves, you’ve got a ghost.',
    instruction:
      'Try pausing the wave. The receiver can still hear a broadcast.',
    evidence: [
      {
        id: 'old-view-destroyed',
        label: 'The retired radio View was destroyed.',
      },
      {
        id: 'widget-disposed-once',
        label: 'Its widget was unplugged exactly once.',
      },
      {
        id: 'old-widget-unsubscribed',
        label: 'The old radio received no test broadcast.',
      },
      {
        id: 'replacement-live',
        label: 'The new radio received the broadcast.',
      },
      {
        id: 'parent-cleanup',
        label: 'Closing the station destroyed its owner and final radio.',
      },
    ],
  },
});

export const region = controller.region;
