const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {setTimeout: delay} = require('node:timers/promises');
const {artworkOnScreen} = require('./geometry.cjs');

async function waitFor(check, label) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await check()) return;
    await delay(50);
  }
  assert.fail(label);
}

async function run(window, getArtwork, isFollowing, storage, hover, toggleQuietDesk) {
  const js = script => window.webContents.executeJavaScript(script);
  await waitFor(getArtwork, 'The bundled page must send its artwork footprint to the shell.');
  const home = window.getBounds();
  const pet = artworkOnScreen(home, getArtwork());
  assert.equal(await js("document.querySelector('.controls').hidden"), true);
  hover({x: pet.x + pet.width / 2, y: pet.y + pet.height / 2}, performance.now());
  await waitFor(() => js("!document.querySelector('#pet-menu').hidden"), 'Hover must reveal the compact menu button.');
  assert.equal(await js("document.querySelector('.controls').hidden"), true);
  await js("document.querySelector('#follow').click()");
  await waitFor(isFollowing, 'The follow command must change the native mode.');
  assert.equal(window.getBounds().width, 170);
  await js("window.oddlingsDesktop.postMessage({type:'follow',value:false})");
  await waitFor(() => !isFollowing(), 'The pet must return to Stay.');
  assert.deepEqual(window.getBounds(), home);
  await waitFor(() => js("!document.body.classList.contains('following') && !document.querySelector('#fortune').disabled"),
    'The page must finish restoring Stay and enable its controls.');
  await js("Math.random=()=>.99;document.querySelector('#fortune').click()");
  await waitFor(() => js("document.querySelector('#fortune-result').textContent==='大凶'"),
    'Drawing an unlucky fortune must work through the native bridge.');
  await js("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
  assert.equal(await js("document.querySelector('#egg-stage').hidden"), true);
  await js("document.querySelector('#change').click()");
  const savePath = path.join(storage, 'pet-save.json');
  await waitFor(() => {
    if (!fs.existsSync(savePath)) return false;
    const save = JSON.parse(fs.readFileSync(savePath, 'utf8'));
    return save.version === 2 && save.selected === 'moss';
  }, 'The new companion selection must save locally.');
  assert.equal(await js('typeof window.oddlingsHost'), 'undefined');
  toggleQuietDesk();
  const perchPath = path.join(storage, 'desk-perch.json');
  assert.equal(JSON.parse(fs.readFileSync(perchPath, 'utf8')).quietDesk, false);
  toggleQuietDesk();
  assert.equal(JSON.parse(fs.readFileSync(perchPath, 'utf8')).quietDesk, true);
  await js("document.querySelector('#invite-toy').click()");
  await waitFor(() => js("!document.querySelector('.invitation-ball').hidden"),
    'The manual ball game must still work in Quiet Desk mode.');
  console.log('Desktop smoke checks passed: pet interactions, Quiet Desk, and local saves.');
}

module.exports = {run};
