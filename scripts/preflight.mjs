import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

assert.equal(
  process.versions.node.split('.')[0],
  '24',
  'Use Node 24'
);

const files = [
  'web/login.html',
  'web/admin.html',
  'engine/hero.webp',
  'engine/manrope.woff2',
  'drizzle/0003_access.sql',
  'worker/index.js',
  'public/robots.txt'
];

for (const file of files) {
  assert.ok(existsSync(file), file);
}

for (const name of ['veersetu', 'discover', 'boards']) {
  const m = await import(
    '../netlify/functions/' + name + '.mjs'
  );

  assert.equal(typeof m.default, 'function');
  assert.ok(m.config.path || m.config.schedule);
}

console.log(
  'Netlify entry points, scheduled handlers and packaged assets loaded.'
);
