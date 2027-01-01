P='/home/claude/foshchii.github.io/dansk/index.html'
s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
sub(".talkLine{position:relative}",".talkLine{position:relative;align-content:flex-start}\n.talkLine small{line-height:44px}")
sub("   else pool.insertBefore(drag.slot,bank.slice(bank.indexOf(drag.n)).map(n=>tiles[n]).find(t=>t.parentNode===pool)||null)\n  })\n","   else pool.insertBefore(drag.slot,bank.slice(bank.indexOf(drag.n)).map(n=>tiles[n]).find(t=>t.parentNode===pool)||null)\n  })\n  // The sentence keeps its rows while a word is in the air, so the place under the finger doesn't slip away.\n  line.style.minHeight=line.offsetHeight+'px'\n")
sub("line.classList.remove('over')\n  drag=null","line.classList.remove('over');line.style.minHeight=''\n  drag=null")
open(P,'w').write(s)
p='/home/claude/bench/after.mjs';t=open(p).read()
t=t.replace("[lab,s.line]);await p.click('[data-tool=right]');","[lab,s.line]);await p.click('[data-tool=right]',{force:true});")
open(p,'w').write(t)
