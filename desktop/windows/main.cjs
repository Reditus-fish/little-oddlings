const {app, BrowserWindow, Tray, Menu, dialog, ipcMain, screen} = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {
  intersection, artworkOnScreen, fitStay, followOrigin, petMenuButtonFrame, resizedStay, contains
} = require('./geometry.cjs');

function staySize(scale) {
  return { width: Math.max(340, Math.ceil(260 * scale + 80)),
    height: Math.max(190, Math.ceil(190 * scale + 50)) };
}
const followSize = 170;
const resources = path.join(__dirname, 'pet-resources');
const page = path.join(resources, 'pet.html');
const localURL = file => pathToFileURL(path.join(resources, file)).href;
const pageURL = localURL('pet.html');
const bundledURLs = new Set([pageURL, localURL('pet/pet.css'), localURL('desktop-bundle.js')]);
const restrictedSessions = new WeakSet();
const smoke = process.argv.includes('--test-desktop');
const storage = smoke ? fs.mkdtempSync(path.join(os.tmpdir(), 'oddlings-smoke-')) :
  process.env.ODDLINGS_DESKTOP_DATA_DIR || path.join(app.getPath('appData'), 'LittleOddlings');
const savePath = path.join(storage, 'pet-save.json');
const perchPath = path.join(storage, 'desk-perch.json');
let petWindow, tray, timer;
let following = false, paused = false, pinned = true, sound = false, passThrough = false;
let artwork, stayArtwork, menuButton = null, menuButtonUntil = 0, mouseIgnored = false;
let pointerRegions = [], pointerCaptured = false, keyboardControls = false, petMenuOpen = false;
let visibleAreaKey;
let home, pendingPerch, followMoving = false, followAllowed = true, approachUntil = 0;
let lastPointer, lastPointerAt;
let petScale = 1, quietDesk = true;

function readJSON(file, maxBytes) {
  try {
    if (fs.statSync(file).size > maxBytes) return {};
    return JSON.parse(fs.readFileSync(file, 'utf8')) ?? {};
  } catch (error) {
    return error.code === 'ENOENT' ? null : {};
  }
}

function writeJSON(file, contents) {
  fs.writeFileSync(file + '.tmp', contents);
  fs.renameSync(file + '.tmp', file);
}

function notify(event, value) {
  if (!petWindow || petWindow.isDestroyed()) return;
  void petWindow.webContents.executeJavaScript(
    `window.__petNative?.(${JSON.stringify(event)},${JSON.stringify(value)})`
  ).catch(() => {});
}

function setIgnored(value) {
  if (value === mouseIgnored) return;
  mouseIgnored = value;
  petWindow.setIgnoreMouseEvents(value, {forward: true});
}

function displayAt(frame, art = null) {
  const bounds = art ? artworkOnScreen(frame, art) : frame;
  return screen.getDisplayMatching({
    x: Math.round(bounds.x), y: Math.round(bounds.y),
    width: Math.ceil(bounds.width), height: Math.ceil(bounds.height)
  });
}

function clampStay(frame, display = null, footprint = null) {
  const art = footprint || stayArtwork || {x: 0, y: 0, width: frame.width, height: frame.height};
  return fitStay(frame, art, (display || displayAt(frame, art)).workArea);
}

function showMenuButton(position) {
  if (menuButton?.x === position?.x && menuButton?.y === position?.y) return;
  menuButton = position;
  notify('pet-menu', position);
}

function dismissPetControls() {
  menuButtonUntil = 0;
  showMenuButton(null);
  setIgnored(true);
}

