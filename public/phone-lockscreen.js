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
    date.textContent = now.toLocaleDateString('en-US', { weekday: android ? 'short' : 'long', month: android ? 'short' : 'long', day: 'numeric' });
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
    wallpaper.classList.remove('dragging');
    wallpaper.style.removeProperty('--lock-shift');
    wallpaper.style.removeProperty('--art-opacity');
    wallpaper.style.removeProperty('--hint-opacity');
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
    const travel = Math.max(84, Math.min(144, wallpaper.clientHeight * .22));
    gesture = { id: event.pointerId, startX: event.clientX, startY: event.clientY, travel };
    unlock.setPointerCapture(event.pointerId);
    unlock.classList.add('dragging');
    wallpaper.classList.add('dragging');
  });

  const measure = event => {
    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    const primary = -dy;
    const cross = Math.abs(dx);
    const movement = Math.hypot(dx, dy);
    const distance = Math.min(gesture.travel, Math.max(0, primary));
    const progress = distance / gesture.travel;
    if (movement > 8) suppressClick = true;
    return { primary, cross, distance, progress };
  };

  unlock.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const { primary, cross, distance, progress } = measure(event);
    // Only upward-dominant movement visually shifts the lock screen.
    const isUpward = primary > cross;
    wallpaper.style.setProperty('--lock-shift', (isUpward ? -distance : 0) + 'px');
    wallpaper.style.setProperty('--art-opacity', String(isUpward ? 1 - progress * .3 : 1));
    wallpaper.style.setProperty('--hint-opacity', String(isUpward ? Math.max(.15, 1 - progress) : 1));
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
    label.textContent = android ? 'Swipe up to unlock' : 'Swipe up to open';
    suppressClick = false;
    // Changing devices always opens the chosen lock screen, with focus on the switch.
    setLocked(true, false);
  });
})();
