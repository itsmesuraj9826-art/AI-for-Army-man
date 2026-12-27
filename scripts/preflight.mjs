import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

console.log('Checking VeerSetu AI deployment...');

const requiredFiles = [
    'web/login.html',
    'web/admin.html',
    'engine/hero.webp',
    'engine/manrope.woff2',
    'engine/Manrope-LICENSE.txt',
    'drizzle/0000_accounts.sql',
    'drizzle/0001_interviews.sql',
    'drizzle/0002_recruitment.sql',
    'drizzle/0003_access.sql',
    'worker/index.js',
    'public/robots.txt',
    'scripts/local-db.mjs',
    'netlify/functions/veersetu.mjs',
    'netlify/functions/discover.mjs',
    'netlify/functions/boards.mjs',
    'app.mjs',
    'snapshot.mjs',
    'services14.mjs',
    'package.json',
    'package-lock.json',
    'netlify.toml'
];

const missing = [];

for (const file of requiredFiles) {

    if (existsSync(file)) {

        console.log('FOUND:', file);

    } else {

        console.error('MISSING:', file);
        missing.push(file);
    }
}

if (missing.length > 0) {

    console.error('\nALL MISSING FILES:\n');

    missing.forEach(file => {
        console.error(' - ' + file);
    });

    console.error(
        '\nTotal missing files:',
        missing.length
    );

    process.exit(1);
}

assert.equal(
    process.versions.node.split('.')[0],
    '24',
    'Node.js 24 is required'
);

for (const name of [
    'veersetu',
    'discover',
    'boards'
]) {

    const module = await import(
        '../netlify/functions/' + name + '.mjs'
    );

    assert.equal(typeof module.default, 'function');

    assert.ok(
        module.config.path ||
        module.config.schedule
    );
}

console.log('All deployment checks passed.');
