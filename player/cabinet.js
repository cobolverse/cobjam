// SPDX-License-Identifier: MIT
// A cabinet: a screen, controls, a speaker and a coin slot that always says
// free play. It runs one game, given its files as text.
import { Machine, Recorder, parseDemo, demoKeys, TICKS_PER_SECOND } from './machine.js';
import { Stage } from './stage.js';
import { KEYNAME } from './names.js';

const KEYMAP = { ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', ArrowUp: 'UP', ArrowDown: 'DOWN', KeyA: 'LEFT', KeyD: 'RIGHT', KeyW: 'UP', KeyS: 'DOWN',
  Space: 'A', Enter: 'A', KeyZ: 'A', KeyX: 'B', ShiftLeft: 'B', ShiftRight: 'B' };
const PAD = { 14: 'LEFT', 15: 'RIGHT', 12: 'UP', 13: 'DOWN', 0: 'A', 1: 'B' };
const LABEL = { LEFT: '←', RIGHT: '→', UP: '↑', DOWN: '↓', A: 'A', B: 'B' };

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

export class Cabinet {
  // files: { 'RULES.cbl', 'SCENE.cbl', 'game.json' (parsed), 'demo.txt', books }
  constructor(root, files, { autoplay = true } = {}) {
    this.files = files; this.info = files['game.json'];
    this.held = { key: new Set(), touch: new Set(), pad: new Set() };
    this.sound = true; this.recorder = new Recorder(); this.attract = autoplay; this.paused = false;
    this.build(root);
    this.stage = new Stage(this.canvas);
    this.load(files);
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.last = performance.now(); this.owed = 0;
    if (this.calm && this.attract) { for (let i = 0; i < 600; i++) this.step(); this.paused = true; }
    this.message();
    requestAnimationFrame(t => this.frame(t));
  }

