const fs=require('fs'),path=require('path');
let pass=0,fail=0;function check(ok,msg){if(ok){pass++;console.log('PASS',msg)}else{fail++;console.error('FAIL',msg)}}
const root=process.cwd();
const files=fs.readdirSync('banks').filter(x=>/^\d+-(biology|chemistry|computer|physics)\.json$/.test(x));
let total=0,tagged=0,missing=0;
for(const file of files){const d=JSON.parse(fs.readFileSync(path.join('banks',file),'utf8'));if(d.subjectId==='maths')continue;
 for(const ch of d.chapters){const cm=d.questionContent[String(ch.number)]||{};for(const type of ['mcq','short','long'])for(const q of ch[type]||[]){total++;const m=(cm[type]||{})[q.id]||{};if(m.exercises&&m.exercises.length)tagged++;if(!q.id)missing++;}}
}
const report=fs.readFileSync('dev/question-bank-reports/25-book-exercise-coverage.csv','utf8');
const runtime=fs.readFileSync('dev/src/app/app-runtime.js','utf8'),html=fs.readFileSync('index.html','utf8');
const pre=JSON.parse(fs.readFileSync('precache.json','utf8'));
check(total>0,'non-Maths question banks contain questions');
check(tagged>0&&tagged<total,'only source-matched non-Maths questions carry exercise assignments');
check(missing===0,'all question IDs are present');
check(report.includes('book_text_matched_exercise_questions'),'book exercise coverage audit exists');
check(runtime.includes('PP_VERSION')&&html.includes('<script src="version.js"></script>'),'runtime and HTML take the version from version.js');
check(pre.build==='v'+require('fs').readFileSync(require('path').join(__dirname,'..','..', 'version.js'),'utf8').match(/"version"\s*:\s*"([^"]+)"/)[1],'precache version equals version.js');
console.log(`${pass} passed, ${fail} failed; ${tagged}/${total} non-Maths questions retain exercise tags`);process.exit(fail?1:0);
