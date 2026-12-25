import { LessonController, demoInspector, explain, story } from './lesson-ui.js';
import { RetiredFlight } from './flight.js';

const readiness = symbol => ({ file: 'readiness.js', symbol });
const flight = symbol => ({ file: 'flight.js', symbol });
const shell = symbol => ({ file: 'app.js', symbol });

export const MissionLesson = LessonController.extend({
  observe(view) {
    this.application = this.phase = null;
    this.forgetRoot();
    this.listenTo(view, 'change:phase', this.onChangePhase);
    this.listenTo(view, 'change:chapter', this.onChangeChapter);
    this.listenTo(view, 'settle:start', this.onSettleStart);
    this.listenTo(view, 'fail:start', this.onFailStart);
    this.listenTo(view, 'reset:station', this.reset);
  },
  observeApplication(app) {
    this.phase = null;
    this.forgetRoot();
    this.application = app;
    this.applicationRegion = app.getRegion();
    this.starts = 0;
    this.watchPreparation(app);
    this.listenTo(app, 'before:stop', this.onBeforeStop);
  },
  // Wrap this instance's hook so the app needs no bookkeeping for the inspector.
  // start() can resolve false before the cancelled preparation has settled.
  watchPreparation(app) {
    const { prepareStart } = app;
    app.prepareStart = (options, context) => {
      const result = prepareStart.call(app, options, context);
      app.preparation = {
        signal: context.signal,
        committed: false,
        finished: result.catch(() => {}),
      };
      return result;
    };
    this.listenTo(app, 'start', () => {
      app.preparation.committed = true;
      this.starts++;
    });
  },
  observeRoot(root) {
    this.root = root;
    this.worker = root.getRegion('worker');
    demoInspector.observeView('flight-screen', root);
    demoInspector.observeRegion('mission.slot', this.worker);
    this.listenTo(this.worker, 'before:empty', this.onRetireFlight);
    this.listenTo(root, 'launch:flight', this.onLaunchFlight);
    this.listenTo(root, 'pause:flight', this.onPauseFlight);
    this.listenTo(root, 'settle:flight', this.onSettleFlight);
    this.listenTo(root, 'cancel:flight', this.onCancelFlight);
    this.listenTo(root, 'hit:flight', this.onHitFlight);
    this.listenTo(root, 'miss:flight', this.onMissFlight);
  },
  ignoreRoot() {
    if (this.root) {
      this.stopListening(this.root);
      this.stopListening(this.worker);
    }
  },
  forgetRoot() {
    this.ignoreRoot();
    this.root = this.worker = this.current = this.retired = this.closingFlight = null;
  },
  onSettleStart(started) {
    if (started === false) {
      demoInspector.check('cancelled-start-false', true);
    }
  },
  onFailStart(error) {
    demoInspector.check(
      'current-failure-rejects',
      error.message === 'The antenna fell into the cheese' && !this.view.application.isRunning(),
    );
  },
  ready() {
    this.onChangeChapter(1);
  },
  onChangeChapter(chapter) {
    if (chapter === 1) {
      explain(
        'Chapter 1. Nothing appears until the app is ready.',
        [readiness('MissionControl.prepareStart'), readiness('MissionControl.onStart')],
        'start() waits for prepareStart. Marionette calls onStart only when that succeeds, so the flight screen cannot show up early. Open the hangar in four clicks.',
      );
      story('The mouse is early. The moon is hungry. The door is mostly Emmental.');
    } else {
      explain(
        'Chapter 2. The View that owns the work calls it off.',
        flight('Mission.onBeforeDestroy'),
        'Each ship is a View with one delivery to finish. Marionette calls this hook when the View leaves, and our line aborts the delivery. The beam and the cancel button both end up here.',
        ['Launch a guided flight.', 'It pauses with the delivery unfinished.', 'Cancel it and see what stops.'],
      );
      story('The ship gets a job and a very clear cancellation policy.');
    }
  },
  onChangePhase(phase) {
    const app = this.view.application;
    if (this.application !== app) {
      this.observeApplication(app);
    }
    const region = this.applicationRegion;
    const previous = this.phase;
    this.phase = phase;
    demoInspector.observeRegion('application.root', region);
    if (phase === 'opening') {
      explain(
        'Still waiting. No flight screen exists.',
        readiness('MissionControl.prepareStart'),
        'Each click slides the doors another quarter. The Promise stays pending until the fourth, and the dotted ship is only a drawing of what comes next.',
      );
    }
    if (phase === 'open') {
      this.ignoreRoot();
      this.observeRoot(app.getView());
      demoInspector.check('fresh-start-true', app.isRunning());
      demoInspector.check('root-shown', this.root.isAttached());
      explain(
        'Ready. Marionette called onStart.',
        readiness('MissionControl.onStart'),
        'The screen was built once, after the wait. Chapter 2 is unlocked above.',
        ['Your fourth click opened the doors.', 'prepareStart finished.', 'Marionette called onStart.', 'onStart showed the flight screen.'],
      );
      story('The hangar is open. The mouse has its goggles on. No need to hurry.');
    }
    if (phase === 'failed') {
      explain(
        'A failure is an error. There is still no screen.',
        shell('StationConsole.openStation'),
        'start() rejected, so the catch block ran. Cancelling is quieter: start() resolves false. Open again to retry the same Application.',
      );
      story('The antenna is in the cheese. Nobody is making eye contact.');
    }
    if (phase === 'closed' || phase === 'destroyed') {
      this.onCloseStation(app, { phase, previous });
    }
    demoInspector.updateObjects('application', [
      ['Application', phase.toUpperCase(), 'Successful starts: ' + this.starts],
      [
        'Flight screen',
        region.hasView() ? 'ATTACHED' : 'ABSENT',
        region.hasView() ? 'Shown by onStart' : 'Nothing to show yet',
      ],
    ]);
  },
  onCloseStation(app, { phase, previous }) {
    if (previous === 'opening') {
      this.verifyCancelledPreparation(app);
      explain(
        'Cancelled. The app never appeared.',
        shell('StationConsole.onClickClose'),
        'stop() aborts the signal that prepareStart received. start() resolves false, and onStart is never called.',
      );
    } else if (previous) {
      explain(
        'Closing the app takes everything with it.',
        shell('StationConsole.onClickClose'),
        'stop() destroys the flight screen and any ship still in the air. Cancelling one ship leaves the app open.',
      );
    }
    if (this.root) {
      demoInspector.check(
        'stopped-root-destroyed',
        this.root.isDestroyed() && !this.applicationRegion.hasView(),
      );
    }
    if (this.closingFlight) {
      demoInspector.check(
        'close-cancels-flight',
        this.closingFlight.isDestroyed() &&
          this.closingFlight.controller.signal.aborted &&
          this.closingFlight.getState().commits === 0,
      );
      this.closingFlight = null;
    }
    if (phase === 'destroyed') {
      demoInspector.check(
        'application-destroyed',
        app.isDestroyed() && !this.applicationRegion.hasView(),
      );
      explain(
        'This Application is finished for good.',
        shell('StationConsole.onClickDestroy'),
        'A stopped Application can start again. A destroyed one cannot, so Reset builds another.',
      );
      story('The hangar is to let. Viewings by appointment. Bring crackers.');
    }
  },
  onBeforeStop(app) {
    const mission = app.getView()?.getChildView('worker');
    this.closingFlight = mission?.getState().status === 'flying' ? mission : null;
    this.ignoreRoot();
  },
  verifyCancelledPreparation(app) {
    const { preparation } = app;
    demoInspector.check('readiness-aborted', preparation.signal.aborted);
    preparation.finished.then(() => {
      if (this.application === app && !this.isDestroyed()) {
        demoInspector.check('no-stale-write', !preparation.committed);
      }
    });
  },
  onRetireFlight(_region, mission) {
    this.retired = mission;
    demoInspector.showRetired(new RetiredFlight({ model: mission.snapshot() }));
  },
  verifyRetirement() {
    if (!this.retired) {
      return;
    }
    const state = this.retired.getState();
    demoInspector.check('old-work-aborted', this.retired.controller.signal.aborted);
    demoInspector.check('old-view-destroyed', this.retired.isDestroyed());
    if (state.status === 'flying') {
      demoInspector.check('no-stale-commit', state.commits === 0);
    }
  },
  onLaunchFlight(mission) {
    this.verifyRetirement();
    this.current = mission;
    demoInspector.observeView('mission-' + mission.cid, mission);
    explain(
      'One ship, one unfinished delivery.',
      flight('Mission.fly.completion'),
      'The View is waiting on the first line. The delivery is recorded only if the lines after it get to run.',
    );
    story('The cheese is in transit. The moon has tucked in its napkin.');
  },
  onPauseFlight() {
    explain(
      'Paused is not finished. Nothing has been delivered.',
      flight('Mission.fly.completion'),
      'The code is stopped at await. Neither line below it has run. Take your time, then cancel.',
      ['The ship is halfway.', 'Its View and Promise are still alive.', 'Choose Cancel this flight.'],
    );
  },
  onHitFlight() {
    demoInspector.check(
      'beam-hit-aborts',
      this.retired.isDestroyed() && this.retired.controller.signal.aborted,
    );
  },
  onMissFlight() {
    demoInspector.check(
      'beam-miss-continues',
      !this.current.isDestroyed() && !this.current.controller.signal.aborted,
    );
    explain(
      'A miss changes nothing.',
      flight('FlightDeck.onClickFireBeam'),
      'The Region still holds the same View, so the same delivery carries on.',
    );
  },
  onCancelFlight() {
    this.verifyRetirement();
    demoInspector.check(
      'station-survives-cancel',
      this.view.application.isRunning() && !this.root.isDestroyed(),
    );
    explain(
      'The View left, so its work stopped.',
      [flight('FlightDeck.cancelFlight'), flight('Mission.onBeforeDestroy')],
      'Marionette calls the hook. The abort is our code: it stops the animation, and the delivery line never runs.',
      [
        'You stopped the flight.',
        'The Region removed the ship’s View.',
        'Marionette called onBeforeDestroy.',
        'Our hook aborted the delivery.',
        'No cheese was delivered.',
      ],
    );
    story('Zero cheese delivered. The moon has been informed. It is not taking it well.');
  },
  onSettleFlight(mission) {
    const landed = mission.getState().status === 'landed';
    if (landed) {
      demoInspector.check('replacement-completed', mission.getState().commits === 1);
    }
    this.verifyRetirement();
    explain(
      landed ? 'It landed. One delivery recorded.' : 'The engine quit. Nothing was recorded.',
      flight('Mission.fly.completion'),
      landed
        ? 'Nobody aborted the flight, so the lines after await ran once.'
        : 'The await threw, so the delivery line never ran. Launch again and a new View gets its own try.',
    );
    story(
      landed
        ? 'The moon has eaten. The moon has opinions about the rind.'
        : 'The mouse would like a word with whoever packed the engine.',
    );
  },
});
