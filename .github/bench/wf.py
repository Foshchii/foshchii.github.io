# wf.py <uk|all> : writes the workflow for the temporary branch
import sys
uk=[f+' . '+s for f in ('joining.mjs','weak.mjs') for s in ('phone','tablet','computer')]+[f'layout.mjs . {w}:{i}/2' for w in (320,360,390,820,1280) for i in (0,1)]+['layout.mjs . 1024:0/1','layout.mjs . 390:0/1:dark']
uk+=[f'do.mjs . {s}:{g}' for s in ('phone','tablet','computer') for g in ('lesson','tests','steps','kept','quiz','talk','forms','values','draft','words','harbour','papers')]
press=[f'press.mjs . {w}:{i}/{n} 11' for w,n in (('practised',5),('desk',4),('member',4),('owner',2),('new',2)) for i in range(n)]
uk+=press+['random.mjs . 1 5','random.mjs . 2 5']
en=['weak.mjs . '+s for s in ('phone','tablet','computer')]+[ 'after.mjs . '+x for x in 'header find beginner returning back links keyboard lesson cover scan play order worder chat wchat round small stale'.split()]+['old29.mjs . '+x for x in ('lessons','finales','stories','flow','layout light','layout dark')]+[f'first.mjs . after D0{i}' for i in range(1,5)]+[f'random.mjs . {i} 5' for i in (1,2,3)]+['server.mjs . '+x for x in 'sync login invites ai stay bar places axe'.split()]+[u for u in uk if u.startswith('do.mjs')]+press+[f'layout.mjs . {w}:{i}/2' for w in (320,360,390,820) for i in (0,1)]
kit=['after.mjs . '+x for x in 'worder chat wchat find header round beginner returning links lesson play small stale'.split()]+['server.mjs . '+x for x in ('places','stay','sync','login')]
parts=['NATIVE=uk node .github/bench/'+x for x in uk]+([] if sys.argv[1]=='uk' else ['node .github/bench/'+x for x in en])
parts+=['node .github/bench/gallery-steps.mjs . new','node .github/bench/gallery-steps.mjs old old'] if len(sys.argv)>2 and 'gallery-steps' in sys.argv[2] else []
parts+=['SHEET=560 NATIVE=uk node .github/bench/gallery.mjs . phone','SHEET=900 NATIVE=uk node .github/bench/gallery.mjs . computer'] if len(sys.argv)>2 and sys.argv[2]=='gallery' else []
if len(sys.argv)>2 and 'changed' in sys.argv[2]:
    # What a change to lessons, tests and conversations touches, for a quicker last round.
    pressed=["ONLY='^(course|placement|lesson|chapter|conversations|forms|proofreading|chart|review)' %snode .github/bench/press.mjs . %s:%d/3 6"%(l,w,i) for l,w in (('','practised'),('','desk'),('','member'),('NATIVE=uk ','practised')) for i in range(3)]
    parts=pressed+[p for p in parts if not any(k in p for k in ('press.mjs','joining','gallery','first.mjs','random.mjs . 3'))]
elif len(sys.argv)>2: parts=[p for p in parts if any(k in p for k in sys.argv[2].split(','))]
wk=['ENGINE=webkit node .github/bench/do.mjs . '+x for x in ('phone:steps','phone:kept','computer:kept')]+['ENGINE=webkit NATIVE=uk node .github/bench/do.mjs . phone:steps','ENGINE=webkit NATIVE=uk node .github/bench/joining.mjs . phone','ENGINE=webkit node .github/bench/joining.mjs . computer']+([] if sys.argv[1]=='uk' else ['ENGINE=webkit node .github/bench/'+x for x in kit])
if len(sys.argv)>2 and 'webkit-do' in sys.argv[2]: wk=[x for x in wk if 'do.mjs' in x]
if len(sys.argv)>2 and 'webkit-kept' in sys.argv[2]: wk=[x for x in wk if ':kept' in x]
q=lambda l:'['+', '.join('"'+x+'"' for x in l)+']'
steps='''      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 22
      - run: mkdir bench && echo '{"private":true}' > bench/package.json && npm install --prefix bench playwright-core@1.56.1 axe-core@4.10.3
'''
end='''      - run: ${{ matrix.part }}
      - run: python3 -m pip -q install pillow && python3 .github/bench/sheet.py ${{ contains(matrix.part,'gallery') && 'single' || 'x' }}
        if: always()
'''
out='''# Temporary: simulated walkthroughs of Danskdag in Ukrainian. Never merged.
name: Danskdag Ukrainian checks (temporary)
on:
  push:
    branches: [claude/danskdag-ukrainian-checks]
permissions:
  contents: read
concurrency:
  group: danskdag-ukrainian-checks
  cancel-in-progress: true
jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 16
    strategy:
      fail-fast: false
      matrix:
        part: '''+q(parts)+'''
    steps:
'''+steps+end
if len(sys.argv)<3 or 'webkit' in sys.argv[2] or 'changed' in sys.argv[2]: out+='''  webkit:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    strategy:
      fail-fast: false
      matrix:
        part: '''+q(wk)+'''
    steps:
'''+steps+'''      - run: cd bench && npx playwright-core install --with-deps webkit
'''+end
open('/home/claude/checks/.github/workflows/danskdag-ukrainian-checks.yml','w').write(out);print(len(parts),'jobs')
