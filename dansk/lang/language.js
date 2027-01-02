// Shows Danskdag in a learner's native language. English is written in the page itself, and this file is loaded only when
// another language is chosen. Each language is one file of texts, keyed by the English it replaces, so an English text
// that is added or changed simply stays English until the file has it. Danish is never touched.
//
// Texts may hold {#} for a number, {} for any other text, and plural forms: 'Lesson {#}', '{#} word' → '{1} {1~слово|слова|слів}'.
window.danskdagLanguage=(code,options={})=>{
 const exact=new Map(),patterns=[],memo=new Map(),missing=new Set()
 const forms=options.forms||['one','other'],rule=new Intl.PluralRules(options.locale||code)
 const plural=(n,list)=>{const i=forms.indexOf(rule.select(Number(String(n).replace(',','.'))||0));return list[i<0?list.length-1:i]??list[list.length-1]}
 const letters=s=>s.replace(/\{#?\}|[^\p{L}]/gu,'').length
 function texts(list){
  for(const [from,to] of Object.entries(list)){
   if(!/\{#?\}/.test(from)){exact.set(from,to);continue}
   const kinds=[],source=from.split(/(\{#?\})/).map(part=>{
    if(part==='{#}'){kinds.push('#');return '(\\d[\\d\\p{L}.,:–-]*?|[A-J])'}
    if(part==='{}'){kinds.push('');return '((?!·)(?:(?! · |[.!…] )[^\\n])+?)'}
    return part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
   }).join('')
   const pieces=from.split(/\{#?\}/)
   patterns.push({re:new RegExp('^'+source+'$','u'),to,kinds,weight:letters(from),piece:pieces.reduce((a,b)=>b.length>a.length?b:a,'')})
  }
  patterns.sort((a,b)=>b.weight-a.weight);memo.clear()
 }
 function fill(p,m){
  const args=m.slice(1).map((v,i)=>p.kinds[i]==='#'?v:t(v))
  return p.to.replace(/\{(\d)(?:~([^}]*))?\}/g,(_,n,list)=>list===undefined?args[n-1]:plural(m[n],list.split('|')))
 }
 function whole(s){
  if(exact.has(s))return exact.get(s)
  for(const p of patterns){if(!s.includes(p.piece))continue;const m=p.re.exec(s);if(m)return fill(p,m)}
 }
 // A text can come with an arrow or a tick, or hold several parts with a dot between them, or several sentences.
 function core(s){
  if(exact.has(s))return exact.get(s)
  const m=/^([←↑↓✓✗×＋+•·\s]*)([^]*?)([\s→↗↓↑✓›·●○]*)$/u.exec(s)
  if(m&&(m[1]||m[3])&&exact.has(m[2]))return m[1]+exact.get(m[2])+m[3]
  let found=whole(s)
  if(found!==undefined)return found
  if(m&&(m[1]||m[3])&&m[2]){found=whole(m[2]);if(found!==undefined)return m[1]+found+m[3];if(m[2]!==s&&m[2]){const inner=parts(m[2]);if(inner!==undefined)return m[1]+inner+m[3]}}
  if(/[^.][.:]$/.test(s)){found=whole(s.slice(0,-1));if(found!==undefined)return found+s.at(-1)}
  return parts(s)
 }
 function parts(s){
  for(const [cut,join] of [[/\n/,'\n'],[/ {2,}/,'  '],[/ · /,' · '],[/(?<=[.!?…]|(?:^|[.!?…] )(?:[A-Z][a-z]*(?: [A-Za-z]+){0,5}|[A-Z]+(?: [A-Z]+)*):) /,' '],[/ \/ /,' / '],[/, /,', '],[/ → /,' → ']]){
   const list=s.split(cut)
   if(list.length<2)continue
   // The longest run of parts that is known together wins, because an instruction can be several sentences.
   const done=[];let known=false
   for(let i=0;i<list.length;){
    let end=Math.min(list.length,i+6),found
    if(join===' ')for(;end>i+1;end--){if(i===0&&end===list.length)continue;found=whole(list.slice(i,end).join(join));if(found!==undefined)break}
    else end=i+1
    if(found===undefined){end=i+1;found=core(list[i])}
    if(found!==undefined&&found!==list[i])known=true
    done.push(found??list[i]);i=end
   }
   if(known)return done.join(join)
  }
 }
 function t(s){
  if(typeof s!=='string'||!/[A-Za-z]{2}/.test(s))return s
  if(memo.has(s))return memo.get(s)
  const m=/^(\s*)([^]*?)(\s*)$/.exec(s),line=m[2].replace(/\s+/g,' ')
  const out=/\n| {2}/.test(m[2])?whole(line)??parts(m[2])??core(line):core(line)
  const answer=out===undefined?s:m[1]+out+m[3]
  if(memo.size>6000)memo.clear()
  memo.set(s,answer)
  return answer
 }
 // The course's own tables. Names that saved progress uses as keys stay English here and are translated on screen.
 const say=s=>{if(!s)return s;if(exact.has(s))return exact.get(s);missing.add(s);return s}
 const at=(...fields)=>row=>{for(const i of fields)if(typeof row[i]==='string')row[i]=say(row[i]);return row}
 // A word's meaning depends on the Danish word, so 'ny=new' is looked up as a whole.
 const pairOf=(pair,meaning)=>{if(exact.has(pair))return exact.get(pair);missing.add(pair);return meaning}
 const example=s=>{const [da,en]=s.split('/');return da+'/'+say(en)}
 const tables={
  questions:line=>{const row=line.split('|');row[2]=say(row[2]);return row.join('|')},
  lessons:row=>{
   at(2,10)(row)
   row[3]=row[3].split(';').map(pair=>pair.split('=')[0]+'='+pairOf(pair,pair.split('=')[1])).join(';')
   for(const i of [7,8])row[i]=example(row[i])
   row[9]=row[9].split('/')[0]+'/'+pairOf(row[9],row[9].split('/')[1])
   return row
  },
  practice:at(5),civics:at(6),guide:at(1,2),themes:at(3,4,5,10),sheets:at(6),
  dialogues:row=>row.map(turn=>Array.isArray(turn)?at(...(turn.length===8?[1,3,5,7]:turn.length===5?[1,3,4]:[1,3]))(turn):turn),
  chart:at(4),forms:at(2,4),values:at(2,3),prompts:at(2),writing:at(3)
 }
 const table=(name,list)=>{list.forEach((row,i)=>{list[i]=tables[name](row)});return list}
 // The page is drawn from templates, so new pieces are translated as they arrive, before they are painted.
 const names=['aria-label','placeholder','title','alt'],mine='[lang=da],.wordTile,.wordGhost,[lang=ru],[translate=no],.tutorThread p,.vMeaning,script,style,textarea'
 function text(node){
  const s=node.data
  if(!s||!/[A-Za-z]{2}/.test(s))return
  const host=node.parentElement
  if(!host||host.closest(mine))return
  const out=t(s)
  if(out===s)return
  node.data=out
  if(host.lang==='en')host.lang=code
 }
 function attributes(el,only){
  for(const name of only?[only]:names){
   const s=el.getAttribute(name)
   if(!s||el.closest('[translate=no]')||(name!=='placeholder'&&name!=='aria-label'&&el.closest('[lang=da]')))continue
   const out=t(s);if(out!==s)el.setAttribute(name,out)
  }
 }
 function tree(node){
  if(node.nodeType===3)return text(node)
  if(node.nodeType!==1)return
  attributes(node)
  const walk=document.createTreeWalker(node,5)
  for(let next;next=walk.nextNode();)next.nodeType===3?text(next):attributes(next)
 }
 function watch(){
  document.documentElement.lang=code
  tree(document.documentElement)
  new MutationObserver(list=>{for(const m of list){
   if(m.type==='characterData')text(m.target)
   else if(m.type==='attributes')attributes(m.target,m.attributeName)
   else m.addedNodes.forEach(tree)
  }}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:names})
  const ask=window.confirm.bind(window);window.confirm=s=>ask(t(s))
 }
 return {code,...options,texts,t,table,watch,missing,exact}
}
