/* Regression: hiding a loading Unity game must not freeze its initialization. */
const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');
function fixture(deferred) {
  const messages = [], listeners = {}, tasks = new Map();
  let now = 0, next = 0;
  const document = {
    currentScript: {dataset: {game: 'test', ...(deferred ? {ready: 'runtime'} : {})}},
    documentElement: {dataset: {}, classList: {toggle() {}}},
    addEventListener(type, cb) {listeners[type] = cb;},
    querySelector() {return null;}, querySelectorAll() {return [];}, dispatchEvent() {}
  };
  const context = {
    document, parent: {postMessage: m => messages.push(m)}, location: {origin: 'http://local'},
    performance: {now: () => now}, Date: class extends Date {static now() {return now;}},
    localStorage: {getItem() {return null;}, setItem() {}},
    Event: class {}, KeyboardEvent: class {constructor(type, data) {Object.assign(this, {type}, data);}},
    setTimeout(cb, delay) {const id = ++next; tasks.set(id, {cb, due: now + (delay || 0)}); return id;},
    clearTimeout(id) {tasks.delete(id);},
    requestAnimationFrame() {return ++next;}, cancelAnimationFrame() {},
    addEventListener() {}, dispatchEvent() {}
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(require('node:path').join(__dirname, '../game-kit.js'), 'utf8'), context);
  return {context, messages, dom: () => listeners.DOMContentLoaded(), tick(ms) {
    now += ms;
    for (const [id, task] of [...tasks]) if (task.due <= now) {tasks.delete(id); task.cb();}
  }};
}
const delayed = fixture(true);
delayed.dom();
assert.equal(delayed.messages.some(m => m.type === 'pearly:ready'), false);
let initialized = false;
delayed.context.setTimeout(() => {initialized = true;}, 10);
delayed.context.PearlyGame.pause(true);
delayed.tick(10);
assert.equal(initialized, true, 'Initialization continues while readiness is pending');
delayed.context.PearlyGame.ready();
assert.equal(delayed.context.PearlyGame.paused, true, 'Deferred pause applies once ready');
assert.equal(delayed.messages.filter(m => m.type === 'pearly:ready').length, 1);
delayed.context.PearlyGame.ready();
assert.equal(delayed.messages.filter(m => m.type === 'pearly:ready').length, 1);
delayed.context.PearlyGame.pause(false);
assert.equal(delayed.context.PearlyGame.paused, false);
const cancelled = fixture(true);
cancelled.dom();
cancelled.context.PearlyGame.pause(true);
cancelled.context.PearlyGame.pause(false);
cancelled.context.PearlyGame.ready();
assert.equal(cancelled.context.PearlyGame.paused, false);
const legacy = fixture(false);
legacy.dom();
assert.equal(legacy.messages.filter(m => m.type === 'pearly:ready').length, 1, 'Existing games still signal DOM readiness');
console.log('PASS: engine readiness, deferred pause, cancelled pause, one ready message, legacy games');