function updatePetControls(point, now) {
  if (petMenuOpen) return;
  if (!petWindow.isVisible() || passThrough) {
    dismissPetControls();
    return;
  }
  const frame = petWindow.getBounds();
  const local = {x: point.x - frame.x, y: point.y - frame.y};
  const overRegion = pointerRegions.some(region => contains(region, local));
  let overPet = false, overButton = false;
  if (artwork) {
    const pet = artworkOnScreen(frame, artwork);
    const area = displayAt(frame, artwork).workArea;
    reportVisibleArea(frame, area);
    const button = petMenuButtonFrame(frame, pet, area);
    overPet = contains(pet, point, 3);
    overButton = menuButton !== null && contains(button, point, 3);
    if (overPet || overButton) menuButtonUntil = now + 280;
    showMenuButton(now < menuButtonUntil || keyboardControls
      ? {x: button.x - frame.x, y: button.y - frame.y} : null);
  } else {
    showMenuButton(null);
  }
  setIgnored(!(overPet || overButton || overRegion || pointerCaptured));
}

function reportVisibleArea(frame, area) {
  const visible = intersection(frame, area);
  if (!visible.width || !visible.height) return;
  const insets = {
    top: visible.y - frame.y, right: frame.x + frame.width - visible.x - visible.width,
    bottom: frame.y + frame.height - visible.y - visible.height, left: visible.x - frame.x
  };
  const key = JSON.stringify(insets);
  if (key === visibleAreaKey) return;
  visibleAreaKey = key;
  notify('visible-area', insets);
}

function enterResizeMode() {
  setFollowing(false);
  if (!petWindow.isVisible() || passThrough) showPet();
  const frame = petWindow.getBounds();
  const area = displayAt(frame, stayArtwork).workArea;
  const pet = stayArtwork ? artworkOnScreen(frame, stayArtwork) : frame;
  petWindow.focus();
  notify('resize-mode', {
    x: pet.x + pet.width / 2 < area.x + area.width / 2 ? 1 : -1,
    y: pet.y + pet.height / 2 > area.y + area.height / 2 ? 1 : -1
  });
}

function petCommand(label, id) {
  return {label, click: () => notify('command', id)};
}

function openPetMenu(replay) {
  if (petMenuOpen || passThrough || !petWindow.isVisible() || !artwork) return;
  const play = [
    petCommand('Play Ball', 'invite-toy'),
    petCommand('Share Snack', 'snack-toy'),
    {label: 'Draw a Fortune', enabled: !paused, click: drawFortune}
  ];
  if (replay) play.push(petCommand('Replay Discovered Scene', 'replay-egg'));
  const menu = Menu.buildFromTemplate([
    ...(following ? [{label: 'Stay Here', click: () => setFollowing(false)}] : [
      {label: 'Pat', click: () => notify('pat', true)},
      {label: 'Play', submenu: play},
      {label: 'Care', submenu: [
        petCommand('Comfort', 'comfort'),
        petCommand('Let Rest', 'nap'),
        petCommand('Sit Quietly / Wake', 'park')
      ]},
      {type: 'separator'},
      {label: 'Follow Cursor', click: () => setFollowing(true)},
      {label: 'Resize Pet', click: enterResizeMode}
    ]),
    {label: 'Hide Pet', click: hidePet}
  ]);
  const frame = petWindow.getBounds();
  const anchor = menuButton ? {...menuButton, width: 36, height: 36} : artwork;
  petMenuOpen = true;
  menu.popup({
    window: petWindow,
    x: Math.round(frame.x + anchor.x + anchor.width / 2),
    y: Math.round(frame.y + anchor.y + anchor.height),
    callback: () => {petMenuOpen = false;}
  });
}

function setMoving(value) {
  if (value === followMoving) return;
  followMoving = value;
  notify('follow-moving', value);
}

