import './setup.js';
import { Region } from 'marionette';
import { DeskApplication } from './desk-application.js';

export const region = new Region({ el: '#app' });
export const desk = new DeskApplication();

desk.open({ region });
