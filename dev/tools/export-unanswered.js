#!/usr/bin/env node
/* Lists MCQs that have no answer key, one CSV per bank, so answers can be added in batches.
   Usage: node tools/export-unanswered.js [outFolder]   then fill the "answer" column (A-D) and apply it with
   tools/question-bank-import/apply_answers.py (or ask Claude to apply it). */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), out = process.argv[2] || path.join(root, 'dev', 'question-bank-reports', 'unanswered'); fs.mkdirSync(out, { recursive: true });
const q = (s) => '"' + String(s == null ? '' : s).replace(/"/g, '""').replace(/\s+/g, ' ') + '"';
let all = 0;
for (const f of fs.readdirSync(path.join(root, 'banks')).filter((x) => /^\d+-[a-z]+\.json$/.test(x))) {
  const b = JSON.parse(fs.readFileSync(path.join(root, 'banks', f), 'utf8')), rows = ['id,chapter,question,A,B,C,D,answer'];
  for (const c of b.chapters) for (const m of c.mcq) if (!m.answer) rows.push([m.id, c.number, q(m.question), ...[0, 1, 2, 3].map((i) => q(m.options[i] && m.options[i].en)), ''].join(','));
  fs.writeFileSync(path.join(out, f.replace('.json', '.csv')), '\ufeff' + rows.join('\n')); all += rows.length - 1;
  console.log(f.padEnd(22), rows.length - 1, 'without a key');
}
console.log('total', all);
