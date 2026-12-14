(() => {
  const handset = document.getElementById('handset');
  const wallpaper = document.getElementById('wallpaper');
  const home = document.getElementById('phoneHome');
  const unlock = document.getElementById('unlock');
  const relock = document.getElementById('relock');
  const os = document.getElementById('os');
  const date = document.getElementById('lockDate');
  const time = document.getElementById('lockTime');
  const label = document.getElementById('unlockText');
  let android = false;
  let gesture = null;
  let suppressClick = false;

  const updateClock = () => {
    const now = new Date();
    date.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    date.dateTime = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(value => String(value).padStart(2, '0')).join('-');
    const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    time.textContent = formattedTime;
    time.dateTime = [now.getHours(), now.getMinutes()].map(value => String(value).padStart(2, '0')).join(':');
  };
  updateClock();
  setInterval(updateClock, 15000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateClock();
  });

  const resetGesture = () => {
    const previous = gesture;
    gesture = null;
    unlock.classList.remove('dragging');
    unlock.style.removeProperty('--unlock-x');
    unlock.style.removeProperty('--unlock-y');
    unlock.style.removeProperty('--label-opacity');
    if (previous && unlock.hasPointerCapture(previous.id)) unlock.releasePointerCapture(previous.id);
  };

  const setLocked = (locked, focus = true) => {
    resetGesture();
    wallpaper.hidden = !locked;
    home.hidden = locked;
    unlock.setAttribute('aria-expanded', String(!locked));
    if (locked) updateClock();
    if (focus) (locked ? unlock : relock).focus({ preventScroll: true });
  };

  const open = () => {
    if (!wallpaper.hidden) setLocked(false);
  };

  // A normal tap/click, keyboard activation, or assistive-technology activation
  // is an equivalent, single-pointer alternative to the directional gesture.
  unlock.addEventListener('click', event => {
    if (suppressClick && event.detail !== 0) {
      event.preventDefault();
      return;
    }
    open();
  });

  unlock.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || wallpaper.hidden || gesture) return;
    suppressClick = false;
    const travel = android
      ? Math.max(80, Math.min(120, wallpaper.clientHeight * .2))
      : Math.max(48, unlock.clientWidth - unlock.querySelector('.unlock-icon').offsetWidth - 12);
    gesture = { id: event.pointerId, startX: event.clientX, startY: event.clientY, travel, android };
    unlock.setPointerCapture(event.pointerId);
    unlock.classList.add('dragging');
  });

  const measure = event => {
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    const primary = gesture.android ? -dy : dx;
    const cross = Math.abs(gesture.android ? dx : dy);
    const movement = Math.hypot(dx, dy);
    const distance = Math.min(gesture.travel, Math.max(0, primary));
    const progress = distance / gesture.travel;
    if (movement > 8) suppressClick = true;
    return { primary, cross, distance, progress };
  };

  unlock.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const { distance, progress } = measure(event);
    unlock.style.setProperty(gesture.android ? '--unlock-y' : '--unlock-x', (gesture.android ? -distance : distance) + 'px');
    unlock.style.setProperty('--label-opacity', String(Math.max(.15, 1 - progress)));
  });

  unlock.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const { primary, cross, progress } = measure(event);
    const completed = progress >= .75 && primary >= cross * 1.25;
    resetGesture();
    if (completed) open();
  });

  const cancel = event => {
    if (gesture?.id !== event.pointerId) return;
    suppressClick = true;
    resetGesture();
  };
  unlock.addEventListener('pointercancel', cancel);
  unlock.addEventListener('lostpointercapture', cancel);

  relock.addEventListener('click', () => {
    suppressClick = false;
    setLocked(true);
  });

  os.addEventListener('click', () => {
    android = !android;
    handset.classList.toggle('android', android);
    handset.setAttribute('aria-label', (android ? 'Android' : 'iOS') + '-inspired portfolio phone');
    os.textContent = android ? 'Switch to iOS' : 'Switch to Android';
    os.setAttribute('aria-pressed', String(android));
    label.textContent = android ? 'Swipe up to unlock' : 'Slide to unlock';
    unlock.setAttribute('aria-label', (android ? 'Swipe up' : 'Slide right') + ' or tap to unlock portfolio');
    suppressClick = false;
    // Changing devices always opens the chosen lock screen, with focus on the switch.
    setLocked(true, false);
  });
})();
