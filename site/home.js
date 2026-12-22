// SPDX-License-Identifier: MIT
// The front page: one cabinet to play, and every card playing its own demo.
import { Cabinet, fetchGame } from './player/cabinet.js';
import { Machine, parseDemo, demoKeys } from './player/machine.js';
import { Stage } from './player/stage.js';

const hero = document.querySelector('#hero');
fetchGame(hero.dataset.game, 'copy/').then(files => {
  const cabinet = new Cabinet(hero, files);
  new IntersectionObserver(([e]) => { cabinet.visible = e.isIntersecting; if (!e.isIntersecting) cabinet.pause(); }).observe(hero);
}).catch(e => { hero.textContent = e.message; });

// All the cards share one WebGL context, and only those on screen are drawn.
const W = 480, H = 360, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let stage; try { stage = new Stage(document.createElement('canvas')); } catch { /* the titles still work */ }
const cards = [];
const seen = new IntersectionObserver(es => { for (const e of es) { const c = cards.find(c => c.canvas === e.target); c.visible = e.isIntersecting; if (e.isIntersecting && !c.files) start(c); } }, { rootMargin: '200px' });

async function start(c) {
  c.files = await fetchGame(c.url, 'copy/');
  c.machine = new Machine(c.files['RULES.cbl'], c.files.books);
  c.scene = stage.load(c.files['SCENE.cbl'], c.files.books, c.machine.rules);
  c.keys = demoKeys(parseDemo(c.files['demo.txt']));
  for (let i = 0; i < (calm ? 900 : 300); i++) tick(c);
  draw(c);
}
function tick(c) {
  const n = c.keys.next();
  if (n.done) { c.machine.reset(); c.keys = demoKeys(parseDemo(c.files['demo.txt'])); } else c.machine.tick(n.value);
}
function draw(c) { c.scene.draw(c.machine, W, H); c.at.drawImage(stage.canvas, 0, 0); }

if (stage) {
  for (const canvas of document.querySelectorAll('.card canvas')) {
    canvas.width = W; canvas.height = H;
    cards.push({ canvas, at: canvas.getContext('2d'), url: canvas.dataset.game });
    seen.observe(canvas);
  }
  let last = performance.now();
  if (!calm) requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    if (now - last < 30) return;                        // 30 pictures a second is plenty for a card
    const ticks = Math.min(6, Math.round((now - last) * 60 / 1000)); last = now;
    for (const c of cards) if (c.visible && c.scene) { for (let i = 0; i < ticks; i++) tick(c); draw(c); }
  });
}
