// node join.mjs <page> : puts made-up records of one learner together, and checks that nothing done in either is lost.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const s=readFileSync(process.argv[2],'utf8'),part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
const code=part('function joinProgress(','// What a device holds from practice')
const make=(r=null,daily=false)=>new Function('r','daily','sheetLimit',code+';return {joinProgress,joinDrafts}')(r,daily,12)
const {joinProgress,joinDrafts}=make(),copy=x=>structuredClone(x)
let n=0;const test=(name,f)=>{f();n++;console.log('PASS',name)}
const sheet=(t,i)=>({sheet:t.toString(36)+'-'+i,title:'T'+i,score:3,total:5})
const A={wins:{1:true,2:true},mastered:{1:{a:1}},errors:{'x':1},saved:{w1:true},checks:{1:[1]},
 due:{1:{date:'2027-01-08',n:3}},cards:{hus:{date:'2026-12-30',level:0}},vocabulary:{hus:{date:'2027-01-01',level:1,meaning:'house'}},
 activity:{'2027-01-01':['a','b'],'2026-12-31':['a']},history:[sheet(9000,1),sheet(5000,2)],course:{done:{a:1},tests:{a:8},missed:{q1:1},steps:{b:2},last:3},
 convo:{solved:{c1:1},retry:{},steps:{c2:1}},lillevig:{lit:{s1:{seen:5,ok:1}},signals:{},bottles:{},rounds:{},partial:{},pairs:4,pilot:true,ears:false},
 liv:{days:{'2027-01-01':{grammar:[5,1]}},log:[['2027-01-01','a','jeg',1],['2027-01-01','a','jeg',1]]},day:{date:'2027-01-01',done:[1]},focus:null,formScores:{f:false},paperScores:{p:{total:4}},runs:{},size:16}
const B={wins:{3:true},mastered:{1:{a:2},4:{}},errors:{'y':1},saved:{w2:true},checks:{1:[2],2:[3]},
 due:{1:{date:'2027-01-02',n:1},5:{date:'2027-01-03',n:1}},cards:{hus:{date:'2027-01-08',level:3}},vocabulary:{hus:{date:'2027-01-04',level:2},bil:{date:'2027-01-02',level:1}},
 activity:{'2027-01-01':['b','c'],'2026-12-30':['z']},history:[sheet(7000,3),sheet(5000,2)],course:{done:{b:1},tests:{a:6,b:9},missed:{q2:1},steps:{a:3,c:1},last:5},
 convo:{solved:{c3:1},retry:{c1:1},steps:{c2:3}},lillevig:{lit:{s1:{seen:9,ok:2},s2:{seen:1}},pairs:6,pilot:false,ears:true},
 liv:{days:{'2027-01-01':{grammar:[3,1],history:[1,0]},'2026-12-31':{words:[2,2]}},log:[['2027-01-01','a','jeg',1],['2026-12-31','b','du',0]]},day:{date:'2027-01-01',done:[1,2]},focus:{keys:['a','b'],done:['a']},formScores:{f:true},paperScores:{p:{total:7},q:{total:1}},runs:{k:{answers:{a:1}}},newer:{kept:1},draft:{x:'never from the cloud'}}
test('everything done on either side is kept',()=>{const m=joinProgress(copy(A),copy(B));assert.deepEqual(Object.keys(m.wins),['1','2','3']);assert.deepEqual(Object.keys(m.errors),['x','y']);assert.deepEqual(Object.keys(m.saved),['w1','w2']);assert.deepEqual(m.activity,{'2027-01-01':['a','b','c'],'2026-12-31':['a'],'2026-12-30':['z']});assert.deepEqual(m.course,{done:{a:1,b:1},tests:{a:8,b:9},missed:{q1:1,q2:1},steps:{b:2,c:1},last:5});assert.deepEqual(m.convo.solved,{c1:1,c3:1});assert.equal(m.convo.steps.c2,3);assert.equal(m.newer.kept,1);assert.equal(m.formScores.f,true);assert.equal(m.paperScores.p.total,7);assert.equal(m.size,16)})
test('a review that was practised last decides the date',()=>{const m=joinProgress(copy(A),copy(B));
 assert.equal(m.due[1].date,'2027-01-08','n:1 due 2 Jan = studied 1 Jan; n:3 due 8 Jan = studied 1 Jan: a tie keeps mine')}) 
