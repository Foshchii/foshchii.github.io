P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
i=s.index(" // Where the word would land: a place in the sentence, or null outside it."); j=s.index(" function aim(){",i)
s=s[:i]+''' // Where the word would land: the place in the sentence that ends up nearest to the word being dragged, or null outside
 // the sentence. It lays the words out in rows for each place, so the answer never depends on what is moving right now.
 function landing(){
  const r=line.getBoundingClientRect(),css=getComputedStyle(line),px=name=>parseFloat(css[name])||0
  if(drag.py<r.top-24||drag.py>r.bottom+12||drag.px<r.left-40||drag.px>r.right+40)return null
  const {n,h,wide}=drag,others=order.filter(x=>x!==n),room=line.clientWidth-px('paddingLeft')-px('paddingRight')
  const cx=drag.px-drag.dx+wide[n]/2-r.left-line.clientLeft-px('paddingLeft'),cy=drag.py-drag.dy-r.top-line.clientTop-px('paddingTop')
  const off=(x,row)=>Math.hypot(cx-x,2.5*(cy-row*(h+px('rowGap'))))
  let best=0,near=Infinity
  for(let at=0;at<=others.length;at++){
   let x=0,row=0
   for(const word of [...others.slice(0,at),n]){
    const end=x
    if(x&&x+wide[word]>room+1){x=0;row++}
    if(word===n){
     // The start of a row is also the end of the row above.
     const away=Math.min(off(x+wide[n]/2,row),!x&&row?off(Math.min(end+wide[n]/2,room),row-1):Infinity)
     if(away<near-.5){near=away;best=at}
    }
    x+=wide[word]+px('columnGap')
   }
  }
  return best
 }
'''+s[j:]
sub("dy:e.clientY-r.top,ready:","dy:e.clientY-r.top,h:r.height,ready:")
sub("  drag.ghost=copy('wordGhost')","  drag.wide=tiles.map(t=>t.getBoundingClientRect().width)\n  drag.ghost=copy('wordGhost')")
sub("drag.ghost.style.width=b.getBoundingClientRect().width+'px'","drag.ghost.style.width=drag.wide[n]+'px'")
sub("  if(e.key==='Escape'&&!dialog.open&&!pane&&!find('#livNudge').hidden)dismiss()","  if(e.key!=='Escape'||dialog.open)return\n  if(!pane&&!find('#livNudge').hidden)dismiss()\n  // A button that was switched off while it was sending leaves the focus on the page.\n  if(pane&&document.activeElement===document.body)close()")
sub("out.textContent='Prompt copied.'","out.textContent=isLiv?'Copied. Paste it into your AI chat.':'Prompt copied.'")
sub("It takes the exercise along, ready to paste into any AI chat you use.","It takes the exercise and your recent results along, ready to paste into any AI chat you use.")
open(P,'w').write(s)
p='/home/claude/bench/after.mjs';t=open(p).read()
t=t.replace("[side==='before'?b.x+4:b.x+b.width-4,b.y+b.height/2]","[side==='before'?b.x-3:b.x+b.width+4,b.y+b.height/2]")
t=t.replace("q=await W('for','.talkLine').boundingBox();await drag(W('ordene.','.talkLine'),q.x+q.width-3,","q=await W('for','.talkLine').boundingBox();box=await p.locator('.talkLine').boundingBox();await drag(W('ordene.','.talkLine'),Math.min(q.x+q.width+40,box.x+box.width-4),")
t=t.replace("await drag(W('Jeg','.talkLine'),q.x+q.width-4,q.y+q.height/2,{rest:0,steps:6})","await drag(W('Jeg','.talkLine'),q.x+q.width-10,q.y+q.height/2,{rest:0,steps:6})")
t=t.replace("await drag(W(last,'.talkLine'),end.x+end.width-3,","await drag(W(last,'.talkLine'),Math.min(end.x+end.width+40,box.x+box.width-4),")
t=t.replace("filter(e=>e.getClientRects().length&&!e.closest('.livHello'))","filter(e=>e.getClientRects().length&&!e.closest('.livHello')&&(e.matches('summary')||!e.closest('details:not([open])')))")
open(p,'w').write(t)