  /* ---- what you see */
  build(root) {
    root.classList.add('cabinet');
    this.root = root;
    this.glass = el('div', 'glass'); this.glass.tabIndex = 0;
    this.glass.setAttribute('role', 'application');
    this.glass.setAttribute('aria-label', `${this.info.title}, a game. ${Object.entries(this.info.controls).map(([k, v]) => `${KEYNAME[k]}: ${v}`).join('. ')}`);
    this.canvas = el('canvas');
    this.sign = el('button', 'sign'); this.sign.type = 'button';
    this.glass.append(this.canvas, this.sign);
    const bar = el('div', 'bar');
    this.scoreText = el('output', 'score', '0');
    this.pads = el('div', 'pads');
    for (const k of Object.keys(this.info.controls)) {
      const b = el('button', `pad pad-${k.toLowerCase()}`, LABEL[k]); b.type = 'button'; b.setAttribute('aria-label', this.info.controls[k]);
      const set = on => e => { e.preventDefault(); if (on) { this.wake(); b.setPointerCapture(e.pointerId); this.held.touch.add(k); this.tapped?.add(k); } else this.held.touch.delete(k); };
      b.addEventListener('pointerdown', set(true));
      for (const up of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(up, set(false));
      b.addEventListener('contextmenu', e => e.preventDefault());
      this.pads.append(b);
    }
    this.mute = el('button', 'mute', 'Sound on'); this.mute.type = 'button';
    this.mute.addEventListener('click', () => { this.sound = !this.sound; this.mute.textContent = this.sound ? 'Sound on' : 'Sound off'; });
    const label = el('span', 'score-label', 'Score');
    bar.append(label, this.scoreText, this.mute);
    root.append(this.glass, bar, this.pads);

    this.tapped = new Set();           // a press shorter than a tick still counts
    this.sign.addEventListener('click', () => { this.glass.focus({ preventScroll: true }); this.insertCoin(); });
    this.glass.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Escape') { this.pause(); return; }
      const k = KEYMAP[e.code]; if (!k) return;
      e.preventDefault(); if (e.repeat) return;
      if (this.attract || this.paused) { if (k === 'A') this.insertCoin(); return; }
      this.held.key.add(k); this.tapped.add(k);
    });
    this.glass.addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) this.held.key.delete(k); });
    this.glass.addEventListener('focusout', () => { this.held.key.clear(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); });
  }

  /* ---- the program. Both halves compile before either is replaced, and a
     change to SCENE alone doesn't restart the game. */
  load(files) {
    const same = this.machine && !this.failed && files['RULES.cbl'] === this.files['RULES.cbl'] && files.own.every(b => files.books[b] === this.files.books[b]);
    const machine = same ? this.machine : new Machine(files['RULES.cbl'], files.books);
    const scene = this.stage.load(files['SCENE.cbl'], files.books, machine.rules);
    this.scene?.dispose();
    this.files = files; this.machine = machine; this.scene = scene;
    if (!same) { this.recorder = new Recorder(); this.rewindDemo(); if (!this.attract) this.wait = 20; }
    this.failed = null;
    this.message();
  }
  rewindDemo() {
    const text = this.files['demo.txt'];
    this.demo = text ? demoKeys(parseDemo(text)) : null;
    this.demoOver = 0;
  }

  /* ---- playing */
  wake() {
    if (this.attract || this.paused) this.insertCoin();
  }
  // Games stir their dice for as long as they wait, so wait a random moment
  // and then press A for you: the sign was the start button.
  insertCoin() {
    this.audio ??= new (window.AudioContext ?? window.webkitAudioContext)();
    if (this.audio.state === 'suspended') this.audio.resume();
    const fresh = this.attract;
    this.attract = false; this.paused = false; this.last = performance.now(); this.owed = 0;
    if (fresh) { this.machine.reset(); this.recorder = new Recorder(); this.wait = 1 + Math.floor(Math.random() * 60); }
    else if (this.machine.phase !== 1) this.tapped.add('A');
    this.message();
  }
  pause() { if (!this.attract && this.machine.phase === 1) { this.paused = true; this.message(); } }
  message() {
    if (!this.machine) return;
    const { phase } = this.machine, s = this.sign;
    s.className = 'sign';
    if (this.failed) { s.hidden = true; return; }
    if (this.attract) { s.hidden = false; s.classList.add('inviting'); s.textContent = 'Play'; }
    else if (this.paused) { s.hidden = false; s.textContent = 'Paused. Carry on'; }
    else if (phase === 2) { s.hidden = false; s.textContent = `Game over: ${this.machine.score}. Play again`; }
    else if (phase === 0 && !this.wait) { s.hidden = false; s.textContent = 'Start'; }
    else s.hidden = true;
  }

  keys() {
    if (this.attract) {
      const n = this.demo?.next();
      if (n && !n.done) return n.value;
      if (++this.demoOver > 120) { this.machine.reset(); this.rewindDemo(); }
      return new Set();
    }
    if (this.wait) { if (--this.wait === 0) { return new Set(['A']); } return new Set(); }
    const held = new Set([...this.held.key, ...this.held.touch, ...this.held.pad, ...this.tapped]);
    this.tapped.clear();
    return held;
  }
  step() {
    const before = this.machine.phase, held = this.keys();
    this.machine.tick(held);
    if (!this.attract) { if (this.recorder.ticks < 3600) this.recorder.add(held); this.beep(); }
    if (this.machine.phase !== before) { this.message(); this.onphase?.(this.machine.phase); }
  }
  beep() {
    const b = this.machine.beep;
    if (!b || !this.sound || !this.audio) return;
    const t = this.audio.currentTime, o = this.audio.createOscillator(), g = this.audio.createGain();
    o.type = 'square'; o.frequency.value = Math.min(12000, Math.max(20, b.pitch));
    g.gain.setValueAtTime(0.05, t); g.gain.setValueAtTime(0.05, t + b.ms / 1000); g.gain.linearRampToValueAtTime(0, t + b.ms / 1000 + 0.02);
    o.connect(g).connect(this.audio.destination); o.start(t); o.stop(t + b.ms / 1000 + 0.03);
  }
  gamepad() {
    this.held.pad.clear();
    const pad = navigator.getGamepads?.().find(Boolean);
    if (!pad || this.attract) return;
    for (const [i, k] of Object.entries(PAD)) if (pad.buttons[i]?.pressed) this.held.pad.add(k);
    if (pad.axes[0] < -0.5) this.held.pad.add('LEFT'); if (pad.axes[0] > 0.5) this.held.pad.add('RIGHT');
    if (pad.axes[1] < -0.5) this.held.pad.add('UP'); if (pad.axes[1] > 0.5) this.held.pad.add('DOWN');
  }
  frame(now) {
    if (this.gone) return;
    requestAnimationFrame(t => this.frame(t));
    const passed = Math.min(now - this.last, 100); this.last = now;
    if (this.failed) return;
    if (!this.paused && this.visible !== false) {
      this.gamepad();
      this.owed += passed * TICKS_PER_SECOND / 1000;
      try { while (this.owed >= 1) { this.step(); this.owed--; } }
      catch (e) { this.failed = e; this.onfail?.(e); return; }
    }
    this.paint();
  }
  paint() {
    if (this.visible === false) return;
    const width = Math.min(1280, Math.max(320, Math.round(this.glass.clientWidth * Math.min(devicePixelRatio, 2)))), height = Math.round(width * 3 / 4);
    this.scene.draw(this.machine, width, height);
    const score = String(this.machine.score);
    if (this.scoreText.textContent !== score) this.scoreText.textContent = score;
  }
  destroy() { this.gone = true; this.root.replaceChildren(); }
}

// Every file of a game, from the folder it is served from.
export async function fetchGame(url, copyUrl) {
  const text = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`Can't fetch ${u} (${r.status}).`); return r.text(); };
  const info = JSON.parse(await text(url + 'game.json'));
  const own = info.copybooks ?? [], jam = ['JAMCTL', 'JAMSCR', 'JAMINK', 'JAMDRAW'];
  const [rules, scene, demo, ...books] = await Promise.all([text(url + 'RULES.cbl'), text(url + 'SCENE.cbl'), text(url + 'demo.txt'),
    ...jam.map(b => text(`${copyUrl}${b}.cpy`)), ...own.map(b => text(`${url}${b}.cpy`))]);
  return { 'game.json': info, 'RULES.cbl': rules, 'SCENE.cbl': scene, 'demo.txt': demo, own,
    books: Object.fromEntries([...jam, ...own].map((b, i) => [b, books[i]])) };
}
