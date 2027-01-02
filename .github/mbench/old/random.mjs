// Random real presses, Back, Forward and reloads in Chrome, to find errors that no planned test thinks of.
// node random.mjs <site folder> <seed> [minutes]
import {createRequire} from 'node:module'
import http from 'node:http'
import {readFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
import {serve,choose} from './native.mjs'
const rq=createRequire(path.resolve('bench/package.json')),{chromium}=rq('playwright-core'),root=path.resolve(process.argv[2]),seed0=+process.argv[3],MIN=+process.argv[4]||5
await mkdir('shots',{recursive:true})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg'}
const server=http.createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const b=await readFile(path.join(root,p));s.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});s.end(serve(p,b))}catch{s.writeHead(404);s.end()}})
await new Promise(r=>server.listen(0,'127.0.0.1',r));const U='http://127.0.0.1:'+server.address().port+'/dansk/'
const browser=await chromium.launch({channel:'chrome'}),errors=new Map(),odd=new Map();let steps=0
async function walk(seed){let n=seed*7919;const rnd=()=>(n=(n*1103515245+12345)%2147483648)/2147483648,pick=a=>a[Math.floor(rnd()*a.length)]
 const ctx=await browser.newContext({viewport:seed%3?{width:390,height:844}:{width:1280,height:800},reducedMotion:'no-preference'});await ctx.route('**/*',r=>r.request().url().startsWith(U.slice(0,-7))?r.continue():r.abort());const p=await ctx.newPage(),trail=[]
 p.on('pageerror',e=>{const k=e.message.slice(0,140);if(!errors.has(k))errors.set(k,'seed '+seed+': '+trail.slice(-7).join(' › ')+' || '+String(e.stack).split('\n').slice(1,6).map(l=>l.trim().replace(/http:[^ )]*?index.html|http:\/\/127[^ )]*?dansk\//,'')).join(' < '))});p.on('dialog',d=>(rnd()<.7?d.accept():d.dismiss()).catch(()=>{}))
 await choose(ctx);await ctx.addInitScript(()=>{try{sessionStorage['danskdag.asGuest']='1'}catch{}});await p.goto(U);const t0=Date.now()
 while(Date.now()-t0<MIN*6e4){steps++;try{const r=rnd()
  if(r<.07){trail.push('Back');await p.goBack({timeout:1500}).catch(()=>{})}else if(r<.09){trail.push('Forward');await p.goForward({timeout:1500}).catch(()=>{})}else if(r<.1){trail.push('reload');await p.reload()}
  else if(r<.13){const h=pick(['quest/affairs','quest/pd3','quest/november','lesson/9/practice','lillevig/radio','round/values','chapter/3','review','exams','conversations/3','lillevig/t08','writing','reading/practice','daily']);trail.push('#'+h);await p.evaluate(h=>{location.hash=h},h)}
  else{const label=await p.evaluate(([a,b,c])=>{const d=document.querySelector('dialog[open]'),vis=e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&!e.disabled&&e.checkVisibility({contentVisibilityAuto:true,visibilityProperty:true})},root=d||document
   const inputs=[...root.querySelectorAll('main input,main textarea,dialog[open] input,main select,#livDrawer textarea')].filter(vis)
   if(inputs.length&&a<.3){const i=inputs[Math.floor(b*inputs.length)];if(i.type==='checkbox'||i.type==='radio')i.click();else if(i.localName==='select'){i.selectedIndex=Math.floor(c*i.options.length);i.dispatchEvent(new Event('change',{bubbles:true}))}else{i.value=['jeg','bor','sit','A','5','om vi har åbent','Jeg bor i Vejle og jeg skal at gå i skole.'][Math.floor(c*7)];i.dispatchEvent(new Event('input',{bubbles:true}));if(i.form&&c<.6)i.form.requestSubmit()}return 'type'}
   const all=[...root.querySelectorAll('button,summary,a[href^="#"]')].filter(vis),inner=all.filter(e=>!e.closest('header')),list=inner.length&&a<.93?inner:all;if(!list.length)return '';const e=list[Math.floor(b*list.length)];if(/print|ics/i.test(e.textContent))return '';const l=(e.getAttribute('aria-label')||e.textContent).trim().replace(/\s+/g,' ').slice(0,30);e.scrollIntoView({block:'center'});e.click();return l},[rnd(),rnd(),rnd()]);trail.push(label)}
  await p.waitForTimeout(60);const bad=await p.evaluate(()=>{const t=document.body.innerText;return (t.match(/Question -\d+ of \d+|Питання -\d+|\{\d\}|\bundefined\b|\bNaN\b|\[object Object\]/)||[])[0]||(document.documentElement.scrollWidth>innerWidth+2?'wider than the screen':'')});if(bad&&!odd.has(bad+location?.hash))odd.set(bad,'seed '+seed+' at '+await p.evaluate(()=>location.hash)+': '+trail.slice(-6).join(' › '))
 }catch(e){if(!/navigat|destroyed|Timeout/i.test(e.message))console.log('lost',e.message.slice(0,120))}}
 await ctx.close()}
globalThis.location=undefined
await Promise.all([0,1,2,3,4].map(i=>walk(seed0*10+i)))
console.log(steps,'steps,',errors.size,'kinds of error,',odd.size,'odd texts');for(const [k,v] of errors)console.log('ERROR ',k,'|',v);for(const [k,v] of odd)console.log('ODD   ',k,'|',v)
await browser.close();server.close();process.exitCode=errors.size||odd.size?1:0
