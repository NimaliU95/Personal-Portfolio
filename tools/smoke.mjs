import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { html } from './html.mjs';

// Choose a loopback-only ephemeral port; no production requests or credentials.
const listener = createServer();
listener.listen(0, '127.0.0.1');
await once(listener, 'listening');
const { port } = listener.address();
await new Promise((resolve, reject) => listener.close(error => error ? reject(error) : resolve()));
const origin = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], { stdio: 'inherit' });
let exited = false;
const exit = new Promise(resolve => {
  child.once('error', error => { console.error(error); exited = true; resolve(); });
  child.once('exit', () => { exited = true; resolve(); });
});
try {
  let root;
  for (let attempt = 0; attempt < 60; attempt++) {
    assert.ok(!exited, 'Production server exited before readiness');
    try { root = await fetch(origin, { signal: AbortSignal.timeout(1500) }); break; } catch { await delay(500); }
  }
  assert.equal(root?.status, 200, 'Production server failed to become ready');
  assert.match(root.headers.get('content-type'), /text\/html/);
  assert.equal(await root.text(), html, 'Root must serve the canonical portfolio');
  const redirect = await fetch(origin + '/index.html', { redirect: 'manual', signal: AbortSignal.timeout(5000) });
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), '/');
  const resume = await fetch(origin + '/resume.pdf', { signal: AbortSignal.timeout(5000) });
  assert.equal(resume.status, 200);
  assert.match(resume.headers.get('content-type'), /application\/pdf/);
  assert.equal(Buffer.from(await resume.arrayBuffer()).subarray(0, 5).toString(), '%PDF-');
  const missing = await fetch(origin + '/__ci_missing_route__', { signal: AbortSignal.timeout(5000) });
  assert.equal(missing.status, 404);
  await missing.body?.cancel();
  console.log('Production HTTP smoke passed: canonical root, legacy redirect, résumé, and missing route.');
} finally {
  if (!exited) {
    child.kill('SIGTERM');
    await Promise.race([exit, delay(3000)]);
    if (!exited) { child.kill('SIGKILL'); await exit; }
  }
}
