// Before and after pictures of the level test and the lessons on a phone. node gallery-steps.mjs <site folder> <new|old>
import {createRequire} from 'node:module'
import http from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
const rq=createRequire(path.resolve('bench/package.json')),{chromium}=rq('playwright-core'),root=path.resolve(process.argv[2]),which=process.argv[3]
await mkdir('shots',{recursive:true})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp'}
const server=http.createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const b=await readFile(path.join(root,p));s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(b)}catch{s.writeHead(404);s.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,U=base+'/dansk/'
const browser=await chromium.launch({channel:'chrome'}),ctx=await browser.newContext({viewport:{width:390,height:700},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce',timezoneId:'Europe/Copenhagen',locale:'en-GB'})
await ctx.addInitScript(()=>{sessionStorage['danskdag.asGuest']='1';localStorage['danskdag.v2']??=JSON.stringify({livQuiet:true,course:{done:{0:1,1:1,2:1},steps:{3:5},tests:{},last:3}})})
await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
const p=await ctx.newPage();p.on('dialog',d=>d.accept());let n=0;const shot=async(name,full)=>{await p.waitForTimeout(250);await p.screenshot({path:`shots/${which}_${++n}-${name}.png`,fullPage:!!full})}
const go=async h=>{await p.goto(U+'#course');await p.waitForTimeout(300);await p.goto(U+'#'+h);await p.waitForTimeout(700)}
const box='#levelTest > .panel > label > input',one=()=>p.evaluate(()=>!!document.querySelector('.oneByOne'))
await go('placement');await shot('test-start');const keys=await p.evaluate(()=>[3,7,9,16,19,24,28,34,36,39,45,50,54,60,63,69].map(i=>cloze(lessons[i][9]).key))
console.log(which,'test',await p.evaluate(()=>(document.documentElement.scrollHeight/innerHeight).toFixed(1)),'screens')
for(let j=0;j<16;j++){await p.locator(box).nth(j).tap();await p.keyboard.type(j===9?'behandler':j>12?'':keys[j]);if(j===2)await shot('test-question');if(await one()&&j<15)await p.locator('.stepBar .primary').tap()}
await p.locator('#levelTest > button').tap();await p.waitForTimeout(500);await shot('test-result');console.log(which,'corrections',await p.evaluate(()=>(document.documentElement.scrollHeight/innerHeight).toFixed(1)),'screens')
if(await one()){await p.locator('.stepMarks button').nth(9).tap();await shot('test-correction')}else{await p.evaluate(()=>document.querySelectorAll('#levelTest > .panel')[9].scrollIntoView());await shot('test-correction')}
await go('lesson/4/practice');await p.locator('#controls input').tap();await p.keyboard.type('Mi');await shot('lesson-typed');if(await p.locator('.stepLinks button').count()){await p.locator('.stepLinks button').first().tap();await shot('lesson-previous')}
await p.goto(U+'#course');await p.waitForTimeout(300);await p.goto(U+'#lesson/4/practice');await p.waitForTimeout(500);await shot('lesson-back')
await browser.close();server.close()