test('a card or word practised last keeps its step, and a word keeps its meaning',()=>{const m=joinProgress(copy(A),copy(B));
 assert.equal(m.cards.hus.level,3);assert.deepEqual(m.vocabulary.hus,{date:'2027-01-04',level:2,meaning:'house'});assert.ok(m.vocabulary.bil);assert.ok(m.due[5])
 const x=joinProgress({due:{k:{n:0,date:'2027-01-05'}}},{due:{k:{n:3,date:'2027-01-09'}}});assert.equal(x.due.k.n,0,'answered wrongly on 5 Jan, after the 2 Jan success')})
test('results are in one list, newest first, none twice',()=>{const m=joinProgress(copy(A),copy(B));assert.deepEqual(m.history.map(h=>h.title),['T1','T3','T2'])
 const old={title:'old',score:1},o=joinProgress({history:[sheet(9000,1),old]},{history:[sheet(9500,4),copy(old)]});assert.deepEqual(o.history.map(h=>h.title),['T4','T1','old'])})
test('an open list of results is the same list afterwards',()=>{const a=copy(A),list=a.history,wins=a.wins;joinProgress(a,copy(B));assert.equal(a.history,list);assert.equal(a.wins,wins);assert.equal(list.length,3)})
test('a mistake put right later stays right, one made later comes back',()=>{
 const wrong={errors:{k:true},due:{k:{n:0,date:'2026-12-30'}}},right={errors:{},due:{k:{n:1,date:'2027-01-02'}}}
 assert.deepEqual(joinProgress(copy(wrong),copy(right)).errors,{});assert.deepEqual(joinProgress(copy(right),copy(wrong)).errors,{})
 const again={errors:{k:true},due:{k:{n:0,date:'2027-01-03'}}};assert.deepEqual(joinProgress(copy(right),copy(again)).errors,{k:true})})
