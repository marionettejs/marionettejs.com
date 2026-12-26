// Browser animation mechanics. Aborting the signal cancels the animation, and a
// cancelled animation rejects its finished Promise. The Views decide what that means.
function cancelOnAbort(animation, signal) {
  signal.addEventListener('abort', () => animation.cancel(), { once: true });
  return animation;
}
function animateFlight(rocket, { duration, signal, guided, onPause }) {
  const animation = rocket.animate([{ left: '10%' }, { left: '90%' }], {
    duration,
    fill: 'forwards',
    easing: 'linear',
  });
  if (guided) {
    const pauseTimer = setTimeout(() => {
      animation.pause();
      animation.currentTime = duration / 2;
      onPause();
    }, duration / 2);
    const clearPause = () => clearTimeout(pauseTimer);
    animation.finished.then(clearPause, clearPause);
  }
  return cancelOnAbort(animation, signal);
}
// The doors stay paused. Each click moves them another quarter of the way.
function animateHangar(doors, { duration, signal }) {
  return [...doors].map((door, index) => {
    const away = index === 0 ? '-100%' : '100%';
    const animation = door.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(${away})` }],
      { duration, fill: 'forwards' },
    );
    animation.pause();
    return cancelOnAbort(animation, signal);
  });
}

export { animateFlight, animateHangar };
