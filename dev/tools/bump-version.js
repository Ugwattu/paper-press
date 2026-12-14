#!/usr/bin/env node
/* Optional helper. The version lives in ONE file, version.js - you can simply edit its two values by hand.
   This script does the same from a terminal and also refreshes precache.json:  node tools/bump-version.js 50.6.0 [YYYY-MM-DD] */
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', '..', 'version.js');
const [next, dateArg] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(next || '')) { console.error('Give the new version, e.g. node tools/bump-version.js 50.6.0'); process.exit(1); }
const date = /^\d{4}-\d{2}-\d{2}$/.test(dateArg || '') ? dateArg : new Date().toISOString().slice(0, 10);
let s = fs.readFileSync(file, 'utf8');
s = s.replace(/"version"\s*:\s*"[^"]*"/, `"version": "${next}"`).replace(/"date"\s*:\s*"[^"]*"/, `"date": "${date}"`);
fs.writeFileSync(file, s);
require('./build-precache.js'); const j = require('./build-precache.js').build();
fs.writeFileSync(path.join(__dirname, '..', '..', 'precache.json'), JSON.stringify(j, null, 1) + '\n');
console.log(`version.js and precache.json now say ${next} (${date}).`);
