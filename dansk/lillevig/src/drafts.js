const textFor=k=>state.lab[k]||"";
const wordCount=t=>t.trim().split(/\s+/).filter(w=>/\p{L}|\p{N}/u.test(w)).length;
const wordLabel=n=>n+" word"+(n===1?"":"s");
function draft(k,label,rows=5) {
  return `<div class="stack tight"><label for="edit-${k}"><b>${esc(label)}</b></label>
    <textarea lang="da" id="edit-${k}" rows="${rows}" data-draft="${k}" maxlength="16000">${esc(textFor(k))}</textarea>
    <div class="between muted"><span id="count-${k}">${wordLabel(wordCount(textFor(k)))}</span><span>Local draft · no grade</span></div></div>`;
}
document.addEventListener("input",e=>{
  const k=e.target.dataset.draft;
  if(!k)return;
  state.lab[k]=e.target.value;
  const count=$("#count-"+k);
  if(count)count.textContent=wordLabel(wordCount(e.target.value));
  save();
});
