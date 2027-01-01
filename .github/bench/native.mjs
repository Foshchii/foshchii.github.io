// Lets the checks run in a learner's language. NATIVE=uk opens the site in Ukrainian and remembers the English behind every
// translated text, so that a check can still look for "Continue" or "✓ Correct".
export const NATIVE=process.env.NATIVE||''
export const serve=(p,b)=>{
 if(!NATIVE||!p.endsWith('/lang/language.js'))return b
 const s=String(b),out=s.replace('node.data=out','node.__en=s;node.__out=out;node.data=out').replace('if(out!==s)el.setAttribute(name,out)','if(out!==s){(el.__en??={})[name]=[s,out];el.setAttribute(name,out)}')
 if(out.split('__en').length!==3)throw Error('language.js has changed: '+out.split('__en').length)
 return Buffer.from(out)
}
export const choose=ctx=>NATIVE?ctx.addInitScript(n=>{try{localStorage['danskdag.native']??=n}catch{}},NATIVE):null
function helpers(){
 const shown=e=>e.checkVisibility?.({visibilityProperty:true,opacityProperty:false})&&e.getClientRects().length>0
 const attr=(e,n)=>{const v=e.getAttribute(n),k=e.__en?.[n];return v!==null&&k&&k[1]===v?k[0]:v}
 const words=(e,all)=>{let s='';const walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n;n=walk.nextNode();){const p=n.parentElement;if(p.closest('style,script')||(!all&&!shown(p)))continue;const block=p!==e&&!/^inline/.test(getComputedStyle(p).display);s+=(block?' ':'')+(n.__en&&n.__out===n.data?n.__en:n.data)+(block?' ':'')}return s.replace(/\s+/g,' ').trim()}
 window.__english={shown,attr,words,name:e=>attr(e,'aria-label')||words(e)||attr(e,'title')||''}
 // What looks wrong on the screen now: wider than the screen, a word broken in two, text cut off or hanging out of its button.
 window.__layout=()=>{
  const bad=[],W=Math.min(document.documentElement.clientWidth,screen.width),top=document.querySelector('dialog[open]')||document.body
  if(document.documentElement.scrollWidth>W+1)bad.push('WIDER than the screen by '+(document.documentElement.scrollWidth-W))
  const walk=document.createTreeWalker(top,NodeFilter.SHOW_TEXT),seen=new Set()
  for(let n;n=walk.nextNode();){
   const p=n.parentElement;if(!n.data.trim()||p.closest('style,script,svg,option,.srOnly,.planReader')||!shown(p))continue
   const c=getComputedStyle(p);if(c.clipPath!=='none'||+c.opacity===0||c.display!=='contents'&&p.getBoundingClientRect().width<3)continue
   for(const m of n.data.matchAll(/[\p{L}\p{N}’'-]{4,}/gu)){
    const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length)
    const lines=[...r.getClientRects()].filter(b=>b.width>1),rows=new Set(lines.map(b=>Math.round(b.top/6)));if(!lines.length)continue
    const tell=(k,x='')=>{const key=k+m[0]+p.className;if(seen.has(key))return;seen.add(key);bad.push(k+' “'+m[0]+'” in <'+p.tagName.toLowerCase()+(p.className&&typeof p.className==='string'?'.'+p.className.trim().split(/\s+/).slice(0,2).join('.'):'')+'> “'+(p.textContent.trim().replace(/\s+/g,' ').slice(0,60))+'”'+x)}
    if(rows.size>1&&!/[-’']/.test(m[0]))tell('BROKEN')
    const box=r.getBoundingClientRect(),frame=p.closest('button,a.action,.tag,.badge,.pill,summary,.wordTile')
    if(box.right>W+1||box.left<-1){let s=p,scrolls=false;while(s&&s!==document.body){if(/auto|scroll/.test(getComputedStyle(s).overflowX)&&s.scrollWidth>s.clientWidth)scrolls=true;s=s.parentElement}if(!scrolls)tell('OFF SCREEN')}
    else if(frame){const f=frame.getBoundingClientRect();if(box.right>f.right+1||box.left<f.left-1||box.bottom>f.bottom+2||box.top<f.top-2)tell('OUTSIDE its button')}
    for(let s=p,k=0;s&&s!==document.body&&k<5;s=s.parentElement,k++){const q=getComputedStyle(s);if(/hidden|clip/.test(q.overflowX+q.overflowY)&&q.textOverflow!=='ellipsis'){const f=s.getBoundingClientRect();if(box.right>f.right+2||box.bottom>f.bottom+4&&f.height>10&&q.overflowY!=='visible')tell('CUT')}else if(q.textOverflow==='ellipsis'&&s.scrollWidth>s.clientWidth+1)tell('SHORTENED')}
   }
  }
  // A button that sticks out of the box it stands in.
  for(const e of top.querySelectorAll('button,input,select,.tag')){if(!shown(e)||e.closest('.srOnly,svg'))continue;const b=e.getBoundingClientRect();if(b.width<3)continue
   for(let s=e.parentElement,k=0;s&&s!==top&&k<4;s=s.parentElement,k++){const q=getComputedStyle(s);if(getComputedStyle(e).position==='absolute'||/auto|scroll/.test(q.overflowX))break;if(q.backgroundColor==='rgba(0, 0, 0, 0)'&&!parseFloat(q.borderRightWidth))continue;const f=s.getBoundingClientRect();if(b.right>f.right+1||b.left<f.left-1){const key='S'+e.textContent+s.className;if(!seen.has(key)){seen.add(key);bad.push('SPILLS out of <'+s.tagName.toLowerCase()+'.'+s.className+'> by '+Math.round(Math.max(b.right-f.right,f.left-b.left))+': “'+(e.textContent||e.ariaLabel||'').trim().slice(0,40)+'”')}}break}}
  return bad}
}
// Engines: en=/continue/i or en="Retake" finds buttons by their English name; enl=Meaning finds anything by its English label.
export async function english(selectors,ctx){
 await ctx.addInitScript(helpers)
}
export async function engines(selectors){
 await selectors.register('en',()=>({query(r,s){return this.queryAll(r,s)[0]||null},queryAll(r,s){const {re,flags,text,exact}=JSON.parse(s),x=re!=null?new RegExp(re,flags):null,E=window.__english;return [...r.querySelectorAll('button,[role=button],input[type=submit]')].filter(e=>E.shown(e)&&(n=>x?x.test(n):exact?n===text:n.toLowerCase().includes(text.toLowerCase()))(E.name(e)))}}))
 await selectors.register('enl',()=>({query(r,s){return this.queryAll(r,s)[0]||null},queryAll(r,s){const E=window.__english;return [...r.querySelectorAll('[aria-label]')].filter(e=>E.shown(e)&&E.attr(e,'aria-label')===s)}}))
}
export const byName=(name,exact)=>'en='+JSON.stringify(name instanceof RegExp?{re:name.source,flags:name.flags}:{text:name,exact})
export const textOf=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);return e?window.__english.words(e):''},sel)