test('Lillevig keeps all lamps, the later visit, and the highest count',()=>{const l=joinProgress(copy(A),copy(B)).lillevig;assert.equal(l.lit.s1.ok,2);assert.ok(l.lit.s2);assert.equal(l.pairs,6);assert.equal(l.pilot,true);assert.equal(l.ears,true)})
test('two devices that share a past do not count the same answers twice',()=>{const m=joinProgress(copy(A),copy(B)).liv;assert.deepEqual(m.days,{'2027-01-01':{grammar:[5,1],history:[1,0]},'2026-12-31':{words:[2,2]}});assert.equal(m.log.length,3)})
test('adding the same guest progress again changes nothing',()=>{const a=joinProgress(copy(A),copy(B),true),once=copy(a);joinProgress(a,copy(B),true);assert.deepEqual(a,once)})
test('separate practice adds up',()=>{const g=copy(B);g.liv.log=[['2027-01-01','z','ny',1]];const m=joinProgress(copy(A),g,true);assert.deepEqual(m.liv.days['2027-01-01'].grammar,[8,2]);assert.equal(m.liv.log.length,3);assert.equal(m.lillevig.pairs,10)})
test('a new account takes the whole guest record',()=>{const e={size:16,wins:{},errors:{},mastered:{},history:[],draft:{}},m=joinProgress(copy(e),copy(A),true);for(const k of Object.keys(A))if(!['focus'].includes(k))assert.deepEqual(JSON.parse(JSON.stringify(m[k])),A[k],k);assert.deepEqual(m.draft,{})})
test('an unfinished round and today’s set go on',()=>{const m=joinProgress(copy(A),copy(B));assert.deepEqual(m.focus.keys,['a','b']);assert.deepEqual(m.day.done,[1,2]);const open=copy(B);assert.deepEqual(joinProgress({focus:{keys:['q'],done:[]}},open).focus.keys,['q'])})
test('the exercise that is open is not replaced',()=>{const run={answers:{a:1}},j=make(run).joinProgress,m=j({runs:{k:run}},{runs:{k:{answers:{a:1,b:2}},m:{answers:{}}}});assert.equal(m.runs.k,run);assert.ok(m.runs.m);assert.equal(joinProgress({runs:{k:{answers:{a:1}}}},{runs:{k:{answers:{a:1,b:2}}}}).runs.k.answers.b,2)})
test('a quest handed in on one side is not under way again',()=>{
 const before={runs:{7:{answers:{1:'A'}},test7:{end:5,answers:{1:'B'}},3:{answers:{1:'A'}}},history:[sheet(5000,2)]},after={runs:{3:{answers:{1:'A'}},7:{answers:{1:'A'}}},history:[{...sheet(9000,1),id:7,msg:'Timed drill · 3 / 5'},sheet(5000,2)]}
 for(const [a,b] of [[before,after],[after,before]]){const m=joinProgress(copy(a),copy(b));assert.deepEqual(Object.keys(m.runs),['3','7']);assert.equal(m.history.length,2)}
 const practised=copy(after);delete practised.runs[7];practised.history[0].msg='Practice · 4 / 5';const m=joinProgress(copy(before),practised);assert.deepEqual(Object.keys(m.runs),['3','test7'])
 const run=before.runs.test7;assert.equal(make(run).joinProgress({...before,runs:{test7:run}},copy(after)).runs.test7,run)
 assert.deepEqual(Object.keys(joinProgress(copy(before),copy(after),true).runs),['3','7','test7'])})
test('answer sheets: the open one counts before a finished one, and the fuller before the emptier',()=>{
 const done={finished:true,a:{1:'x',2:'y',3:'z'}},open={a:{1:'q'}},more={a:{1:'q',2:'w'}}
 assert.deepEqual(joinDrafts({p:copy(done)},{p:copy(open)}).p,open);assert.deepEqual(joinDrafts({p:copy(open)},{p:copy(done)}).p,open);assert.deepEqual(joinDrafts({p:copy(open)},{p:copy(more)}).p,more);assert.deepEqual(joinDrafts({p:copy(more)},{p:copy(open)}).p,more)
 assert.deepEqual(joinDrafts({c:[true,false]},{c:[true,true]}).c,[true,true])})
test('written texts: an empty one is filled, two different ones are both kept, once',()=>{
 const m=joinDrafts({a:'',b:'Kære Anna, tak for brevet.',c:'samme tekst her',n:3,quizSheets:[1]},{a:'Hej med dig',b:'Hej Bo, jeg skriver nu.',c:'samme tekst her',n:5,d:{x:1},quizSheets:[2]})
 assert.equal(m.a,'Hej med dig');assert.equal(m.b,'Kære Anna, tak for brevet.\n\n— Written while logged out —\n\nHej Bo, jeg skriver nu.');assert.equal(m.c,'samme tekst her');assert.equal(m.n,3);assert.deepEqual(m.quizSheets,[2,1]);assert.deepEqual(m.d,{x:1})
 const twice=joinDrafts(copy(m),{b:'Hej Bo, jeg skriver nu.'});assert.equal(twice.b,m.b)})
test('odd or damaged records do no harm',()=>{for(const x of [null,undefined,7,'x',[],{wins:null,history:{},liv:3,course:'a',lillevig:[],errors:5,due:{a:null}}]){const m=joinProgress(copy(A),x);assert.deepEqual(m.wins,A.wins);assert.deepEqual(m.history,A.history)}
 joinProgress({due:{a:null},liv:{},course:null},copy(B));joinProgress({},copy(A))})
console.log(n+' checks pass')