function followTick() {
  const point = screen.getCursorScreenPoint(), now = performance.now();
  updatePetControls(point, now);
  if (!following || paused || !petWindow.isVisible()) {
    setMoving(false);
    return;
  }
  const display = screen.getDisplayNearestPoint(point);
  const frame = petWindow.getBounds();
  const target = followOrigin(point, display.workArea, followSize);
  const dx = target.x - frame.x, dy = target.y - frame.y;
  let speed = 0;
  if (lastPointer && now - lastPointerAt < 500) {
    speed = Math.hypot(point.x - lastPointer.x, point.y - lastPointer.y) * 1000 /
      Math.max(10, now - lastPointerAt);
    if (artwork) {
      const pet = artworkOnScreen(frame, artwork);
      const x = pet.x + pet.width / 2, y = pet.y + pet.height / 2;
      const distance = Math.hypot(point.x - x, point.y - y);
      const previous = Math.hypot(lastPointer.x - x, lastPointer.y - y);
      const reach = Math.hypot(frame.width, frame.height) * .8;
      if (distance < reach && previous - distance > 1.5) approachUntil = now + 260;
      if (distance >= reach) approachUntil = 0;
    }
  }
  lastPointer = point;
  lastPointerAt = now;
  if (menuButton !== null || petMenuOpen || now < approachUntil) {
    setMoving(false);
    return;
  }
  const distance = Math.hypot(dx, dy);
  notify('pointer-motion', {speed, distance});
  setMoving(followAllowed && distance > 1);
  if (!followAllowed || distance === 0) return;
  if (displayAt(frame).id !== display.id || distance <= 2) {
    petWindow.setPosition(target.x, target.y);
  } else {
    petWindow.setPosition(frame.x + Math.round(dx * .35), frame.y + Math.round(dy * .35));
  }
}

function setFollowing(value) {
  if (value === following) return;
  following = value;
  passThrough = false;
  artwork = null;
  pointerCaptured = false;
  pointerRegions = [];
  lastPointer = null;
  approachUntil = 0;
  dismissPetControls();
  if (value) {
    home = petWindow.getBounds();
    const point = screen.getCursorScreenPoint();
    const target = followOrigin(point, screen.getDisplayNearestPoint(point).workArea, followSize);
    petWindow.setBounds({...target, width: followSize, height: followSize});
    petWindow.setAlwaysOnTop(true);
    followAllowed = true;
  } else {
    petWindow.setAlwaysOnTop(pinned);
    petWindow.setBounds(clampStay(home));
    setMoving(false);
  }
  notify('click-through', false);
  notify('following', value);
  refreshTray();
}

function showPet() {
  passThrough = false;
  petWindow.showInactive();
  updatePetControls(screen.getCursorScreenPoint(), performance.now());
  notify('click-through', false);
  notify('visible', true);
  refreshTray();
}

function hidePet() {
  notify('visible', false);
  petWindow.hide();
  dismissPetControls();
}

function savePerch() {
  const {x, y} = pendingPerch || (following ? home : petWindow.getBounds());
  try {writeJSON(perchPath, JSON.stringify({x, y, scale: petScale, quietDesk}));}
  catch {notify('save-error', true);}
}

function toggleQuietDesk() {
  quietDesk = !quietDesk;
  notify('quiet-desk', quietDesk);
  savePerch();
  refreshTray();
}

function togglePause() {
  paused = !paused;
  notify('pause', paused);
  refreshTray();
}

function drawFortune() {
  if (paused) return;
  setFollowing(false);
  if (!petWindow.isVisible()) showPet();
  const frame = petWindow.getBounds();
  reportVisibleArea(frame, displayAt(frame, artwork).workArea);
  notify('fortune', null);
}

function restrictWindow(window, allowedURLs) {
  const contents = window.webContents;
  const session = contents.session;
  if (!restrictedSessions.has(session)) {
    session.webRequest.onBeforeRequest((details, callback) =>
      callback({cancel: !allowedURLs.has(details.url)}));
    session.setPermissionRequestHandler((_sender, _permission, callback) => callback(false));
    session.setPermissionCheckHandler(() => false);
    session.on('will-download', event => event.preventDefault());
    restrictedSessions.add(session);
  }
  contents.on('will-navigate', event => event.preventDefault());
  contents.on('will-frame-navigate', event => event.preventDefault());
  contents.setWindowOpenHandler(() => ({action: 'deny'}));
}

