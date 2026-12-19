#!/usr/bin/env node
/* Writes a small "summary" for every course into banks/manifest.json.
   The app starts with only the course you are using and shows the other courses from these summaries
   until their banks finish loading in the background. Run via `npm run build`. */
const fs = require('fs'), path = require('path');
const { convert } = require('../../bank-loader.js');
const root = path.join(__dirname, '..', '..'), file = path.join(root, 'banks', 'manifest.json');
function summaryOf(course) {
  const c = convert(JSON.parse(fs.readFileSync(path.join(root, 'banks', course.file), 'utf8')), course.file), m = c.meta;
  const n = Object.values(c.raw).reduce((t, r) => t + (r.m || []).length + (r.s || []).length + (r.l || []).length, 0);
  return { courseId: m.courseId, classNo: m.classNo, subjectId: m.subjectId, classLabel: m.classLabel, classUr: m.classUr, code: m.code, marks: m.marks, times: m.times,
    language: m.language, subject: m.subject, subjectUr: m.subjectUr, alpSummary: m.alpSummary, alpCh: m.alpCh, alpEx: m.alpEx,
    questionCount: n, chapterNumbers: Object.keys(c.raw).map(Number) };
}
if (require.main === module) {
  const man = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (man.courses.some((c) => c.bankCourseId)) throw new Error('alias courses (bankCourseId) are not supported by the progressive loader yet');
  man.courses.forEach((c) => { c.summary = summaryOf(c); });
  fs.writeFileSync(file, JSON.stringify(man, null, 1) + '\n');
  console.log(`manifest summaries written for ${man.courses.length} courses`);
}
module.exports = { summaryOf };
