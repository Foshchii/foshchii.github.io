"use strict";
(() => {
const $ = (sel, parent=document) => parent.querySelector(sel);
const $$ = (sel, parent=document) => [...parent.querySelectorAll(sel)];
const data = JSON.parse($("#content").textContent);
const stories = data.stories;
const paths = stories.flatMap(s => s.paths);
const esc = x => String(x).replace(/[&<>"']/g, s => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s]));
const art = (id,cls=id) => `<svg aria-hidden="true" class="${cls}"><use href="#${id}"/></svg>`;
const icons = {
  play:"M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15",
  bottles:"M7 3h10M9 3v6l-4 5v5a2 2 0 002 2h10a2 2 0 002-2v-5l-4-5V3M6 15q3-2 6 0t6 0",
  post:"M3 5h18v14H3zM3 6l9 7 9-7M3 18l6-7m12 7-6-7",
  album:"M9 3h6m-8 4h10l1 11H6zM5 21h14M12 10v5",
  lab:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  guide:"M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h4",
  prefs:"M3 6h4m5 0h9M3 18h9m5 0h4M12 6a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0m5 12a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0",
  right:"M4 12h16m-7-7 7 7-7 7", left:"M20 12H4m7-7-7 7 7 7",
  up:"M12 20V4m-7 7 7-7 7 7", down:"M12 4v16m-7-7 7 7 7-7",
  close:"M6 6l12 12m0-12L6 18", plus:"M5 12h14M12 5v14", check:"M4 13l5 5L20 6",
  audio:"M3 9v6h4l5 4V5L7 9ZM16 9q3 3 0 6m3-9q6 6 0 12", stop:"M6 6h12v12H6z",
  flip:"M2 6h8v13H2zm11-1 7-2 2 13-7 2z", undo:"M9 5l-5 5 5 5M4 10h10a5 5 0 010 10h-3",
  sparkle:"M10 3l2.5 7 6.5 2-6.5 2.5L10 21l-2-6.5L2 12l6-2zm9 0v5m-2.5-2.5h5",
  bulb:"M9 17c0-3-4-4-4-8a7 7 0 0114 0c0 4-4 5-4 8H9zm1 4h4",
  retry:"M3 10a9 9 0 118 11M3 4v6h6", external:"M10 5H4v15h15v-6M13 4h7v7m0-7L9 15",
  bag:"M3 8h18l-2 13H5zm5 1V6a4 4 0 018 0v3", pin:"M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1116 0zm-5 0a3 3 0 11-6 0 3 3 0 016 0",
  timer:"M9 2h6m-3 0v3m9 8.5a9 8.5 0 11-18 0 9 8.5 0 0118 0zm-9-5v5l4 1",
  arrow:"M9 5l7 7-7 7", talk:"M3 5h18v12H10l-5 4v-4H3zM8 10h8"
};
const icon = key => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
const btn = (act, label, css="btn", arg="", extra="") =>
  `<button type="button" class="${css}" data-do="${act}" data-x="${esc(arg)}" ${extra}>${label}</button>`;
const url = (href, label) => `<a class="ref" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon("external")}</a>`;
const ref = (k,label) => url(data.refs[k].url, label || data.refs[k].title);
const links = ids => ids.map(id => ref(id)).join(" ");
const tag = (x,c="") => `<span class="pill ${c}">${esc(x)}</span>`;
const da = x => `<span lang="da">${esc(x)}</span>`;
const arrow = icon("right");
const main = $("#main"), modal = $("#popup");
const day = (n=0) => {
  const now = new Date();
  now.setDate(now.getDate()+n);
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
};
const shuffle = a => {
  const x = a.slice();
  for (let j=x.length-1; j>0; j--) {
    const i = Math.floor(Math.random()*(j+1));
    [x[i],x[j]]=[x[j],x[i]];
  }
  return x;
};
const byId = (xs,id) => xs.find(x=>x.id===id);
const announce = message => { $("#heard").textContent=message; };
const storeKey = "lillevig.independent.v1";
const blank = () => ({ version:1, at:"bakery", rounds:{}, lit:{}, bottles:{}, signals:{}, partial:{}, prefs:{ears:false,still:false}, post:{}, mail:null, lab:{}, exam:"PD2", pairs:0 });
let state = blank(), persistent=true;
function warn(msg) {
  persistent=false;
  $("#warning").hidden=false;
  $("#warning").textContent=msg;
  $("#stored").textContent="This visit only · not saving";
}
try {
  const raw = localStorage.getItem(storeKey);
  if (raw) {
    const parsed = JSON.parse(raw);
    const record=v=>v && typeof v==="object" && !Array.isArray(v);
    const valid = parsed?.version===1 && ["rounds","lit","post","prefs","lab","bottles"].every(k=>record(parsed[k])) &&
      ["signals","partial"].every(k=>!(k in parsed)||record(parsed[k])) &&
      ["lit","post","signals"].every(k=>Object.values(parsed[k]||{}).every(v=>typeof v?.due==="string" && typeof v?.seen==="string")) &&
      Object.values(parsed.partial||{}).every(v=>record(v?.attempt));
    if (!valid || !byId(stories,parsed.at) || !["PD2","PD3"].includes(parsed.exam)) throw new Error("incompatible version");
    for(const [key,r] of Object.entries(parsed.rounds)){
      if(!byId(stories,key)||!r?.attempt||![0,1,2,3,4].includes(r.step)||(r.step>=2&&![0,1].includes(r.branch)))throw new Error("invalid round");
    }
    state={...state,...parsed};
  }
} catch (err) {
  warn(err.name==="SecurityError"?"Storage is off. You can play, but progress will last only for this visit.":`Cannot read saved play (${err.name}). Existing data won’t be overwritten. Clear it in Settings to start over.`);
}
function save() {
  if (persistent) {
    try { localStorage.setItem(storeKey,JSON.stringify(state)); }
    catch(err) { warn(`Storage unavailable (${err.name}). Your progress and drafts will last only for this visit. Copy any writing before you leave.`); }
  }
  const score=paths.filter(p=>state.lit[p.id]).length;
  $("#nLit").textContent=score+" / 8";
  $("#score").setAttribute("aria-label",`Album and review. ${score} of 8 lanterns lit`);
  document.body.classList.toggle("still",!!state.prefs.still);
}
function schedule(previous, aided) {
  const n = aided ? 0 : Math.min(4,(previous?.n??-1)+1);
  return {n, due:day([1,3,7,14,30][n]), seen:day(), first:previous?.first || day(),
          recalled:!!previous?.recalled || (!aided && !!previous && previous.seen<day())};
}
const due = p => !!state.lit[p.id] && state.lit[p.id].due<=day();
function focusOn(el, scroll=true) {
  if (!el) return;
  el.focus({preventScroll:true});
  const r=el.getBoundingClientRect();
  if (scroll && (r.top<7 || r.bottom>innerHeight-5)) el.scrollIntoView({block:"nearest"});
}
function show(html, focus="h1") {
  stopSound();
  main.innerHTML=html;
  if (focus) {
    window.scrollTo(0,0);
    const title = $(focus,main);
    if (title) { title.tabIndex=-1;focusOn(title,false); }
  }
}
function head(title,sub,back="play",label="Harbour") {
  return `<div class="subhead"><div><div class="cap">${esc(sub)}</div><h1>${esc(title)}</h1></div>
    <a class="btn small" href="#${back}">${icon("left")} ${esc(label)}</a></div>`;
}
function wide(act,arg,title,desc,ic="sparkle",cls="") {
  return btn(act,`<span class="orb ${ic==="lab"?"mint":"sunny"}">${icon(ic)}</span><span><b>${esc(title)}</b><small>${esc(desc)}</small></span>${icon("arrow")}`,"wide "+cls,arg);
}
function openPopup(title,body) {
  $(".dialogue",modal).innerHTML=`<div class="stack"><div class="between"><h2 id="modalTitle">${esc(title)}</h2>
    ${btn("close",icon("close"),"round","",'aria-label="Close"')}</div>${body}</div>`;
  if (!modal.open) modal.showModal();
  focusOn($(".round",modal));
}
$("#preferences").innerHTML=icon("prefs");
$("#preferences").onclick=()=>openPopup("Play your way",`
  <label class="testbox"><input data-pref="ears" type="checkbox" ${state.prefs.ears?"checked":""}>
  <span><b>Listen first</b><br><small>Hide written clues until you ask. You can always show the words.</small></span></label>
  <label class="testbox"><input data-pref="still" type="checkbox" ${state.prefs.still?"checked":""}>
  <span><b>Keep the harbour still</b><br><small>Turn off decorative motion. Your device’s reduced-motion preference always wins.</small></span></label>
  <p class="muted">No microphone, account, lives or streaks. Play with sound or text. Progress and practice drafts stay in this browser if storage is available.</p>
  ${btn("close","Back to play","btn main")}
  ${btn("askReset","Clear Lillevig progress","link sober")}`);
$("#about").onclick=()=>openPopup("About Lillevig",`<p>A fictional Danish harbour festival. Original practice, not a course certificate, official exam or immigration assessment.</p>
  <p><b>This is a pilot.</b> A fluent Danish teacher has not checked it yet, so trust your teacher or course book if they disagree.</p>
  <p>The voice is synthetic Danish, not a native speaker. Capitals in the shadowing cues suggest emphasis, not phonetic spelling.</p>
  <p class="muted">Nothing you type is sent anywhere. Progress stays in this browser, apart from your Danskdag progress.</p>
  <div>${ref("VOICE","Piper · Danish voice card")} <a class="ref" href="../">Back to Danskdag</a></div>`);
let audio=null, talking=null;
function stopSound() {
  $$("audio").forEach(a=>a.pause());
  if (audio) { audio.pause(); audio.onended=null; audio.onerror=null; }
  if (talking) { talking.innerHTML=talking.dataset.original; talking.classList.remove("active");talking.setAttribute("aria-pressed","false"); }
  audio=talking=null;
}
function soundControls(id) {
  return `<div class="audioline">${btn("audio",icon("audio")+" Listen","voice",id,'aria-pressed="false"')}${btn("slow","0.8× Slow","voice slow",id,'aria-pressed="false"')}</div>`;
}
function listen(btnEl, slow) {
  const same=btnEl===talking;
  stopSound();
  if (same) return;
  const src=data.voice[btnEl.dataset.x];
  const failed=()=>{
    const parent=btnEl.closest(".cueAudio, .speech, .soundbox");
    stopSound();
    if (parent) {
      const details=$("details",parent);
      if (details) details.open=true;
      const message=$(".audioerror",parent);
      if (message) { message.hidden=false; message.textContent="Audio unavailable. The Danish text is here instead."; }
    }
  };
  if (!src) { failed(); return; }
  const player=new Audio(src);
  audio=player; talking=btnEl;
  btnEl.dataset.original=btnEl.innerHTML;
  btnEl.classList.add("active");btnEl.setAttribute("aria-pressed","true");
  btnEl.innerHTML=icon("stop")+" Stop";
  player.playbackRate=slow ? .8 : 1;
  player.onended=stopSound; player.onerror=failed;
  player.play().catch(()=>{ if(audio===player)failed(); });
}
const audioError='<div class="audioerror muted" role="alert" hidden></div>';
function speech(x) {
  const line=`<p lang="da" class="${x.cue.length>76?"long":""}">${esc(x.cue)}</p>`;
  const transcript=state.prefs.ears ? `<details class="transcript"><summary>Show Danish text</summary>${line}</details>` : line;
  return `<div class="speech">${art("pip")}<div class="words">${transcript}${soundControls(x.id)}${audioError}</div></div>`;
}
const newRound=()=>({step:0,branch:-1,helped:false,attempt:{}});
const current=()=>byId(stories,state.at)||stories[0];
const round=()=>state.rounds[current().id]??=newRound();
const activePath=()=>current().paths[round().branch];
let echo=null, match=null;
const run=()=>echo?.round||round();
const activity=()=>echo ? (echo.signal?.task||echo.bottle?.task||echo.path.echo) : round().step===0?current().intro:activePath()?.tasks[round().step-2];
const activeSteps=[1,2,2,3,3];
const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const dueSignals=()=>data.signals.filter(x=>state.signals[x.id]?.due<=day());
function scene() {
  const s=current(), earned=paths.filter(p=>state.lit[p.id]);
  const places=[[18,29.6],[51,80],[40.2,17.2],[79.1,26.5]];
  const pins=stories.map((z,i)=>{
    const count=z.paths.filter(p=>state.lit[p.id]).length;
    return btn("place",`<i>${i+1}</i><span>${z.label}</span>${count?art("lantern","signal"):""}`,"pin"+(count===2?" done":""),z.id,
      `style="left:${places[i][0]}%;top:${places[i][1]}%" data-s="${i}" aria-label="${i+1}. ${z.label}, ${z.level}, ${count} of 2 lanterns" aria-pressed="${s===z}" title="${z.label} · ${z.level}"`);
  }).join("");
  return `<section class="map" aria-label="Choose any of four locations"><div class="land" style="--dusk:${earned.length*.105}">
      ${$("#scene").innerHTML}<div class="skycard"><b>Lillevig</b><small lang="da">Havnefest</small></div>${pins}</div>
    <div class="mapfoot"><div><b>${earned.length===8?"The harbour is glowing!":"Light up the harbour"}</b>
    <small>${earned.length===0?"Pick a place. Each story has two endings.":earned.length+" of 8 lanterns · Nothing fades if you take a break."}</small></div>
    <div class="string" aria-hidden="true">${paths.map(p=>art("lantern",state.lit[p.id]?"on":"off")).join("")}</div></div></section>`;
}
function drawWorld(move=false) {
  const count=paths.filter(due).length;
  show(`<div class="world">${scene()}<section id="quest" class="card stack" aria-labelledby="qt"></section>
    <section class="rack" aria-label="Other ways to play">
    ${btn("bottles",`<span class="orb">${icon("bottles")}</span><span>Drift mail<small>${dueSignals().length?dueSignals().length+" to revisit":"72 lessons · 24 finales"}</small></span>`,"")}
    ${btn("pairs",`<span class="orb mint">${icon("flip")}</span><span>Quick pairs<small>Four matches · 1 min</small></span>`,"")}
    ${btn("album",`<span class="orb sunny">${icon(count?"retry":"sparkle")}</span><span>${count?count+" to revisit":"My lanterns"}<small>${count?"A new twist on each clue":"Play another ending"}</small></span>`,"")}
    </section></div>`,null);
  $$("[data-light]",main).forEach(el=>el.classList.toggle("on",!!state.lit[el.dataset.light]));
  [".shop",".ferry",".tower"].forEach((k,i)=>$(k,main).classList.toggle("litup",stories[[0,1,3][i]].paths.some(p=>state.lit[p.id])));
  drawQuest(move);
}
function progressTitle() {
  const s=current(), n=echo?1:activeSteps[round().step];
  if(echo?.signal)return `<div class="between">${tag("Lesson "+echo.signal.number+" / 72","lilac")}${tag(echo.signal.level)}</div>`;
  if(echo?.bottle)return `<div class="between">${tag("Drift mail · "+echo.bottle.chapter+" / 24","lilac")}${tag(echo.bottle.level)}</div>`;
  return `<div class="questhead"><div class="between"><span class="kicker">${echo?"Encore":`<span class="where">${stories.indexOf(s)+1} · ${da(s.place)}</span>`} ${tag(s.level)}</span>
    <span class="muted">${echo?"One new twist":`<span class="when">${s.minutes} min · </span>${n} of 3`}</span></div>
    <div class="steps" aria-hidden="true">${Array.from({length:echo?1:3},(_,i)=>`<i class="${i+1<n?"past":i+1===n?"now":""}"></i>`).join("")}</div></div>`;
}
function drawQuest(move=true) {
  stopSound();
  const el=$("#quest"), r=run(), s=current(), a=r.attempt;
  const title=t=>`<h1 tabindex="-1" id="qt">${esc(t)}</h1>`;
  if (!echo && r.step===1) {
    el.innerHTML=progressTitle()+title("Pick your story")+
      `<div class="speech">${art("pip")}<p>${esc(s.fork)}</p></div>`+s.paths.map((path,i)=>
        wide("branch",i,path.choice,path.location+" · "+(state.lit[path.id]?"Lantern lit · Play again":"New ending"),i?"pin":"talk")).join("")+
      `<p class="muted">No wrong turn. Come back for the other ending whenever you like.</p>`;
  } else if (!echo && r.step===4) {
    const path=activePath(), alt=s.paths[1-r.branch], next=stories[(stories.indexOf(s)+1)%stories.length];
    el.innerHTML=`<div class="between"><span class="kicker">${r.repeat?"A story revisited":"Lantern collected"}</span>${tag(path.location,"sunny")}</div>
      <div class="stamp">${art("lantern")}</div>${title(path.name)}<p>${esc(path.ending)}</p>
      <div class="soundbox aside stack tight"><div class="cap">Take this phrase with you</div>
      <h3 lang="da">${esc(path.phrase)}</h3><p>${esc(path.gloss)}</p>${soundControls(path.id)}${audioError}
      <details><summary>Try saying it out loud</summary><p>${da(path.shadow)}</p>
        <p class="gamehelp">${esc(path.speak)}</p><details><summary>One way to say it</summary>${da(path.example)}</details></details></div>
      <p class="muted">${r.helped?"Practised with help. Your lantern is yours to keep.":"You finished this route."} ${due(path)?"A fresh twist is ready in My lanterns.":"Look in My lanterns for a new twist on another day."}</p>
      ${btn("place","Visit the "+next.label.toLowerCase()+" "+arrow,"btn main",next.id)}
      <div class="between">${btn("alternate",esc(alt.choice),"link")}${btn("replay","Play again","link sober")}</div>`;
  } else {
    const x=activity();
    const mail=echo?.signal||echo?.bottle;
    if (a.passed && echo?.signal) {
      const t=echo.signal, b=data.bottles[t.chapter-1], last=t.number%3===0;
      const next=last?b:data.signals[t.number];
      el.innerHTML=progressTitle()+title(a.shown?"One way to do it":"Signal received!")+`<div class="completed">${art("pip")}<b>${da(solution(x))}</b></div>
        <div class="aside stack tight"><div class="cap">${esc(t.skill)}</div><p>${esc(x.why)}</p></div>
        ${speech(x)}<p class="muted">${r.helped?"Practised with support.":"Solved without a clue."} Revisit on ${esc(state.signals[t.id].due)}. No streak to lose.</p>
        ${btn("bottle",(last?"Play the chapter finale":"Next quick reply")+" "+arrow,"btn main",next.id)}
        ${btn("twist",icon("flip")+" Try a plot twist","btn",t.id)}
        ${btn("bottles","All messages","link sober")}`;
    } else if (a.passed && echo?.bottle) {
      const b=echo.bottle, left=data.bottles.filter(v=>!state.bottles[v.id]);
      const next=data.signals[(b.chapter*3)%72];
      el.innerHTML=progressTitle()+title("Message delivered!")+`<div class="completed">${art("pip")}<b>${da(solution(x))}</b></div>
        <p>${esc(x.why)}</p><div class="aside stack tight"><h2>Make it your own</h2><p>${esc(b.turn)}</p>
        <details><summary>Write your reply instead</summary>${draft("reply-"+b.id,"Your reply",3)}</details>
        <details class="soundbox"><summary>Try it, then compare</summary><p>${da(b.model)}</p>${soundControls(b.id+"a")}${audioError}</details></div>
        <p class="fine">${r.helped?"Solved with help":"Solved"} · ${24-left.length} of 24 messages delivered · spoken reply not graded</p>
        ${b.chapter===24?btn("home","Back to the harbour "+arrow,"btn main"):
          btn("bottle","Start chapter "+(b.chapter+1)+" "+arrow,"btn main",next.id)}
        <div class="between">${btn("bottles","All messages","link sober")}${btn("replayFinale","Play again","link",b.id)}</div>`;
    } else if (a.passed) {
      const answer=solution(x);
      el.innerHTML=progressTitle()+title(echo?"Encore complete":a.shown?"We did it together":"Godt klaret!")+
        `<div class="completed">${art("lantern")}<b>${da(answer)}</b></div><p>${esc(x.why)}</p>
        <div class="soundbox">${speech(x)}</div>`+
        (echo?`<p class="muted">${esc(echo.message)}</p>${btn("album","My lanterns "+arrow,"btn main")}`:
          btn("advance",["Choose a path","", "Next clue", "Light the lantern"][r.step]+" "+arrow,"btn main"))+
        `<p class="fine">${echo?"Review · never a grade":esc(s.skill)+" · "+(r.helped?"Practising with support":"Free play")}</p>`;
    } else {
      prepare(x,a);
      el.innerHTML=`<div class="taskTitle">${progressTitle()}${title(x.title)}</div>`+speech(x)+`<p class="gamehelp">${esc(x.instruction)}</p>
        <div class="controls" id="controls"></div>
        <div id="tips" class="tip" ${a.hint?"":"hidden"}><b>Little clue · </b>${esc(x.hint)} ${btn("show","Show me how","link")}</div>
        <div id="result" role="status" class="msg" hidden></div>
        <div class="act">${btn("hint",icon("bulb")+(a.hint?"Hide clue":"Hint"),"btn","",`aria-expanded="${!!a.hint}" aria-controls="tips"`)}
          ${btn("check",({basket:"Pack it",clock:"Set sail",tiles:"Say it",walk:"Check route",choice:"Send reply"})[x.kind]+" "+arrow,"btn main")}</div>
        ${mail?btn("bottles","All messages","link sober"):echo?btn("album","Back to my lanterns","link sober"):r.step>=2?btn("returnFork","Choose a different path","link sober"):""}`;
      controls();
    }
  }
  if (move) {
    focusOn($("#qt"),false);
    const rect=el.getBoundingClientRect();
    if (rect.top<0 || rect.bottom>innerHeight) window.scrollTo(0,Math.max(0,window.scrollY+rect.top-12));
  }
  save();
}
function prepare(x,a) {
  if(x.kind==="tiles"&&!a.bank) {
    a.bank=shuffle(x.answer.map((_,i)=>i));
    if (a.bank.every((k,i)=>k===i)) a.bank.reverse();
  }
  if (a.value===undefined) a.value=({basket:[],clock:x.initial,tiles:[],walk:"",choice:-1})[x.kind];
}
function atTime(t) { return [Math.floor(t/60),t%60].map(n=>String(n).padStart(2,"0")).join(":"); }
const face = t => `<svg class="clockface" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="47" fill="#fff8de" stroke="#ffc579" stroke-width="4"/>
  ${Array.from({length:12},(_,i)=>`<path d="M50 10v6" stroke="#516476" stroke-width="2.5" transform="rotate(${i*30} 50 50)"/>`).join("")}
  <g stroke-linecap="round"><path d="M50 50V28" stroke="#243f55" stroke-width="6" transform="rotate(${t/2} 50 50)"/>
  <path d="M50 51V17" stroke="#c64837" stroke-width="4" transform="rotate(${t*6} 50 50)"/></g>
  <circle cx="50" cy="50" r="5" fill="#213b53"/></svg>`;
const directions = {N:["up","north",-3],W:["left","west",-1],E:["right","east",1],S:["down","south",3]};
function coords(start,moves) { return [...moves].reduce((cells,k)=>[...cells,cells.at(-1)+directions[k][2]],[start]); }
function choices(xs,selected,act="pick") {
  const labeled=xs.every(ch=>/^[A-Z](?:$| · )/.test(ch));
  return xs.map((ch,i)=>btn(act,(labeled?"":`<span aria-hidden="true" class="letter">${letters[i]}</span>`)+da(ch),"opt",i,`aria-pressed="${i===selected}"`)).join("");
}
function controls(focus=null) {
  const x=activity(), a=run().attempt, v=a.value, region=$("#controls");
  if (x.kind==="basket") {
    const counts=x.items.map((_,i)=>v.filter(n=>n===i).length);
    region.innerHTML=`<div class="tray">${x.items.map((food,i)=>btn("addFood",
      `<span class="plus">${icon("plus")}</span>${art(food,"food")}<b lang="da">${esc(food)}</b>`,"stock",i,`aria-label="Add ${esc(food)}. In bag: ${counts[i]}"`)).join("")}</div>
      <div class="bag">${icon("bag")}<span>Bag · ${v.length}</span><div class="items">${!v.length?"Empty for now":counts.map((n,i)=>n?
        `<span class="token">${art(x.items[i],"food")}<span class="sr" lang="da">${esc(x.items[i])}</span>×${n}</span>`:"").join("")}</div>
      ${btn("undo",icon("undo"),"round","",`aria-label="Remove the last item" ${v.length?"":"disabled"}`)}</div>`;
    if(focus)announce("In your bag: "+counts.map((n,i)=>`${x.items[i]} ${n}`).join(", "));
  } else if(x.kind==="clock"){
    const dial=(val,n,unit)=>`<div class="dial">${btn("time",`+${n===60?1:n}`,"",n,`aria-label="Add ${unit}"`)}<b>${val}</b>
      ${btn("time",`−${n===60?1:n}`,"",-n,`aria-label="Subtract ${unit}"`)}</div>`;
    const [h,m]=atTime(v).split(":");
    region.innerHTML=`<div class="clock">${face(v)}${dial(h,60,"one hour")}<span>:</span>${dial(m,15,"15 minutes")}</div>`;
    if(focus)announce(atTime(v));
  } else if(x.kind==="walk"){
    const visited=coords(x.start,v),pos=visited.at(-1);
    const pad=k=>btn("step",icon(directions[k][0]),"",k,`aria-label="Go ${directions[k][1]}"`);
    region.innerHTML=`<div class="compass"><div class="quays" aria-hidden="true">${Array.from({length:9},(_,j)=>
      `<span class="${pos===j?"here":visited.includes(j)?"used":""}">${pos===j?art("pip"):j===x.start?icon("pin"):j+1}</span>`).join("")}</div>
      <div class="dpad">${pad("N")}${pad("W")}${btn("undo",icon("undo"),"","",'aria-label="Undo last move"')}${pad("E")}${pad("S")}</div></div>
      <div class="muted">Row ${Math.floor(pos/3)+1}, column ${pos%3+1} · ${v?[...v].map(k=>directions[k][1]).join(" → "):"Choose a direction"}</div>`;
    if(focus)announce($(".muted",region).textContent);
  } else if(x.kind==="tiles"){
    const word=(idx,act)=>btn(act,da(x.answer[idx]),"word",idx,`aria-label="${act==="placeWord"?"Add":"Remove"} ${esc(x.answer[idx])}"`);
    region.innerHTML=`<div class="make" role="group" aria-label="Your sentence">${v.map(i=>word(i,"removeWord")).join("")}</div>
      <div class="wordbank">${a.bank.filter(i=>!v.includes(i)).map(i=>word(i,"placeWord")).join("")}</div>
      <span class="fine">Tap a word to move it. Tap again to return it.</span>`;
    if(focus) announce(v.map(i=>x.answer[i]).join(" ")||"Empty sentence");
  } else if(x.kind==="choice"){
    region.innerHTML=choices(x.options,v);
  }
  save();
  if(focus)focusOn($(focus+":not(:disabled)",region)||$('[data-do="check"]',main));
}
function solution(x) {
  if(x.kind==="basket")return x.items.map((k,i)=>x.answer[i]?`${x.answer[i]} × ${k}`:"").filter(Boolean).join(" · ");
  if(x.kind==="clock")return atTime(x.answer);
  if(x.kind==="walk")return [...x.answer].map(k=>({N:"Nord",W:"Vest",E:"Øst",S:"Syd"})[k]).join(" → ");
  if(x.kind==="tiles")return x.answer.join(" ");
  return x.options[x.answer];
}
function fail(text) {
  const m=$("#result");
  m.innerHTML=esc(text);m.hidden=false;
  if(m.getBoundingClientRect().bottom>innerHeight)m.scrollIntoView({block:"nearest"});
}
function checkGame(showing=false) {
  const x=activity(), r=run(), a=r.attempt, v=a.value;
  if (a.passed) return;
  let ok=v===x.answer, note="Try a different reply. "+x.hint;
  if (x.kind==="basket") {
    const counts=x.items.map((_,i)=>v.filter(n=>n===i).length), wrong=counts.findIndex((n,i)=>n!==x.answer[i]);
    ok=wrong===-1;
    if(!ok)note=counts[wrong]<x.answer[wrong]?`Add a little more: ${x.items[wrong]}.`:`There’s too much ${x.items[wrong]}. Undo or repack.`;
  } else if(x.kind==="tiles") {
    const first=x.answer.findIndex((_,i)=>v[i]!==i);
    ok=first<0;
    if(!ok)note=first?`Keep the first ${first} ${first>1?"pieces":"piece"}. Next comes “${x.answer[first]}”.`:`Start with “${x.answer[0]}”. Keep the rest in the bank for a moment.`;
  } else if(x.kind==="clock")note=`Your sailing is ${v<x.answer?"too early":"too late"}. ${x.hint}`;
  else if(x.kind==="walk"){
    const first=[...x.answer].findIndex((k,i)=>v[i]!==k);
    note=first<0?"You reached it and went a little too far. Try undo.":`Look at move ${first+1}. ${x.hint}`;
  } else if (v===-1 && !showing) { fail("Select one reply first.");return; }
  if (!ok || showing) r.helped=true;
  if (!ok && !showing) {
    a.misses=(a.misses||0)+1;
    if (a.misses>=2) { a.hint=true;drawQuest(false);focusOn($('[data-do="check"]')); }
    fail(note);
    if (x.kind==="basket") $("#result").insertAdjacentHTML("beforeend",btn("repack","Empty bag","link"));
  } else {
    a.passed=true;a.shown=showing;
    if(echo)delete state.partial[x.id];
    if(echo?.signal){
      const old=state.signals[x.id];
      if(!old||r.helped||old.due<=day())state.signals[x.id]=schedule(old,r.helped);
    } else if(echo?.bottle)state.bottles[x.id]={helped:r.helped};
    else if(echo){
      const old=state.lit[echo.path.id];
      if(old && old.due<=day()) {
        const next=state.lit[echo.path.id]=schedule(old,r.helped);
        echo.message=r.helped?"Good practice. Try another day without the clue.":`Remembered on a different day. Next review: ${next.due}.`;
      } else echo.message="A free rehearsal. It won’t change your review date.";
    }
    drawQuest();
  }
  save();
}
function finishStep() {
  const r=round();
  if (!r.attempt.passed || ![0,2,3].includes(r.step))return;
  r.step++;r.attempt={};
  if(r.step===4){
    const path=activePath();
    r.repeat=!!state.lit[path.id];
    if(!r.repeat) state.lit[path.id]=schedule(null,r.helped);
    save();drawWorld(true);
  }else drawQuest();
}
function gameAction(act,arg) {
  if(act==="bottles"){go("bottles");return;}
  if(act==="bottle"){go("bottles/"+arg);return;}
  if(act==="twist"){go("twist/"+arg);return;}
  if(act==="deal"){
    const currentId=location.hash.split("/")[1];
    go("twist/"+shuffle(data.signals.filter(t=>t.level===arg&&t.id!==currentId))[0].id);return;
  }
  if(act==="replayFinale"){state.partial[arg]=newRound();bottlesPage(arg);return;}
  if(act==="keepsake"){
    const p=byId(paths,arg);
    openPopup(p.name,`<div class="soundbox aside"><h3>${da(p.phrase)}</h3><p>${esc(p.gloss)}</p>${soundControls(p.id)}${audioError}</div>
      <p>${esc(p.speak)}</p><details><summary>One example</summary>${da(p.example)}</details>
      ${btn("encore","Try a new twist","btn main",p.id)}`);
    return;
  }
  if(act==="place"){
    state.at=arg;save();
    if (location.hash===`#play/${arg}`) renderRoute(true);
    else go(`play/${arg}`);
    return;
  }
  if(act==="encore"){
    if(modal.open)modal.close();
    stopSound();
    go("encore/"+arg);return;
  }
  if(act==="openEncore"){
    const path=byId(paths,arg);
    echo={path,round:state.partial[path.echo.id]??=newRound()};
    state.at=stories.find(s=>s.paths.includes(path)).id;
    show(`<div class="narrow"><section id="quest" class="card stack" aria-labelledby="qt"></section></div>`,null);
    drawQuest();return;
  }
  const r=run(),a=r.attempt,x=activity(),v=a.value;
  const target=`[data-do="${act}"][data-x="${arg}"]`;
  if($("#result")) $("#result").hidden=true;
  switch(act){
    case "branch": r.branch=+arg;r.step=2;r.attempt={};drawQuest();return;
    case "alternate":r.branch=1-r.branch;r.step=2;r.helped=false;r.attempt={};drawQuest();return;
    case "returnFork":r.step=1;r.branch=-1;r.attempt={};drawQuest();return;
    case "replay":state.rounds[current().id]=newRound();drawQuest();return;
    case "addFood":if(v.length>=6){fail("The bag is full. Use undo to remove something.");return;}v.push(+arg);break;
    case "undo":a.value=v.slice(0,-1);break;
    case "repack":a.value=[];break;
    case "time":a.value=720+((v-720+(+arg)+720)%720);break;
    case "pick":a.value=+arg;break;
    case "step":{
      const at=coords(x.start,v).at(-1),next=at+directions[arg][2];
      if(next<0||next>8||(arg==="W"&&at%3===0)||(arg==="E"&&at%3===2)) {fail("That’s the water’s edge. Try a different direction.");return;}
      if(v.length>=6){fail("You’ve gone on a long walk. Undo a step to turn back.");return;}
      a.value+=arg;break;
    }
    case "placeWord":v.push(+arg);controls('[data-do="placeWord"]');return;
    case "removeWord":a.value=v.filter(i=>i!==+arg);controls(`[data-do="placeWord"][data-x="${arg}"]`);return;
    case "hint": {
      a.hint=!a.hint;r.helped=true;
      $("#tips").hidden=!a.hint;
      const h=$('[data-do="hint"]');h.innerHTML=icon("bulb")+(a.hint?"Hide clue":"Hint");
      h.setAttribute("aria-expanded",String(a.hint));if(a.hint)announce(x.hint);
      save();return;
    }
    case "show":checkGame(true);return;
    case "check":checkGame();return;
    case "advance":finishStep();return;
    default:throw new Error("Unknown play action: "+act);
  }
  controls(target);
}
function albumPage() {
  const earned=paths.filter(p=>state.lit[p.id]),n=earned.length;
  const earnedCards=earned.slice().sort((a,b)=>state.lit[a.id].due.localeCompare(state.lit[b.id].due)).map(p=>
    wide("encore",p.id,p.name,(due(p)?"Ready today":"Due "+state.lit[p.id].due+" · rehearse now")+(state.lit[p.id].recalled?" · recalled later":""),"retry")).join("");
  show(`<div class="inner stack">${head("My lanterns","Lanterns of Lillevig")}
    <div class="plate stack"><div class="between"><h2>${n} of 8 glowing</h2>${tag(earned.filter(due).length+" to revisit","sunny")}</div>
    <p>Play either ending at each stop. Your lights stay on, even if you take a long break.</p>
    <div class="gallery">${paths.map(p=>{
      const story=stories.find(s=>s.paths.includes(p));
      return btn(state.lit[p.id]?"keepsake":"place",`${art("lantern")}<span><b>${esc(state.lit[p.id]?p.name:p.choice)}</b><small>${story.label} · ${state.lit[p.id]?"Play phrase":"Discover"}</small></span>`,"item "+(state.lit[p.id]?"":"empty"),state.lit[p.id]?p.id:story.id);
    }).join("")}</div></div>
    <div class="plate stack"><h2>Encore · a new situation</h2><p>First try a new version tomorrow. Coming back later counts; rapid replays don’t. A hint just brings the clue back sooner.</p>
    ${earnedCards||wide("place","bakery","Pack your first picnic","Earn a lantern, then try a twist on the phrase.","play")}
    ${wide("pairs","","Quick pairs","Match four everyday phrases. "+state.pairs+" rounds played.","flip")}</div></div>`);
}
function twistPage(t){
  const x=t.twist, key="twist-"+t.id;
  const next=t.number%3===0?data.bottles[t.chapter-1]:data.signals[t.number];
  const levels=[...new Set(data.signals.map(s=>s.level))];
  show(`<div class="narrow stack">${head(x.title,"Pip’s plot twists · Lesson "+t.number,"bottles","Lessons")}
    <div class="plate stack">
      <div class="between">${tag(t.level+" · "+t.skill,"lilac")}${icon("flip")}</div>
      <div class="speech">${art("pip")}<div><b>Your turn</b><p>${esc(x.brief)}</p></div></div>
      <p class="muted">Say it aloud or write it. No recording, timer or grade.</p>
      <details ${textFor(key)?"open":""}><summary>Write your version</summary>${draft(key,"Your Danish reply",3)}</details>
      <details class="fold soundbox" id="turnCard"><summary>Flip for one possible reply</summary>
        <div class="inside stack tight"><p lang="da">${esc(x.model)}</p>${soundControls(t.id+"a")}${audioError}
        <p class="muted">Did your version get the same idea across? Different words can work. Try changing one detail before you go.</p></div></details>
      ${btn("deal",icon("flip")+" Deal another · "+esc(t.level),"btn main",t.level)}
      <div class="row"><span class="muted">Switch level</span>${levels.filter(l=>l!==t.level).map(l=>btn("deal",esc(l),"mini",l)).join("")}</div>
    </div>
    ${state.signals[t.id]?wide("bottle",next.id,t.number%3===0?"Play the chapter finale":"Next quick reply",next.task.title,"bottles"):
                          wide("bottle",t.id,"Play lesson "+t.number,t.task.title,"bottles")}
    </div>`);
  $("#turnCard").addEventListener("toggle",e=>{if(!e.target.open)stopSound();});
}
function bottlesPage(id){
  const b=byId(data.bottles,id),signal=byId(data.signals,id);
  if(b||signal){
    const sent=b&&state.bottles[id];
    const resume=sent&&!state.partial[id]?{attempt:{passed:true},helped:sent.helped}:(state.partial[id]??=newRound());
    echo={bottle:b,signal,round:resume};
    show(`<div class="narrow"><section id="quest" class="card stack" aria-labelledby="qt"></section></div>`,null);
    drawQuest();return;
  }
  const left=data.bottles.filter(b=>!state.bottles[b.id]);
  const unplayed=data.signals.filter(t=>!state.signals[t.id]), ready=dueSignals();
  const unfinished=[...data.signals,...data.bottles].find(t=>state.partial[t.id]);
  const next=unfinished||ready[0]||data.bottles.flatMap(b=>[...data.signals.filter(t=>t.chapter===b.chapter),b]).find(t=>!state.signals[t.id]&&!state.bottles[t.id]);
  const lesson=t=>wide("bottle",t.id,`${t.number}. ${t.task.title}`,t.skill+(state.partial[t.id]?" · Resume":ready.includes(t)?" · Revisit":""),state.signals[t.id]?"check":"talk")+
    (textFor("twist-"+t.id)?btn("twist","Your draft · "+esc(t.twist.title),"link",t.id):"");
  const featured=next?.twist?next:data.signals[next?(next.chapter-1)*3:0];
  show(`<div class="inner stack">${head("Drift mail","Lesson games · choose any chapter")}
    <section class="plate stack"><div class="speech">${art("pip")}<div><h2>${72-unplayed.length} of 72 replies · ${24-left.length} of 24 finales</h2>
    <p class="gamehelp">Three little puzzles, then your own reply. Jump in anywhere. Nothing is locked.</p></div></div>
    ${next?wide("bottle",next.id,(unfinished?"Resume":ready.length?"Revisit":"Play")+" · "+next.task.title,`Chapter ${next.chapter} · ${next.level}`,"play","navy"):""}
    <div class="between">${btn("bottle","Surprise me "+icon("sparkle"),"btn",shuffle(unplayed.length?unplayed:data.signals)[0].id)}
        ${tag(ready.length+" to revisit · "+data.signals.filter(x=>state.signals[x.id]?.recalled).length+" recalled later")}</div></section>
    ${wide("twist",featured.id,"Pip’s plot twists","Take a role, say a line and flip the card. No scores.","flip")}
    ${[0,6,12,18].map(i=>`<h2>${esc(data.bottles[i].level)} · Chapters ${i+1}–${i+6}</h2>
      <div class="split">${data.bottles.slice(i,i+6).map(x=>{
        const tasks=data.signals.slice(x.lessons[0]-1,x.lessons[2]);
        return `<details class="fold"><summary><span>${x.chapter}. ${esc(x.title)}<small>${tasks.filter(t=>state.signals[t.id]).length} / 3 replies${state.bottles[x.id]?" · Finale delivered":""}</small></span></summary>
          <div class="inside stack tight">${tasks.map(lesson).join("")}${wide("bottle",x.id,x.task.title,state.bottles[x.id]?"Finale · review your reply or replay":"Finale · your turn",state.bottles[x.id]?"check":"post")}</div></details>`;
      }).join("")}</div>`).join("")}</div>`);
}
function startPairs() {
  const pool=shuffle(paths).slice(0,4);
  match={a:pool,b:shuffle(pool),done:[],chosen:null,info:"Pick one phrase, then its meaning. Either side first."};
  drawPairs();
}
function drawPairs(focus="h1") {
  const m=match, done=m.done.length===4;
  const tile=(side,i)=>{
    const p=m[side][i], key=side+p.id;
    return btn("pair",`${m.done.includes(p.id)?icon("check"):""} ${side==="a"?da(p.phrase):esc(p.gloss)}`,"flip "+(side==="a"?"isDa":""),key,
      `aria-pressed="${m.chosen===key}" ${m.done.includes(p.id)?"disabled":""}`);
  };
  const html=`<div class="narrow stack">${head("Quick pairs","One-minute break")}<div class="plate stack"><div class="between"><b>${m.done.length} of 4 paired</b>${btn("pairs","New mix","mini")}</div>
    <p id="pairInfo" class="msg ${done?"good":""}">${esc(m.info)}</p>
    <div class="tilegrid">${m.a.map((_,i)=>tile("a",i)+tile("b",i)).join("")}</div>
    ${done?btn("home","Back to the harbour "+arrow,"btn main"):""}</div></div>`;
  show(html,focus==="h1"?focus:null);
  if(focus!=="h1")focusOn($(`[data-x="${focus}"]:not(:disabled)`,main)||$(".flip:not(:disabled)",main)||$('[data-do="home"]'));
}
function pair(key){
  const m=match, prev=m.chosen;
  if(!prev||prev[0]===key[0]){
    m.chosen=prev===key?null:key;
    m.info=m.chosen?"Now choose from the other column.":"Choose a new pair.";
  }else{
    m.chosen=null;
    if(prev.slice(1)===key.slice(1)){
      m.done.push(key.slice(1));
      m.info="That’s a match. Try saying the Danish phrase out loud.";
      if(m.done.length===4){state.pairs++;save();m.info="Four pairs! Pick one and change a word to make it yours.";}
    }else m.info="Not quite. Look for a shared clue: a place, a request or an explanation.";
  }
  drawPairs(key);announce(m.info);
}
/*MODULES*/
function go(path) {
  if(location.hash==="#"+path)renderRoute(true);
  else location.hash=path;
}
function renderRoute(move=false) {
  const [page,id]=location.hash.slice(1).split("/");
  if(page==="main"&&main.querySelector("h1")){focusOn(main);return;}
  if(modal.open)modal.close();
  echo=null;
  const item=["bottles","twist"].includes(page)?"bottles":["album","encore"].includes(page)?"album":"play";
  $$("nav a").forEach(a=>{if(a.dataset.nav===item)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  if (page==="album")albumPage();
  else if(page==="encore"&&byId(paths,id)&&state.lit[id])gameAction("openEncore",id);
  else if(page==="bottles")bottlesPage(id);
  else if(page==="twist")twistPage(byId(data.signals,id)||data.signals[0]);
  else if(page==="pairs")startPairs();
  else {
    if(byId(stories,id))state.at=id;
    drawWorld(move&&!!id);
    if(!id){window.scrollTo(0,0);if(move)focusOn($("#qt"),false);}
  }
}
document.addEventListener("click",e=>{
  const anchor=e.target.closest('a[href^="#"]');
  if(anchor){
    const hash=anchor.getAttribute("href");
    if(hash==="#main"){e.preventDefault();focusOn(main);return;}
    if(hash===location.hash){e.preventDefault();renderRoute(true);}
    return;
  }
  const target=e.target.closest("button[data-do]");
  if(!target||target.disabled)return;
  const {do:act,x:arg}=target.dataset;
  if(act==="close"){modal.close();return;}
  if(act==="askReset"){
    openPopup("Clear local progress?",`<p>This removes only Lillevig lanterns, review dates, settings and drafts from this browser. Your Danskdag progress is not affected.</p><div class="between">${btn("close","Keep my progress","btn main")}${btn("reset","Clear progress","btn danger")}</div>`);return;
  }
  if(act==="reset"){
    try { localStorage.removeItem(storeKey);persistent=true;$("#warning").hidden=true;$("#stored").textContent="Progress stays in this browser"; }
    catch(err) {warn(`Storage unavailable (${err.name}). Browser data could not be cleared.`);}
    state=blank();save();modal.close();go("play");return;
  }
  if(act==="audio"||act==="slow"){listen(target,act==="slow");return;}
  if(act==="home"){go("play");return;}
  if(act==="album"){go("album");return;}
  if(act==="pairs"){go("pairs");return;}
  if(act==="pair"){pair(arg);return;}
  gameAction(act,arg);
});
document.addEventListener("change",e=>{
  if(e.target.dataset.pref) {
    state.prefs[e.target.dataset.pref]=e.target.checked;save();
    if($("#quest"))drawQuest(false);
  }
});
window.addEventListener("hashchange",()=>renderRoute(true));
modal.addEventListener("close",stopSound);
window.addEventListener("pagehide",stopSound);
document.addEventListener("visibilitychange",()=>{ if(document.hidden)stopSound(); });
$$("nav a").forEach(a=>a.insertAdjacentHTML("afterbegin",icon(a.dataset.nav)));
save();renderRoute();
})();