function refreshTray() {
  tray.setContextMenu(Menu.buildFromTemplate([
    {type: 'separator'},
    {label: 'Stay Here', type: 'checkbox', checked: !following, click: () => {setFollowing(false); showPet();}},
    {label: 'Follow Cursor', type: 'checkbox', checked: following, click: () => {setFollowing(true); showPet();}},
    {type: 'separator'},
    petCommand('Change Pet', 'change'),
    {label: 'Resize Pet', click: enterResizeMode},
    petCommand('Switch Crawl / Hop', 'motion'),
    {label: 'Draw a Fortune · 求籤', enabled: !paused, click: drawFortune},
    petCommand('Play Ball', 'invite-toy'),
    petCommand('Share Snack', 'snack-toy'),
    petCommand('Comfort', 'comfort'),
    petCommand('Rest', 'nap'),
    petCommand('Replay Discovered Scene', 'replay-egg'),
    {type: 'separator'},
    {...petCommand('Sound', 'sound'), type: 'checkbox', checked: sound},
    {...petCommand('Always on Top', 'pin'), type: 'checkbox', checked: pinned},
    {label: 'Quiet Desk', type: 'checkbox', checked: quietDesk, click: toggleQuietDesk},
    {label: 'Pause Animation', type: 'checkbox', checked: paused, click: togglePause},
    {label: 'Click Through', type: 'checkbox', checked: following || passThrough, enabled: !following,
      click: () => {passThrough = !passThrough; dismissPetControls(); notify('click-through', passThrough); refreshTray();}},
    {label: 'Show Pet', click: showPet},
    {label: 'Hide Pet', click: hidePet},
    {label: 'Quit Little Oddlings', click: () => app.quit()}
  ]));
}

function receiveArtwork(message) {
  if (message.following !== following) return;
  const {x, y, width, height} = message;
  if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) {
    artwork = null;
    dismissPetControls();
    return;
  }
  const frame = petWindow.getBounds();
  // The web bridge reports AppKit-style Y. Electron uses top-left Y.
  const top = frame.height - y - height;
  if (x < 0 || top < 0 || x + width > frame.width || y < 0) return;
  artwork = {x, y: top, width, height};
  if (following || message.stationary !== true) return;
  if (!pendingPerch && stayArtwork && Object.keys(artwork).every(key => artwork[key] === stayArtwork[key])) return;
  stayArtwork = artwork;
  const fitted = clampStay({...frame, ...pendingPerch});
  pendingPerch = null;
  if (fitted.x !== frame.x || fitted.y !== frame.y) petWindow.setPosition(fitted.x, fitted.y);
}

