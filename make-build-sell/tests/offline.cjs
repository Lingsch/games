'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const pack = require('../tools/pack-offline.cjs');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function testPack() {
  const html = pack();
  assert.match(html, /<html\b[^>]*data-portable="true"/);
  assert.doesNotMatch(html, /<link[^>]*\brel="(?:manifest|apple-touch-icon|stylesheet)"/);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/);
  for (const [file, mime] of [['bolt.svg', 'image/svg+xml'], ['relay.ttf', 'font/ttf']]) {
    const data = fs.readFileSync(path.join(root, file)).toString('base64');
    assert.ok(html.includes('data:' + mime + ';base64,' + data));
  }
  const names = [...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(match => match[1].split('?')[0]);
  const scripts = [...html.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)].map(match => match[1]);
  assert.ok(names.includes('game.js'));
  assert.equal(scripts.length, names.length);
  scripts.forEach((source, index) => {
    new vm.Script(source, { filename: names[index] });
    assert.equal(source.replace(/data:image\/svg\+xml;base64,[\w/+=]+/g, 'bolt.svg')
      .replaceAll('<\\/script', '</script'), read(names[index]).replaceAll('./bolt.svg', 'bolt.svg'));
  });
  return html;
}

async function testWorker(html) {
  const scope = 'https://example.invalid/studio/';
  const handlers = {};
  let waiting = false, claimed = false, requests = 0, reads = 0;
  let server = 200, cacheStatus = 200;
  const self = {
    registration: { scope },
    addEventListener(name, callback) { handlers[name] = callback; },
    async skipWaiting() { waiting = true; },
    clients: { async claim() { claimed = true; } }
  };
  const caches = {
    async open(name) {
      reads++;
      assert.equal(name, 'garage-years:' + scope + ':2');
      return {
        async match(url) {
          assert.equal(url, scope + 'Garage-Years.html');
          if (cacheStatus === 'blocked') throw new Error('Cache unavailable');
          return cacheStatus ? new Response(html, { status: cacheStatus }) : undefined;
        }
      };
    }
  };
  async function fetch() {
    requests++;
    if (!server) throw new Error('Offline');
    return new Response('Network', { status: server });
  }
  vm.runInNewContext(read('sw.js'), { self, caches, URL, Response, fetch });
  function dispatch(name, request) {
    let result;
    handlers[name]({ request, respondWith(p) { result = p; }, waitUntil(p) { result = p; } });
    return result;
  }
  function load(file, overrides = {}) {
    return dispatch('fetch', {
      url: new URL(file, scope).href, mode: 'navigate', method: 'GET', ...overrides
    });
  }
  await dispatch('install');
  await dispatch('activate');
  assert.ok(waiting && claimed);
  assert.equal(requests, 0);
  assert.equal(reads, 0);
  assert.equal(load('engine.js'), undefined);
  assert.equal(load('index.html', { method: 'POST' }), undefined);
  assert.equal(load('Garage-Years.html', { mode: 'cors' }), undefined);
  assert.equal(load('../index.html'), undefined);
  assert.equal(load('https://other.invalid/studio/'), undefined);
  assert.equal(requests, 0);
  for (server of [200, 302, 401, 403, 404]) {
    const response = await load('./');
    assert.equal(response.status, server);
    assert.equal(await response.text(), 'Network');
  }
  assert.equal(reads, 0);
  for (server of [0, 500, 503]) {
    for (const page of ['./?home=1', 'index.html?refresh=1', 'Garage-Years.html']) {
      const response = await load(page);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), html);
    }
  }
  for (cacheStatus of [0, 403, 'blocked']) {
    server = 502;
    assert.equal((await load('./')).status, 502);
    server = 0;
    assert.equal((await load('./')).type, 'error');
  }
}

testWorker(testPack()).then(() => console.log('Offline bundle and service worker checks passed.'));
