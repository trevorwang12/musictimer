import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

assert.equal(process.getuid(), 1000);
assert.equal(process.getgid(), 1000);
const status = fs.readFileSync('/proc/self/status', 'utf8');
for (const field of ['CapInh', 'CapPrm', 'CapEff', 'CapBnd', 'CapAmb']) {
  assert.match(status, new RegExp(`^${field}:\\s+0+$`, 'm'));
}
assert.match(status, /^NoNewPrivs:\s+1$/m);
assert.match(status, /^Seccomp:\s+2$/m);
assert.equal(fs.readFileSync('/sys/fs/cgroup/pids.max', 'utf8').trim(), '128');
assert.equal(fs.readFileSync('/sys/fs/cgroup/memory.max', 'utf8').trim(), '536870912');
const [quota, period] = fs.readFileSync('/sys/fs/cgroup/cpu.max', 'utf8').trim().split(/\s+/).map(Number);
assert.equal(quota / period, 0.5);
const routes = fs.readFileSync('/proc/net/route', 'utf8').trim().split('\n').slice(1);
assert.equal(routes.some(line => line.trim().split(/\s+/)[1] === '00000000'), false);
const probe = `/tmp/isolation-probe-${process.pid}`;
assert.throws(() => fs.writeFileSync(`/app/isolation-probe-${process.pid}`, 'probe'), { code: 'EROFS' });
fs.writeFileSync(probe, '#!/bin/sh\nexit 0\n', { mode: 0o700 });
try {
  const result = spawnSync(probe);
  assert.equal(result.error?.code, 'EACCES');
} finally {
  fs.unlinkSync(probe);
}
for (const path of ['/', '/pomodoro', '/timer/25-minutes-music', '/timer/custom', '/robots.txt', '/sitemap.xml', '/audio/rain.mp3']) {
  const result = await fetch(`http://127.0.0.1:3000${path}`, { signal: AbortSignal.timeout(15000) });
  assert.equal(result.status, 200, path);
  await result.arrayBuffer();
  console.log('HTTP_OK', path);
}
for (const mode of ['timer', 'pomodoro', 'classroom', 'fall', 'halloween', 'christmas', 'tabata', 'seconds']) {
  const response = await fetch(`http://127.0.0.1:3000/api/og?m=25&mode=${mode}`, { signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, mode);
  assert.match(response.headers.get('content-type'), /^image\/png/);
  const image = new Uint8Array(await response.arrayBuffer());
  assert.deepEqual([...image.slice(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  console.log('OFFLINE_OG_OK', mode, image.length);
}
const invalid = await fetch('http://127.0.0.1:3000/api/og?m=0', { signal: AbortSignal.timeout(15000) });
assert.equal(invalid.status, 400);
await invalid.arrayBuffer();
console.log(JSON.stringify({
  passed: true,
  user: '1000:1000',
  capabilities: 'all dropped',
  noNewPrivileges: true,
  seccompFiltering: true,
  appFilesystem: 'read-only',
  tmpfs: 'writable; direct executable launch denied',
  pidsLimit: 128,
  memoryBytes: 536870912,
  cpus: 0.5,
  defaultIPv4Route: false,
  scope: 'Container isolation and HTTP checks, not a host integrity or comprehensive vulnerability assessment'
}));
