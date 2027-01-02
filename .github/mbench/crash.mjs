// Does the phone version of Safari's engine hold out on the live site? node crash.mjs <on|off|read> webkit
import {createRequire} from 'node:module'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
const {webkit}=createRequire(path.resolve('bench/package.json'))('playwright-core'),mode=process.argv[2];await mkdir('shots',{recursive:true})
let died=0,rounds=0
for(let r=0;r<6;r++){const b=await webkit.launch();let where='start',gone='';b.on('disconnected',()=>{gone||='browser closed'})
 const ctx=await b.newContext({viewport:{width:390,height:800},deviceScaleFactor:2,hasTouch:true,colorScheme:'dark',reducedMotion:'no-preference'});if(mode==='off')await ctx.addInitScript(()=>localStorage['danskdag.motion']='off')
 const p=await ctx.newPage();p.on('crash',()=>gone='page crashed');p.on('close',()=>gone||='page closed')
 try{await p.goto('https://foshchii.com/dansk/');await p.waitForTimeout(2500)
  for(const h of ['','lillevig','exams','','lillevig','lillevig/radio','quest/words','lillevig','','exams','lillevig','']){where=h||'map';await p.evaluate(h=>{document.querySelector('dialog[open]')?.close();location.hash=h;scrollTo(0,0)},h);await p.waitForTimeout(1500)
   if(mode==='read'){const c=p.locator('canvas.picMove').first();if(await c.count()){await c.scrollIntoViewIfNeeded();await p.evaluate(async()=>{const c=document.querySelector('canvas.picMove'),x=c.getContext('2d',{willReadFrequently:true});for(let i=0;i<4;i++){x.getImageData(0,0,c.width,c.height);await new Promise(r=>setTimeout(r,400))}})}}
   if(r<1)await p.screenshot({path:`shots/phone_${mode}-${where.replace('/','_')}.png`})}
  rounds++;console.log('NOTE round',r,'held out, canvases',await p.evaluate(()=>document.querySelectorAll('canvas').length))}catch(e){died++;console.log('NOTE round',r,'DIED at',where,'|',gone,'|',e.message.split('\n')[0])}
 await b.close().catch(()=>{})}
console.log(`SUMMARY webkit phone, motion ${mode}: ${rounds} rounds held out, ${died} died`)