function onMessage(event, message) {
  const sender = event.senderFrame;
  if (!sender || sender !== petWindow.webContents.mainFrame || sender.url !== pageURL ||
      !message || typeof message !== 'object') return;
  switch (message.type) {
    case 'load': {
      const saved = readJSON(savePath, 200000);
      void petWindow.webContents.executeJavaScript(`window.__petRestore(${JSON.stringify(saved)})`).catch(() => {});
      notify('pet-scale', petScale);
      notify('quiet-desk', quietDesk);
      return;
    }
    case 'save':
      try {
        const text = message.state;
        if (typeof text !== 'string' || Buffer.byteLength(text) > 200000 || JSON.parse(text)?.version !== 2) return;
        writeJSON(savePath, text);
        notify('save-ok', true);
      } catch {notify('save-error', true);}
      return;
    case 'follow': setFollowing(message.value === true); return;
    case 'follow-tick': followAllowed = message.allowed === true; return;
    case 'artwork': receiveArtwork(message); return;
    case 'fortune': drawFortune(); return;
    case 'pause': togglePause(); return;
    case 'drag': {
      const {dx, dy} = message;
      if (following || !petWindow.isVisible() || ![dx, dy].every(Number.isFinite)) return;
      const frame = petWindow.getBounds();
      frame.x += Math.max(-200, Math.min(200, dx));
      frame.y += Math.max(-200, Math.min(200, dy));
      const next = clampStay(frame, screen.getDisplayNearestPoint(screen.getCursorScreenPoint()));
      petWindow.setPosition(next.x, next.y);
      return;
    }
    case 'pet-menu-open': openPetMenu(message.replay === true); return;
    case 'pointer-regions':
      pointerRegions = Array.isArray(message.regions) ? message.regions.slice(0, 2).filter(rect =>
        rect && [rect.x, rect.y, rect.width, rect.height].every(Number.isFinite) && rect.width > 0 && rect.height > 0) : [];
      pointerCaptured = message.captured === true;
      keyboardControls = message.keyboard === true;
      return;
    case 'pet-scale': {
      if (following || !petWindow.isVisible() || !stayArtwork || !Number.isFinite(message.scale)) return;
      const scale = Math.min(1.8, Math.max(.45, message.scale));
      if (scale === petScale) return;
      const current = petWindow.getBounds();
      const area = displayAt(current, stayArtwork).workArea;
      const next = resizedStay(current, stayArtwork, staySize(scale), scale / petScale, area);
      petScale = scale;
      stayArtwork = next.footprint;
      artwork = next.footprint;
      petWindow.setBounds(next.frame);
      notify('pet-scale', scale);
      return;
    }
    case 'pet-scale-end':
    case 'drag-end': {
      if (following || !petWindow.isVisible()) return;
      savePerch();
      return;
    }
    case 'pin':
      pinned = message.value === true;
      if (!following) petWindow.setAlwaysOnTop(pinned);
      refreshTray();
      return;
    case 'sound': sound = message.value === true; refreshTray(); return;
    case 'hide': hidePet(); return;
  }
}

async function launch() {
  fs.mkdirSync(storage, {recursive: true});
  const saved = readJSON(perchPath, 1024);
  quietDesk = saved?.quietDesk !== false;
  if ([saved?.x, saved?.y].every(Number.isFinite)) pendingPerch = {x: saved.x, y: saved.y};
  if (Number.isFinite(saved?.scale)) petScale = Math.min(1.8, Math.max(.45, saved.scale));
  const size = staySize(petScale);
  const area = screen.getPrimaryDisplay().workArea;
  petWindow = new BrowserWindow({
    ...size,
    x: area.x + Math.max(0, area.width - size.width - 40),
    y: area.y + Math.max(0, area.height - size.height - 30),
    title: 'Little Oddlings', icon: path.join(__dirname, 'pet-icon.png'),
    show: false, frame: false, transparent: true, hasShadow: false,
    resizable: false, skipTaskbar: true, alwaysOnTop: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      partition: 'oddlings-desktop', sandbox: true, contextIsolation: true,
      nodeIntegration: false, devTools: false, backgroundThrottling: false
    }
  });
  restrictWindow(petWindow, bundledURLs);
  setIgnored(true);
  ipcMain.on('oddlings:pet', onMessage);
  tray = new Tray(path.join(__dirname, 'pet-icon.png'));
  tray.setToolTip('Little Oddlings');
  tray.on('click', showPet);
  refreshTray();
  await petWindow.loadFile(page);
  showPet();
  const refit = () => {
    if (!following) petWindow.setBounds(clampStay(petWindow.getBounds()));
  };
  for (const event of ['display-removed', 'display-metrics-changed']) screen.on(event, refit);
  if (smoke) {
    await require('./smoke.cjs').run(petWindow, () => artwork, () => following, storage, updatePetControls, toggleQuietDesk);
    app.quit();
  } else timer = setInterval(followTick, 50);
}

app.setName('Little Oddlings');
if (!smoke && !app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {if (tray) showPet();});
  app.on('window-all-closed', () => app.quit());
  app.on('will-quit', () => {
    clearInterval(timer);
    if (smoke) fs.rmSync(storage, {recursive: true, force: true});
  });
  app.whenReady().then(launch).catch(error => {
    console.error(error);
    if (!smoke) dialog.showErrorBox('Little Oddlings', 'The pet could not start. Check that you extracted the complete app folder.');
    app.exit(1);
  });
}
