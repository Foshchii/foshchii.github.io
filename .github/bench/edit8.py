# Words in order: one builder for lessons, conversations, skills checks and Lillevig.
import re
P='/home/claude/foshchii.github.io/dansk/index.html'; G='/home/claude/foshchii.github.io/dansk/lillevig/game.js'
s=open(P).read(); g=open(G).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
def gsub(a,b):
    global g
    assert g.count(a)==1,(g.count(a),a[:90]); g=g.replace(a,b)
# --- styles
sub('.study #placed{min-height:84px}','')
sub('''.talkPool .action,.talkLine .action{border:1px solid var(--line);box-shadow:0 2px var(--line);font-size:16px;background:var(--surface);color:var(--fg)}
.talkLine .action{color:var(--accent)}''','''.wordTile{border:1px solid var(--line);box-shadow:0 2px var(--line);font-size:16px;background:var(--surface);color:var(--fg)}
.talkLine .wordTile{color:var(--accent)}
/* Words in order: tap, drag or move them with the arrow keys. */
.wordTile{min-height:44px;cursor:grab;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.wordTile:focus-visible,.wordTools .action:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.talkLine{position:relative}
.talkLine.over{border-style:solid;background:var(--soft)}
.talkLine .wordTile.held{border-color:var(--accent)}
.wordTile.pressed{border-color:var(--accent);background:var(--soft)}
.talkPool .wordTile.lifted{opacity:.35;box-shadow:none}
.talkLine .wordTile.lifted{position:absolute;visibility:hidden}
.wordSlot{border:2px dashed var(--accent);background:var(--soft);color:var(--accent);box-shadow:none;opacity:.8;min-height:44px;pointer-events:none}
.talkLine:has(.wordSlot) small{display:none}
.wordGhost{position:fixed;left:0;top:0;margin:0;z-index:90;pointer-events:none;color:var(--accent);border-color:var(--accent);box-shadow:0 12px 28px #0006;transition:none!important}
.wordDragging,.wordDragging *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}
.wordTools .action{min-height:44px}
.wordTools .action[aria-disabled=true]{opacity:.45;cursor:default}
.wordTools .moveWord{min-width:44px;padding-inline:10px;font-size:18px;line-height:1}
.wordBuilder:has(.wordTile:disabled) :is(.talkPool,.wordTools){display:none}
.srOnly{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}''')
# --- the builder
sub('''function cloze(s){let [da,en]=''','''// Puts words in order, the same way in lessons, conversations, skills checks and Lillevig. A press adds or removes a word,
// a drag puts it anywhere, and the arrow keys or the two arrow buttons move it one place. `bank` is the order the words
// wait in, `order` the sentence so far, both as numbers into `words`. `changed(order)` hears about every change.
function wordBuilder(box,{words,bank=words.map((_,n)=>n),order=[],label='Your sentence',changed}){
 const calm=matchMedia('(prefers-reduced-motion: reduce)'),past=[]
 let held=null,drag=null,hush=false
 order=order.slice()
 box.classList.add('wordBuilder')
 box.innerHTML=`<div class="talkLine row wrap" role=group aria-label="${esc(label)}" lang=da></div><div class="row wrap talkPool" role=group aria-label="Words to use" lang=da></div>
 <div class="row wrap wordTools" lang=en>${[['undo','Undo'],['clear','Clear'],['left','←'],['right','→']].map(([id,name])=>'<button type=button class="action soft compact'+(name.length<2?' moveWord':'')+'" data-tool='+id+'>'+name+'</button>').join('')}</div><p class=srOnly role=status lang=en></p>`
 const line=box.querySelector('.talkLine'),pool=box.querySelector('.talkPool'),status=box.querySelector('[role=status]')
 const tool=name=>box.querySelector('[data-tool='+name+']')
 const tiles=words.map((word,n)=>{
  const b=document.createElement('button')
  b.type='button';b.className='action soft compact wordTile';b.dataset.word=n;b.textContent=word
  return b
 })
 const empty=document.createElement('small')
 empty.lang='en';empty.textContent='Tap or drag words here'
 const spot=n=>'“'+words[n]+'” is word '+(order.indexOf(n)+1)+' of '+order.length
 // Lets the words glide to their new places.
 function glide(move){
  const was=calm.matches?null:new Map(tiles.map(t=>[t,t.isConnected&&t.getBoundingClientRect()]))
  move()
  if(was)for(const [t,a] of was){
   const b=a&&a.width&&t.getBoundingClientRect()
   if(b&&b.width&&(Math.abs(a.left-b.left)>1||Math.abs(a.top-b.top)>1))t.animate?.([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)'},{transform:'none'}],{duration:130,easing:'ease-out'})
  }
 }
 function mark(){
  const at=order.indexOf(held)
  if(at<0)held=null
  tiles.forEach((t,n)=>t.classList.toggle('held',n===held))
  for(const [name,off] of [['undo',!past.length&&!order.length],['clear',!order.length],['left',at<1],['right',at<0||at===order.length-1]])tool(name).setAttribute('aria-disabled',String(off))
  for(const [name,way] of [['left','left'],['right','right']])tool(name).setAttribute('aria-label','Move '+(held===null?'a word':'“'+words[held]+'”')+' '+way)
 }
 function place(){
  const at=document.activeElement
  glide(()=>{
   line.replaceChildren(...(order.length?order.map(n=>tiles[n]):[empty]))
   pool.replaceChildren(...bank.filter(n=>!order.includes(n)).map(n=>tiles[n]))
  })
  mark()
  if(at!==document.activeElement&&box.contains(at))at.focus({preventScroll:true})
 }
 function set(next,said,undoing=false){
  if(!undoing)past.push(order)
  order=next;place();status.textContent=said
  changed?.(order.slice())
 }
 const without=n=>order.filter(x=>x!==n)
 function put(n,at){
  const next=without(n)
  next.splice(at,0,n);held=n
  if(next.join()===order.join())return mark()
  set(next,'');status.textContent=spot(n)
 }
 function take(n){if(order.includes(n))set(without(n),'“'+words[n]+'” removed')}
 function shift(by){
  const at=order.indexOf(held)
  if(at<0)return
  if(at+by<0||at+by>=order.length){status.textContent=spot(held);return}
  put(held,at+by)
 }
 box.addEventListener('click',e=>{
  if(hush)return
  const b=e.target.closest('button'),n=b?.dataset.word
  if(!b||b.disabled)return
  if(n!==undefined)return order.includes(+n)?take(+n):put(+n,order.length)
  if(b.getAttribute('aria-disabled')==='true')return
  const act=b.dataset.tool
  if(act==='undo')set(past.length?past.pop():order.slice(0,-1),'Undone',true)
  if(act==='clear')set([],'Sentence cleared')
  if(act==='left')shift(-1)
  if(act==='right')shift(1)
 })
 box.addEventListener('focusin',e=>{
  const n=e.target.dataset.word
  if(n!==undefined&&order.includes(+n)&&!drag){held=+n;mark()}
 })
 box.addEventListener('keydown',e=>{
  const n=e.target.dataset.word
  if(n===undefined||!order.includes(+n)||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  const at=order.indexOf(+n),to={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:order.length-1}[e.key]
  if(to===undefined&&e.key!=='Delete'&&e.key!=='Backspace')return
  e.preventDefault()
  if(to===undefined){take(+n);(tiles[order[Math.min(at,order.length-1)]]||pool.firstChild)?.focus();return}
  held=+n
  if(to<0||to>=order.length)status.textContent=spot(+n)
  else put(+n,to)
 })
 // A mouse lifts a word as soon as it moves. A finger lifts it after a short rest or a sideways move, so a quick swipe
 // up or down that starts on a word still scrolls the page.
 box.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-word]')
  if(!b||b.disabled||e.button||!e.isPrimary||drag)return
  const r=b.getBoundingClientRect()
  drag={b,n:+b.dataset.word,id:e.pointerId,finger:e.pointerType==='touch',x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,ready:e.pointerType!=='touch',at:null}
  if(drag.finger)drag.wait=setTimeout(()=>{if(drag){drag.ready=true;b.classList.add('pressed')}},120)
  document.addEventListener('pointermove',follow);document.addEventListener('pointerup',drop)
  document.addEventListener('pointercancel',stop);document.addEventListener('keydown',quit,true)
 })
 box.addEventListener('touchmove',e=>{if(drag?.ready&&e.cancelable)e.preventDefault()},{passive:false})
 function follow(e){
  if(!drag||e.pointerId!==drag.id)return
  if(!box.isConnected||drag.b.disabled)return stop()
  const x=Math.abs(e.clientX-drag.x),y=Math.abs(e.clientY-drag.y),far=Math.hypot(x,y)
  drag.px=e.clientX;drag.py=e.clientY
  if(!drag.ghost){
   if(!drag.ready){
    if(far<8)return
    if(y>x)return stop()
    drag.ready=true
   }
   if(far<5)return
   lift()
  }
  aim()
 }
 function lift(){
  const {b,n}=drag
  clearTimeout(drag.wait);vocabClose();vocabTouch=null
  try{b.setPointerCapture(drag.id)}catch{}
  getSelection?.()?.removeAllRanges()
  const copy=kind=>{const c=b.cloneNode(true);c.className='action soft compact '+kind;c.removeAttribute('data-word');c.setAttribute('aria-hidden','true');c.tabIndex=-1;return c}
  drag.ghost=copy('wordGhost');drag.slot=copy('wordSlot');drag.from=order.indexOf(n)
  drag.ghost.style.width=b.getBoundingClientRect().width+'px';drag.ghost.style.fontSize=getComputedStyle(b).fontSize
  document.body.append(drag.ghost);document.documentElement.classList.add('wordDragging')
  b.classList.remove('pressed');b.classList.add('lifted')
  edge()
 }
 // Where the word would land: a place in the sentence, or null outside it.
 function landing(){
  const r=line.getBoundingClientRect(),others=order.filter(n=>n!==drag.n).map(n=>tiles[n])
  if(drag.py<r.top-24||drag.py>r.bottom+12||drag.px<r.left-40||drag.px>r.right+40)return null
  if(!others.length)return 0
  const top=t=>r.top+line.clientTop+t.offsetTop,low=t=>top(t)+t.offsetHeight,last=others.at(-1)
  const y=Math.max(top(others[0])+1,Math.min(low(last)-1,drag.py))
  const at=others.findIndex(t=>y<top(t)-3||(y<=low(t)+4&&drag.px<r.left+line.clientLeft+t.offsetLeft+t.offsetWidth/2))
  return at<0?others.length:at
 }
 function aim(){
  drag.ghost.style.transform='translate('+(drag.px-drag.dx)+'px,'+(drag.py-drag.dy-(drag.finger?12:0))+'px) scale(1.05)'
  const at=landing()
  line.classList.toggle('over',at!==null)
  if(at===drag.at&&drag.slot.isConnected)return
  drag.at=at
  glide(()=>{
   if(at!==null)line.insertBefore(drag.slot,order.filter(n=>n!==drag.n).map(n=>tiles[n])[at]||null)
   else if(drag.from<0)drag.slot.remove()
   else pool.insertBefore(drag.slot,bank.slice(bank.indexOf(drag.n)).map(n=>tiles[n]).find(t=>t.parentNode===pool)||null)
  })
 }
 // Near the top or bottom of the screen the page moves along.
 function edge(){
  if(!drag?.ghost)return
  const by=drag.py<56?-8:drag.py>innerHeight-56?8:0
  if(by){const y=scrollY;scrollBy(0,by);if(scrollY!==y)aim()}
  requestAnimationFrame(edge)
 }
 function stop(){
  if(!drag)return
  clearTimeout(drag.wait)
  document.removeEventListener('pointermove',follow);document.removeEventListener('pointerup',drop)
  document.removeEventListener('pointercancel',stop);document.removeEventListener('keydown',quit,true)
  drag.b.classList.remove('pressed','lifted');drag.ghost?.remove();drag.slot?.remove()
  document.documentElement.classList.remove('wordDragging');line.classList.remove('over')
  drag=null
 }
 function drop(e){
  if(!drag||e.pointerId!==drag.id)return
  const {ghost,n,at,from}=drag
  stop()
  if(!ghost)return
  hush=true;setTimeout(()=>hush=false,60)
  if(at!==null)put(n,at);else if(from>=0)take(n);else mark()
 }
 function quit(e){if(e.key==='Escape'&&drag?.ghost){e.preventDefault();e.stopPropagation();stop()}}
 place()
}
function cloze(s){let [da,en]=''')
# --- lessons
a=s.index("function tiles(){\ncontrols.innerHTML='<p>Tap words in order."); b=s.index("}tiles()\n}else{",a)
s=s[:a]+'''controls.innerHTML='<p>Tap or drag the words into order. Tap a placed word to take it out.</p><div id=sentenceWords></div>'+btn('Check sentence','','primary gap','id=sentence disabled')
wordBuilder($('#sentenceWords'),{words:items,changed:order=>{picked=order;reply.innerHTML='';$('#sentence').disabled=picked.length!==items.length}})
$('#sentence').onclick=()=>check(picked.map(n=>items[n]).join(' '))
}else{'''+s[b+len("}tiles()\n}else{"):]
sub("$('#controls input')?.value||$('#placed')?.innerText||''","$('#controls input')?.value||(q.tiles?picked.map(n=>items[n]).join(' '):'')")
sub(",[data-word],.challenge button,#pool button,#placed button,.item,",",[data-word],.challenge button,.item,")
# --- conversations
a=s.index("function tiles(){\ndraft=chosen.map(n=>pool[n]).join(' ')"); b=s.index("\n}\ntiles()\n}\naddAI($('#talkAI')",a)
s=s[:a]+'''wordBuilder(input,{words:pool,label:'Your reply',changed:order=>{draft=order.map(n=>pool[n]).join(' ');$('#talkCheck').disabled=order.length!==pool.length}})
input.querySelector('.wordTools').insertAdjacentHTML('beforeend',btn('Check','','primary','id=talkCheck disabled'))
$('#talkCheck').onclick=()=>respond(draft)'''+s[b+len("\n}\ntiles()"):]
sub("draft='',chosen=[],pool=mixWords(target.split(' '))","draft='',pool=mixWords(target.split(' '))")
# --- skills checks
sub("""(q.tiles?'<p>'+esc(q.tiles.join(' · '))+'</p>':'')+'<input autocomplete=off autocorrect=off""","""q.tiles?'<div data-tiles='+j+'></div><input type=hidden name=q'+j+'>':'<input autocomplete=off autocorrect=off""")
sub("""$('#simForm').onsubmit=e=>{
e.preventDefault()
let form=e.target""","""main.querySelectorAll('[data-tiles]').forEach(el=>{
const j=+el.dataset.tiles,words=list[j].tiles,answer=main.querySelector('[name=q'+j+']')
wordBuilder(el,{words,label:'Answer '+(j+1),changed:order=>answer.value=order.map(n=>words[n]).join(' ')})
})
$('#simForm').onsubmit=e=>{
e.preventDefault()
let form=e.target""")
sub("el.querySelectorAll('input').forEach(input=>input.disabled=true)","el.querySelectorAll('input,.wordTile').forEach(input=>input.disabled=true)")
# --- Lillevig
sub(" main,esc,icon,btn,meter,link,shuffle:mixWords,"," main,esc,icon,btn,meter,link,shuffle:mixWords,words:wordBuilder,")
a=g.index('    const tile = (i, name) =>'); b=g.index('  } else if (x.kind === "basket") {\n    const n = counts(x, v);')
g=g[:a]+'''    const full = order => { $("#lvCheck").disabled = order.length !== x.answer.length; };
    host.words(box, { words: x.answer, bank: a.bank, order: v, changed(order) { a.value = order; $("#lvFeedback").innerHTML = ""; full(order); host.save(); } });
    full(v);
'''+g[b:]
gsub('''  putWord(i) { now.round.attempt.value.push(+i); changed("[data-word]"); },
  takeWord(i) { const a = now.round.attempt; a.value = a.value.filter(n => n !== +i); changed(`[data-word="${i}"]`); },
''','')
open(P,'w').write(s); open(G,'w').write(g)
