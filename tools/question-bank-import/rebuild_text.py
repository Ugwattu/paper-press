import sys,json,glob,shutil,subprocess,os
sys.path.insert(0,'/home/claude/work')
shutil.rmtree('/home/claude/out/banks',ignore_errors=True); shutil.copytree('/home/claude/out/banks_before_math','/home/claude/out/banks')
import fixmath2
for p in sorted(glob.glob('/home/claude/out/banks/[0-9]*.json')):
    b=json.load(open(p)); fixmath2.process(b); json.dump(b,open(p,'w'),ensure_ascii=False,indent=1)
subprocess.run(['python3','/home/claude/work/fixtables.py'],stdout=subprocess.DEVNULL)
subprocess.run(['python3','/home/claude/work/postfix.py'])
