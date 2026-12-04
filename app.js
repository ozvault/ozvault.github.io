const ICO=d=>`<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const EYE=ICO('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
const EYEOFF=ICO('<path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.5 0-10-7-10-7a17.6 17.6 0 0 1 5.1-5.9M9.9 5.2A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-2.2 3.2M1 1l22 22"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>');
const STAR_P='<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/>';
const STAR=ICO(STAR_P),STARF=ICO(STAR_P).replace('fill="none"','fill="currentColor"');
const SKIP=ICO('<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>');
const PEN=ICO('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const TRASH=ICO('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>');
const WIKI_S="https://runescape.wiki/w/Special:Search?search=";
const autoWiki=n=>WIKI_S+encodeURIComponent(n);
function wikiBtn(t){if(!t.wiki)return`<span class="a wk ph" aria-hidden="true">${BOOK}</span>`;const tt=t.wiki.indexOf(WIKI_S)===0?"Search the RS Wiki":"Open wiki page";
  return `<a class="a wk" href="${esc(t.wiki)}" target="_blank" rel="noopener" title="${tt}" aria-label="${tt}: ${esc(t.name)}">${BOOK}</a>`}
const BOOK=ICO('<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>');
const ACC={gold:["#f2b84b","#a66a00"],blue:["#5aa9ff","#1a62c9"],green:["#5fd38d","#1d7a45"],red:["#ff7a7a","#c02f2f"],purple:["#b794f6","#6b3fc0"],teal:["#4fd1c5","#0f7f78"],
  orange:["#ff9f45","#b45309"],yellow:["#ffe066","#806600"],lime:["#b5e655","#4d7c0f"],emerald:["#34d399","#047857"],cyan:["#38d9f5","#0e7490"],
  indigo:["#8c9eff","#3f51b5"],magenta:["#e879f9","#a21caf"],pink:["#ff8cc6","#be185d"],coral:["#ff8a70","#bf4328"],silver:["#c9d1d9","#4b5563"]};
const BTNS=[["wk","Wiki",()=>BOOK],["hd","Hide / show entry",()=>EYE]];

function readable(hex,light){let c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const lum=a=>{const v=a.map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
  const bg=light?lum([245,244,240]):lum([18,18,18]),ratio=a=>(Math.max(lum(a),bg)+.05)/(Math.min(lum(a),bg)+.05);
  for(let i=0;i<30&&ratio(c)<4.5;i++)c=c.map(x=>Math.round(light?x*.9:x+(255-x)*.1));
  return "#"+c.map(x=>x.toString(16).padStart(2,"0")).join("")}
const mq=window.matchMedia?matchMedia("(prefers-color-scheme: light)"):null;
const KEY="rschecklist-v2";
let S,ROOT,RS=[],editK,DRAG,POP,TICK=null,Q="",UNDO=null,UT,REM=0,PM=null;const SEL=new Set();
const rankOf=(k,t)=>ROOT.doneLast&&S.done[k][t.id]?1:0;
const uid=()=>Math.random().toString(36).slice(2,9);
function defaultSubs(name){return (SHOP_SUBS[name]||[]).map(x=>({id:uid(),name:x[0],note:x[1]||""}))}
function subs(t){return Array.isArray(t.subs)?t.subs:[]}
function subCount(t,d){return subs(t).filter(s=>d[s.id]).length}
function setParent(t,d,on){for(const s of subs(t)){if(on)d[s.id]=true;else delete d[s.id]}if(on){d[t.id]=true;if(subs(t).length)t.subOpen=false}else delete d[t.id]}
function clearTask(t,d){setParent(t,d,false)}
function fresh(){const s={tasks:{},done:{},cycle:{},showHidden:{},collapsed:{}};
  for(const k in DEFAULTS){s.tasks[k]=DEFAULTS[k].map(t=>({id:uid(),name:t.name,url:t.url||"",note:t.note||"",wiki:t.wiki!==undefined?t.wiki:autoWiki(t.name),hidden:false,subs:defaultSubs(t.name)}));s.done[k]={};s.cycle[k]=0;s.showHidden[k]=false}return s}
function load(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(o&&o.profiles&&o.profiles[o.current])ROOT=o;
  else ROOT={current:"p1",profiles:{p1:{name:"Main",data:(o&&o.tasks&&o.done)?o:fresh()}}};
  pick()}
function pick(){S=ROOT.profiles[ROOT.current].data;S.showHidden=S.showHidden||{};S.collapsed=S.collapsed||{};S.streak=S.streak||{};S.autoCol=S.autoCol||{};S.fullSeen=S.fullSeen||{};
  for(const k in S.tasks)S.tasks[k].forEach(t=>{delete t.pinned;delete t.skipped;if(t.name==="Rune Shop Run"&&t.note==="Mage Bank, Wizards’ Guild, Lunar Isle, Mage of Zamorak, Pest Control, and Ali’s Discount Wares after The Feud")t.note="";if(t.name==="Invention Shop Run"&&t.note==="Slayer Equipment (any slayer master, or Burthorpe for separate stock): Enchanted gem pack, Broad arrowheads, Insulated boots\nZaff’s Superior Spellcasting (Varrock): Armour, staves, wands, orbs\nBetty’s Magic Emporium (Port Sarim): Armour, staves, wands, orbs\nLowe’s Archery Emporium (Varrock): Armour, crossbows, bows\nMartin Thwait’s Lost and Found (Rogue’s Den): Knives and claws\nWhite Knight Master Armoury (White Knights’ Castle): All items\nAli Morrisane, after Ali the Trader (Al Kharid): Blackjacks")t.note="";if(t.subs===undefined){t.subs=defaultSubs(t.name);if(S.done[k][t.id])setParent(t,S.done[k],true)}delete t.autoSub; if(subs(t).length){const d=S.done[k];if(subCount(t,d)===subs(t).length)d[t.id]=true;else delete d[t.id]}for(const sub of subs(t))delete sub.wiki;if(t.name==="Fort BXP"&&(t.wiki===undefined||t.wiki===autoWiki(t.name)))t.wiki="";if(t.wiki===undefined)t.wiki=t.name==="Invention Shop Run"?"":autoWiki(t.name)})}
function save(){try{localStorage.setItem(KEY,JSON.stringify(ROOT));localStorage.setItem(KEY+".modified",String(Date.now()))}catch(e){}
  try{window.dispatchEvent(new CustomEvent("rschecklist:save"))}catch(e){}}
function checkResets(){const n=new Date();let ch=false;
  for(const k in CYCLES){const l=CYCLES[k].last(n);if((S.cycle[k]||0)<l){S.done[k]={};S.tasks[k].forEach(t=>{if(t.skipped)t.skipped=false});S.cycle[k]=l;ch=true;RS.push(CYCLES[k].title)}}
  if(ch)save();return ch}
function streakOf(k){return S.streak[k]||(S.streak[k]={n:0,best:0,last:0,p:null})}
function syncStreak(k,vis){const L=S.cycle[k];if(!L)return false;
  const st=streakOf(k),d=S.done[k],full=vis.length>0&&vis.every(t=>d[t.id]);
  if(full&&st.last!==L){st.p={n:st.n,best:st.best,last:st.last};st.n=st.last===CYCLES[k].prev(L)?st.n+1:1;st.last=L;st.best=Math.max(st.best,st.n);return true}
  if(!full&&st.last===L&&st.p){st.n=st.p.n;st.best=st.p.best;st.last=st.p.last;st.p=null;return true}
  return false}
function curStreak(k){const st=S.streak[k];if(!st)return 0;const L=S.cycle[k];return st.last===L||st.last===CYCLES[k].prev(L)?st.n:0}
function resetLabel(k){const t=CYCLES[k].next(CYCLES[k].last(new Date()));
  const o=Object.assign(k==="monthly"?{day:"numeric",month:"short"}:{weekday:"short"},{hour:"2-digit",minute:"2-digit",timeZoneName:"short"});
  let loc="";try{loc=new Date(t).toLocaleString([],o)}catch(e){}
  return loc?(new Date().getTimezoneOffset()===0?loc:loc+" (00:00 UTC)"):"00:00 UTC"}
function snap(msg){UNDO={cur:ROOT.current,p:JSON.stringify(ROOT.profiles)};toast(msg)}
function toast(msg){$("tmsg").textContent=msg;$("toast").classList.add("show");clearTimeout(UT);UT=setTimeout(()=>$("toast").classList.remove("show"),8000)}
function applyTheme(){const t=ROOT.theme||"dark";document.documentElement.dataset.theme=t;
  const light=t==="light"||(t==="auto"&&mq&&mq.matches),custom=/^#[0-9a-f]{6}$/i.test(ROOT.accent||""),name=ACC[ROOT.accent]?ROOT.accent:"gold";
  document.documentElement.style.setProperty("--accent",custom?readable(ROOT.accent,light):ACC[name][light?1:0]);
  document.querySelector('meta[name=theme-color]').content=light?"#f5f4f0":"#000000";
  const cp=$("acCustom");cp.classList.toggle("on",custom);cp.value=custom?ROOT.accent:ACC[name][0];
  document.querySelectorAll("[data-th]").forEach(b=>b.classList.toggle("on",b.dataset.th===t));
  document.querySelectorAll(".swb").forEach(b=>{b.style.background=ACC[b.dataset.ac][light?1:0];b.classList.toggle("on",!custom&&b.dataset.ac===name)})}
function buildSwatches(){const r=$("acRow");r.innerHTML="";for(const k of ["gold","blue","green","red","purple","teal"]){const b=document.createElement("button");b.className="swb";b.dataset.ac=k;b.title=k[0].toUpperCase()+k.slice(1);b.setAttribute("aria-label",b.title+" accent");r.appendChild(b)}
  const c=document.createElement("input");c.type="color";c.id="acCustom";c.value="#f2b84b";c.title="Custom colour";c.setAttribute("aria-label","Custom accent colour");
  c.oninput=()=>{ROOT.accent=c.value;save();applyTheme()};r.appendChild(c)}
function fmt(ms){let s=Math.max(0,Math.floor(ms/1000));const d=Math.floor(s/86400);s%=86400;
  const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=v=>String(v).padStart(2,"0");
  return d?d+"d "+p(h)+"h":h?p(h)+"h "+p(m)+"m":p(m)+"m "+p(x)+"s"}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fixUrl=u=>u&&!/^https?:\/\//i.test(u)?"https://"+u:u;


function celebrate(sec){if(!prefs.animations)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const burst=document.createElement('div');burst.className='celebration';burst.setAttribute('aria-hidden','true');
  for(let i=0;i<28;i++){
    const piece=document.createElement('i'),angle=Math.PI*2*i/28,dist=35+Math.random()*90;
    piece.style.setProperty('--dx',Math.cos(angle)*dist+'px');
    piece.style.setProperty('--dy',Math.sin(angle)*dist-25+'px');
    piece.style.setProperty('--spin',(Math.random()*720-360)+'deg');
    piece.style.setProperty('--piece',['var(--accent)','var(--ok)','#ffd166','#ffffff'][i%4]);
    burst.appendChild(piece);
  }
  sec.appendChild(burst);setTimeout(()=>burst.remove(),950);
}
function bindSwipe(li,onRight,onLeft){
  let start=null;
  const clear=()=>{start=null;li.classList.remove('swipe-right','swipe-left');li.style.removeProperty('--swipe-x')};
  li.addEventListener('touchstart',e=>{
    clear();if(document.body.classList.contains('edit')||e.touches.length!==1||e.target.closest('button,input,a,.info'))return;
    const t=e.touches[0];start={x:t.clientX,y:t.clientY,id:t.identifier,locked:false};
  },{passive:true});
  li.addEventListener('touchmove',e=>{
    if(!start)return;if(e.touches.length!==1){clear();return}
    const t=e.touches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;
    if(!start.locked){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){clear();return}if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.5)return;start.locked=true}
    if(dx<0){clear();return}
    if(e.cancelable)e.preventDefault();
    li.classList.toggle('swipe-right',dx>0);li.classList.toggle('swipe-left',dx<0);
    li.style.setProperty('--swipe-x',Math.max(-75,Math.min(75,dx))+'px');
  },{passive:false});
  li.addEventListener('touchcancel',clear,{passive:true});
  li.addEventListener('touchend',e=>{
    if(!start)return;const t=Array.from(e.changedTouches).find(t=>t.identifier===start.id);
    const dx=t?t.clientX-start.x:0,dy=t?t.clientY-start.y:0;
    const valid=start.locked&&Math.abs(dx)>=65&&Math.abs(dx)>Math.abs(dy)*1.5;clear();
    if(!valid||dx<0||document.body.classList.contains('edit'))return;
    if(e.cancelable)e.preventDefault();
    if((dx>0?onRight:onLeft)()){try{navigator.vibrate?.(18)}catch(_){}}
  },{passive:false});
}

const UI_ICONS={daily:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',weekly:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',monthly:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',all:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'};
let editSection=null;
function setSectionEdit(k){editSection=k;SEL.clear();Q="";$("q").value="";document.body.classList.toggle("edit",!!k);if(k){S.collapsed[k]=false;save()}render()}
function render(){
  applyInterface();
  rememberPage();
  syncView();syncSidebar();syncQuick();$("clearSearch").hidden=!$("q").value;REM=0;
  document.body.classList.toggle("searching",!!Q);
  $("manageStatus").hidden=true;$("searchStatus").hidden=!Q||quickOpen||!!personalView;$("searchLabel").textContent="Filtered: "+$("q").value;
  const app=document.getElementById("app");app.innerHTML="";
  let matches=0;
  for(const k in CYCLES){
    const sec=document.createElement("section");
    const editMode=editSection===k;sec.classList.toggle("section-edit",editMode);
    const all=S.tasks[k],done=S.done[k],vis=all.filter(t=>!t.hidden&&!t.skipped);
    const hn=all.filter(t=>t.hidden).length,skn=all.filter(t=>t.skipped&&!t.hidden).length,shown=[],show=!!S.showHidden[k];
    const cnt=vis.filter(t=>done[t.id]).length;REM+=vis.length-cnt;
    if(syncStreak(k,vis))save();
    sec.dataset.k=k;sec.dataset.left=vis.length-cnt;
    // Reopen sections collapsed automatically by older versions; preserve manual collapse.
    if(S.autoCol[k]){S.autoCol[k]=false;S.collapsed[k]=false;save()}
    const stk=curStreak(k),sb=S.streak[k]?S.streak[k].best:0;
    const stkT=stk?" · Streak "+stk+" "+CYCLES[k].unit+(stk>1?"s":"")+(sb>stk?" (best "+sb+")":""):(sb?" · Best streak "+sb:"");
    sec.innerHTML=`<div class="head"><button class="h2c" aria-label="Toggle ${CYCLES[k].title}" aria-expanded="${!S.collapsed[k]||!!Q}"><span class="section-icon">${ICO(UI_ICONS[k])}</span><span class="section-title">${CYCLES[k].title}<span class="section-chevron">${ICO('<path d="m6 9 6 6 6-6"/>')}</span></span></button><div class="section-total"><strong>${cnt}/${vis.length}</strong></div><details class="section-menu"><summary title="Section actions" aria-label="Section actions">${ICO('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>')}</summary><div class="section-actions"><button data-edit>${editMode?"Done editing":"Edit checklist"}</button><button data-add>Add task</button><button data-all ${vis.length?"":"disabled"}>${vis.length&&cnt===vis.length?"Unmark all":"Mark all complete"}</button><button class="ed" data-sel>Select all</button>${all.some(t=>subs(t).length)?'<button data-expand>Expand all shop runs</button><button data-collapse>Collapse all shop runs</button>':""}<button data-streak>Streak details</button>${hn&&!editMode&&!Q?`<button data-sh class="${show?"on":""}">${show?"Hide":"Show"} hidden (${hn})</button>`:""}</div></details></div>
      <div class="bar"><i style="width:${vis.length?cnt/vis.length*100:0}%"></i></div><div class="sub" title="${esc('Resets '+resetLabel(k)+stkT)}"><span class="reset-countdown">Resets in <span class="timer" data-k="${k}"></span></span><span class="section-meta">${cnt===vis.length&&vis.length?'<span class="section-complete">Completed</span>':''}${stk?`<button type="button" class="section-streak" title="${esc(`Current streak: ${stk} ${CYCLES[k].unit}${stk===1?"":"s"} · Personal best: ${sb} ${CYCLES[k].unit}${sb===1?"":"s"}`)}" aria-label="${esc(`Current streak: ${stk} ${CYCLES[k].unit}${stk===1?"":"s"}. Personal best: ${sb} ${CYCLES[k].unit}${sb===1?"":"s"}`)}">${ICO('<path d="M12 22c4 0 7-3 7-7 0-4-3-7-5-10 0 3-1 5-3 6 0-3-2-6-3-7 0 4-4 7-4 11 0 4 3 7 8 7Z"/><path d="M12 22c-2 0-3-2-3-4 0-2 2-3 3-5 1 2 3 3 3 5 0 2-1 4-3 4Z"/>')}<span aria-hidden="true" class="streak-long">${stk} ${CYCLES[k].unit}${stk===1?"":"s"}</span><span aria-hidden="true" class="streak-short">${stk}${CYCLES[k].unit[0]}</span></button>`:""}</span></div><ul></ul>
      <div class="add"><button type="button" data-new>＋ Add entry</button></div>`;
    sec.querySelector("[data-edit]").onclick=()=>setSectionEdit(editMode?null:k);
    sec.querySelector("[data-add]").onclick=()=>{sec.querySelector(".section-menu").open=false;openEdit(k,{id:uid(),name:"",hidden:false},true)};
    if(editMode){const b=document.createElement("button");b.type="button";b.className="section-done";b.textContent="Done";b.onclick=()=>setSectionEdit(null);sec.querySelector(".head").append(b)}
    const streakDetails=()=>{const unit=CYCLES[k].unit;$("streakTitle").textContent=CYCLES[k].title+" streak";$("streakCurrent").textContent=stk+" "+unit+(stk===1?"":"s");$("streakBest").textContent=sb+" "+unit+(sb===1?"":"s");$("dlgStreak").showModal()};
    sec.querySelector("[data-streak]").onclick=()=>{sec.querySelector(".section-menu").open=false;streakDetails()};const flame=sec.querySelector(".section-streak");if(flame)flame.onclick=streakDetails;
    for(const [attr,on] of [["data-expand",true],["data-collapse",false]]){const b=sec.querySelector("["+attr+"]");if(b)b.onclick=()=>{all.filter(t=>subs(t).length).forEach(t=>t.subOpen=on);save();render()}};
    const menu=sec.querySelector(".section-menu");menu.addEventListener("toggle",()=>{if(menu.open)document.querySelectorAll(".section-menu[open]").forEach(other=>{if(other!==menu)other.open=false})});
    if(S.collapsed[k]&&!Q)sec.classList.add("col");
    sec.querySelector(".h2c").onclick=()=>{if(Q)return;S.collapsed[k]=!S.collapsed[k];S.autoCol[k]=false;save();render()};
    const ul=sec.querySelector("ul");if(vis.length&&cnt===vis.length)sec.classList.add("full");if(POP===k&&vis.length&&cnt===vis.length){sec.classList.add("pop");celebrate(sec)}
    if(TICK&&TICK.k===k){sec.classList.add("tk");const bi=sec.querySelector(".bar i");if(bi)bi.style.setProperty("--from",(vis.length?Math.max(0,cnt-1)/vis.length*100:0)+"%")}
    all.map((t,i)=>[t,i]).sort((a,b)=>rankOf(k,a[0])-rankOf(k,b[0])||a[1]-b[1]).map(x=>x[0]).forEach(t=>{
      if(t.hidden&&!show&&!editMode&&!Q)return;
      if(hideDone()&&done[t.id]&&!t.skipped&&!Q&&!editMode)return;
      if(Q&&!(t.name+" "+(t.note||"")+" "+subs(t).map(s=>s.name+" "+(s.note||"")).join(" ")).toLowerCase().includes(Q))return;shown.push(t);
      const sk=!!t.skipped,isDone=!!done[t.id]&&!sk;
      const li=document.createElement("li");li.className=[isDone?"done":"",t.hidden?"hid":"",sk?"skp":"",t.pinned?"pinned":"",SEL.has(t.id)?"sel":""].filter(Boolean).join(" ");
      if(TICK&&TICK.id===t.id)li.classList.add("just");
      const label=t.url?`<a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.name)}</a>`:esc(t.name);
      li.innerHTML=`<input type="checkbox" class="dc" aria-label="Done" ${isDone?"checked":""} ${sk?"disabled":""}><input type="checkbox" class="sc" aria-label="Select" ${SEL.has(t.id)?"checked":""}><span class="n"><b${t.note?` title="${esc(t.note)}"`:""}>${label}</b>${t.hidden?'<span class="hidden-tag">Hidden</span>':""}${sk?'<span class="tag">Skipped today</span>':""}${t.note?`<span class="info" title="Show notes">ⓘ</span><span class="note">${esc(t.note)}</span>`:""}</span>
        <button class="a ed en" title="Edit">${PEN}</button>${wikiBtn(t)}<button class="a hd" title="${t.hidden?"Unhide":"Hide"}" aria-label="${t.hidden?"Unhide entry":"Hide entry"}" aria-pressed="${!!t.hidden}">${t.hidden?EYEOFF:EYE}</button><button class="a ed del" title="Delete">${TRASH}</button>`;
      li.querySelector(".sc").onchange=e=>{if(e.target.checked)SEL.add(t.id);else SEL.delete(t.id);li.classList.toggle("sel",e.target.checked);updateBulk()};
      const setDone=checked=>{const wasFull=vis.length>0&&vis.every(x=>done[x.id]);if(checked&&hideDone())snap("Task completed");setParent(t,done,checked);save();TICK=checked?{k,id:t.id}:null;if(!wasFull&&vis.length&&vis.every(x=>done[x.id]))POP=k;render()};
      li.querySelector(".dc").onchange=e=>setDone(e.target.checked);
      bindSwipe(li,()=>{if(t.skipped||done[t.id])return false;setDone(true);return true},()=>false);
      const inf=li.querySelector(".info");if(inf)inf.onclick=()=>li.classList.toggle("open");
      li.querySelector(".hd").onclick=()=>{t.hidden=!t.hidden;save();render()};
      li.querySelector(".en").onclick=()=>openEdit(k,t);
      li.querySelector(".del").onclick=()=>{{SEL.delete(t.id);snap("Deleted “"+t.name+"”");S.tasks[k]=all.filter(a=>a.id!==t.id);clearTask(t,done);save();render()}};
      const more=document.createElement("button");more.type="button";more.className="a task-more";more.textContent="⋯";more.setAttribute("aria-label","Actions for "+t.name);more.onclick=()=>openTaskActions(k,t);li.append(more);
      li.addEventListener("contextmenu",e=>{if(e.target.closest("a,input,button"))return;e.preventDefault();openTaskActions(k,t)});
      let hold=null,startX=0,startY=0;const stopHold=()=>{clearTimeout(hold);hold=null};li.addEventListener("pointerdown",e=>{if(e.pointerType!=="touch"||e.target.closest("a,input,button"))return;startX=e.clientX;startY=e.clientY;hold=setTimeout(()=>{hold=null;openTaskActions(k,t)},550)});li.addEventListener("pointermove",e=>{if(Math.hypot(e.clientX-startX,e.clientY-startY)>10)stopHold()});for(const ev of ["pointerup","pointercancel","pointerleave"])li.addEventListener(ev,stopHold);
      li.dataset.taskId=t.id;li.draggable=editMode;
      li.ondragstart=e=>{DRAG={k,id:t.id};li.classList.add("dragging");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",t.id)}catch(_){}};
      li.ondragend=()=>{DRAG=null;document.querySelectorAll("#app .over,#app .dragging").forEach(x=>x.classList.remove("over","dragging"))};
      li.ondragover=e=>{if(DRAG){e.preventDefault();li.classList.add("over")}};
      li.ondragleave=()=>li.classList.remove("over");
      li.ondrop=e=>{e.preventDefault();e.stopPropagation();li.classList.remove("over");if(DRAG){const d=DRAG;DRAG=null;moveTask(d.k,d.id,k,t.id)}};
      if(subs(t).length){
        const expanded=!!t.subOpen||!!Q;
        const toggle=document.createElement("button");toggle.type="button";toggle.className="subtoggle";
        toggle.setAttribute("aria-expanded",String(expanded));toggle.innerHTML=`<span class="subname">${esc(t.name)}</span> <span class="subcount"><svg class="shop-ring" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9" pathLength="100" stroke-dasharray="${100*subCount(t,done)/subs(t).length} 100" transform="rotate(-90 12 12)"/></svg>${subCount(t,done)}/${subs(t).length}</span> <span class="subchevron" aria-hidden="true">${expanded?"▾":"▸"}</span>`;
        toggle.onclick=()=>{if(Q)return;t.subOpen=!expanded;save();render()};
        const title=li.querySelector(".n>b");title.replaceChildren(toggle);
        if(t.url){const link=document.createElement("a");link.href=t.url;link.target="_blank";link.rel="noopener";link.className="subparentlink";link.textContent="↗";link.title="Open entry link";link.setAttribute("aria-label","Open entry link");title.appendChild(link)}
        const panel=document.createElement("div");panel.className="subpanel";panel.hidden=!expanded;
        for(const sub of subs(t)){const row=document.createElement("button");row.type="button";row.className="subitem";row.disabled=sk;row.setAttribute("aria-pressed",String(!!done[sub.id]));row.innerHTML=`<span>${esc(sub.name)}</span>${sub.note?`<small>${esc(sub.note)}</small>`:""}`;
          row.onclick=()=>{snap("Subtask updated");const wasFull=vis.length>0&&vis.every(x=>done[x.id]);if(done[sub.id])delete done[sub.id];else done[sub.id]=true;if(subCount(t,done)===subs(t).length){done[t.id]=true;t.subOpen=false}else if(subCount(t,done)<subs(t).length)delete done[t.id];if(!wasFull&&vis.length&&vis.every(x=>done[x.id]))POP=k;save();render();if(row.isConnected===false){const next=document.querySelector(`[data-sub-id="${CSS.escape(sub.id)}"]`);if(next&&!next.closest("[hidden]"))next.focus({preventScroll:true})}};row.dataset.subId=sub.id;panel.appendChild(row)}
        li.querySelector(".n").appendChild(panel);panel.addEventListener("touchstart",e=>e.stopPropagation(),{passive:true});panel.addEventListener("dragstart",e=>e.preventDefault());
      }if(Q){for(const node of li.querySelectorAll(".n b:not(:has(.subtoggle)),.subname,.subitem span,.subitem small,.note")){const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);const texts=[];while(walker.nextNode())texts.push(walker.currentNode);for(const text of texts){const raw=text.nodeValue,lower=raw.toLowerCase();let pos=0,at;const frag=document.createDocumentFragment();while((at=lower.indexOf(Q,pos))!==-1){frag.append(raw.slice(pos,at));const mark=document.createElement("mark");mark.textContent=raw.slice(at,at+Q.length);frag.append(mark);pos=at+Q.length}if(pos){frag.append(raw.slice(pos));text.replaceWith(frag)}}}}ul.appendChild(li)});
    if(!shown.length){const empty=document.createElement("li");empty.className="empty-state";empty.textContent=Q?"No matching entries":all.length?"No entries in this view":"No entries yet. Use the section menu to add one.";if(!Q&&!editMode&&hideDone()&&vis.length&&cnt===vis.length){empty.classList.add("all-complete");empty.textContent="✓ All "+CYCLES[k].unit+"ly activities completed";if(k==="daily")empty.textContent="✓ All daily activities completed";if(k==="monthly")empty.textContent="✓ All monthly activities completed";if(k==="weekly")empty.textContent="✓ All weekly activities completed"}ul.appendChild(empty)}
    sec.querySelector("[data-all]").onclick=()=>{if(!vis.length)return;const wasFull=vis.every(t=>done[t.id]);snap(CYCLES[k].title+(wasFull?" unmarked":" marked complete"));vis.forEach(t=>setParent(t,done,!wasFull));if(!wasFull){POP=k}save();render()};
    const sh=sec.querySelector("[data-sh]");if(sh)sh.onclick=()=>{S.showHidden[k]=!show;save();render()};
    sec.querySelector("[data-sel]").onclick=()=>{const every=shown.length&&shown.every(t=>SEL.has(t.id));shown.forEach(t=>every?SEL.delete(t.id):SEL.add(t.id));render()};
    sec.querySelector("[data-new]").onclick=()=>openEdit(k,{id:uid(),name:"",hidden:false},true);
    sec.ondragover=e=>{if(DRAG)e.preventDefault()};
    sec.ondrop=e=>{e.preventDefault();if(DRAG){const d=DRAG;DRAG=null;moveTask(d.k,d.id,k,null)}};
    matches+=shown.length;if((Q&&!shown.length)||(!Q&&sectionView!=="all"&&sectionView!==k))sec.hidden=true;app.appendChild(sec)}
  if(Q&&!matches){const empty=document.createElement("div");empty.className="search-empty";empty.innerHTML=`${ICO('<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M8 8l4 4m0-4-4 4"/>')}<strong>No matching entries</strong><p>Try searching for a different entry.</p><button type="button">Clear search</button>`;empty.querySelector("button").onclick=()=>$("clearSearch").click();app.appendChild(empty)}
  POP=null;TICK=null;
  document.title="OzVault";
  updateBulk();tick()}

function tick(){
  const n=new Date();
  if(checkResets()){if(RS.length)notify(RS.join(", ")+" reset");RS=[];render();return}
  document.querySelectorAll(".timer").forEach(el=>{const k=el.dataset.k,l=CYCLES[k].last(n),ms=CYCLES[k].next(l)-n.getTime();
    el.textContent=fmt(ms);el.title="Next reset: "+new Date(CYCLES[k].next(l)).toLocaleString()+" · 00:00 UTC";const sc=el.closest("section");if(sc)sc.classList.toggle("warn",ms<WARN_MS[k]&&+sc.dataset.left>0)})}

const $=id=>document.getElementById(id);
let editing=null,adding=false,draftSubs=[];
function drawSubs(){const host=$("subFields");host.hidden=!$("eMulti").checked;const list=$("subRows");list.innerHTML="";draftSubs.forEach((s,i)=>{const row=document.createElement("div");row.className="subeditor";row.innerHTML=`<input type="text" placeholder="Subtask name" aria-label="Subtask name" value="${esc(s.name)}"><input type="text" placeholder="Notes (optional)" aria-label="Subtask notes" value="${esc(s.note||"")}"><div class="row"><button type="button" data-remove>Remove</button></div>`;const inputs=row.querySelectorAll("input");["name","note"].forEach((k,j)=>inputs[j].oninput=()=>s[k]=inputs[j].value);row.querySelector("[data-remove]").onclick=()=>{draftSubs.splice(i,1);drawSubs()};list.appendChild(row)})}
$("eMulti").onchange=()=>{if($("eMulti").checked&&!draftSubs.length)draftSubs.push({id:uid(),name:""});drawSubs()};
$("subAdd").onclick=()=>{draftSubs.push({id:uid(),name:""});drawSubs()};
function openEdit(k,t,isNew=false){editing=t;editK=k;adding=isNew;$("entryTitle").textContent=adding?"Add entry":"Edit entry";$("eDuplicate").hidden=adding;draftSubs=subs(t).map(s=>({...s}));$("eMulti").checked=!!draftSubs.length;drawSubs();$("eN").value=t.name;$("eU").value=t.url||"";$("eT").value=t.note||"";$("eW").value=t.wiki||"";$("eL").value=k;$("dlgE").showModal()}
$("fE").onsubmit=e=>{const n=$("eN").value.trim();if(!editing||!n){e.preventDefault();return}const next=$("eMulti").checked?draftSubs.filter(s=>s.name.trim()).map(s=>({id:s.id,name:s.name.trim(),note:(s.note||"").trim()})):[];if($("eMulti").checked&&!next.length){e.preventDefault();showNotice("Add at least one named subtask.");return}const d=S.done[editK],wasDone=!!d[editing.id],old=subs(editing);snap(adding?"Entry added":"Entry edited");for(const s of old)if(!next.some(x=>x.id===s.id))delete d[s.id];editing.name=n;editing.url=fixUrl($("eU").value.trim());editing.note=$("eT").value.trim();editing.wiki=fixUrl($("eW").value.trim());editing.subs=next;delete editing.autoSub;if(!old.length&&wasDone)setParent(editing,d,true);else if(next.length){if(subCount(editing,d)<next.length)delete d[editing.id];else{d[editing.id]=true;if(!wasDone)editing.subOpen=false}}const nk=$("eL").value;if(adding){S.tasks[nk].push(editing);save();render()}else if(nk!==editK)moveTask(editK,editing.id,nk,null);else{save();render()}};
$("eDuplicate").onclick=()=>{if(!editing||adding)return;const copy={...editing,id:uid(),name:$("eN").value.trim()+" (copy)",url:$("eU").value,note:$("eT").value,wiki:$("eW").value,subs:$("eMulti").checked?draftSubs.map(s=>({...s,id:uid()})):[],subOpen:false};const target=$("eL").value;$("dlgE").close();openEdit(target,copy,true)};
$("eC").onclick=()=>$("dlgE").close();
$("eWa").onclick=()=>{const n=$("eN").value.trim();if(!n){$("eN").focus();$("eN").reportValidity();return}$("eW").value=autoWiki(n);$("eW").dispatchEvent(new Event("input",{bubbles:true}));$("eW").focus()};
$("edit").onclick=()=>setSectionEdit(editSection?null:(sectionView==="all"?"daily":sectionView));
function openTaskActions(k,t){const dlg=$("taskActions");if(dlg.open)return;$("taskActionTitle").textContent=t.name;const host=$("taskActionButtons");host.replaceChildren();const add=(name,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=name;b.onclick=()=>{dlg.close();fn()};host.append(b)};add("Edit task",()=>openEdit(k,t));add("Add subtask",()=>{openEdit(k,t);$("eMulti").checked=true;draftSubs.push({id:uid(),name:""});drawSubs()});add("Duplicate task",()=>openEdit(k,{...t,id:uid(),name:t.name+" (copy)",subs:subs(t).map(x=>({...x,id:uid()}))},true));for(const dest of Object.keys(CYCLES).filter(x=>x!==k))add("Move to "+CYCLES[dest].title,()=>{snap("Task moved");moveTask(k,t.id,dest,null)});add("Open Wiki",()=>window.open(t.wiki||autoWiki(t.name),"_blank","noopener,noreferrer"));add("Delete task",async()=>{if(await askConfirm("Delete "+t.name+"?")){snap("Task deleted");SEL.delete(t.id);S.tasks[k]=S.tasks[k].filter(x=>x.id!==t.id);clearTask(t,S.done[k]);save();render()}});dlg.showModal()}
$("taskActionClose").onclick=()=>$("taskActions").close();
$("tundo").onclick=()=>{if(!UNDO)return;SEL.clear();ROOT.profiles=JSON.parse(UNDO.p);ROOT.current=ROOT.profiles[UNDO.cur]?UNDO.cur:Object.keys(ROOT.profiles)[0];UNDO=null;pick();save();fillProf();render();$("toast").classList.remove("show")};
$("theme").onclick=()=>$("dlgT").showModal();$("tClose").onclick=()=>$("dlgT").close();
$("dlgT").addEventListener("click",e=>{const b=e.target.closest("[data-th],[data-ac]");if(!b)return;if(b.dataset.th)ROOT.theme=b.dataset.th;if(b.dataset.ac)ROOT.accent=b.dataset.ac;save();applyTheme()});
if(mq&&mq.addEventListener)mq.addEventListener("change",()=>applyTheme());
$("dlast").onchange=e=>{ROOT.doneLast=e.target.checked;save();render()};
function buildBtnOpts(){BTNS.forEach(([k,label,ico])=>{const l=document.createElement("label");l.className="opt";
  l.innerHTML=`<input type="checkbox" data-btn="${k}">${ico()}<span>${label}</span>`;
  l.querySelector("input").onchange=e=>{ROOT.btnOff=ROOT.btnOff||{};ROOT.btnOff[k]=!e.target.checked;save();render()};
  $("btnOpts").appendChild(l)})}
function syncView(){const off=ROOT.btnOff||{};$("dlast").checked=!!ROOT.doneLast;
  BTNS.forEach(([k])=>{document.body.classList.toggle("no-"+k,!!off[k]);const i=document.querySelector(`[data-btn="${k}"]`);if(i)i.checked=!off[k]});
  $("vbtn").classList.toggle("on",!!(ROOT.doneLast||BTNS.some(([k])=>off[k])))}
function showExport(){$("tok").value=JSON.stringify(ROOT,null,2);$("copy").textContent="Copy"}
function openIO(){ $("exBox").style.display=""; $("imBox").style.display="";
  showExport(); $("imp").value=""; $("file").value=""; $("err").style.display="none";
  $("dlg").showModal()}
$("io").onclick=openIO;
$("close").onclick=()=>$("dlg").close();
$("copy").onclick=async()=>{$("tok").select();try{await navigator.clipboard.writeText($("tok").value)}catch(e){if(!document.execCommand("copy"))return}$("copy").textContent="Copied ✓"};
$("dl").onclick=()=>{const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([$("tok").value],{type:"application/json"}));
  a.download="rs-checklist-"+new Date().toISOString().slice(0,10)+".json";
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$("pick").onclick=()=>$("file").click();
$("file").onchange=async e=>{const f=e.target.files[0];if(!f)return;$("err").style.display="none";
  try{$("imp").value=await f.text()}catch(_){$("err").style.display="block"}e.target.value=""};
// Accepts JSON or a code
function parseImport(text){const t=text.replace(/^\uFEFF/,"").trim();
  return JSON.parse(t[0]==="{"?t:decodeURIComponent(escape(atob(t))))}
// Checks imported lists and fills in anything a hand-edited file left out
function cleanData(d){const obj=v=>v&&typeof v==="object"&&!Array.isArray(v);
  if(!obj(d)||!obj(d.tasks))throw 0;d.done=obj(d.done)?d.done:{};d.cycle=obj(d.cycle)?d.cycle:{};
  for(const k in CYCLES){const L=d.tasks[k]===undefined?[]:d.tasks[k];if(!Array.isArray(L))throw 0;
    d.tasks[k]=L.map(t=>{if(!obj(t)||typeof t.name!=="string"||!t.name.trim())throw 0;
      t.id=String(t.id||uid());t.url=fixUrl(String(t.url||""));t.note=String(t.note||"");
      if(t.wiki!==undefined)t.wiki=fixUrl(String(t.wiki||""));if(t.subs!==undefined){if(!Array.isArray(t.subs))throw 0;t.subs=t.subs.map(s=>{if(!obj(s)||typeof s.name!=="string"||!s.name.trim())throw 0;return {id:String(s.id||uid()),name:s.name,note:String(s.note||"")}})}return t});
    d.done[k]=obj(d.done[k])?d.done[k]:{}}
  return d}
$("go").onclick=async()=>{if(!await askConfirm("Importing this backup will replace your current checklist and progress. Continue?"))return;try{const o=parseImport($("imp").value);
  const isRoot=!!(o.profiles&&o.profiles[o.current]);
  if(isRoot)Object.values(o.profiles).forEach(p=>{p.name=String(p.name||"Character");cleanData(p.data)});else cleanData(o);
  snap("Data imported");if(isRoot)ROOT=o;else ROOT.profiles[ROOT.current].data=o;SEL.clear();pick();applyTheme();checkResets();RS=[];save();fillProf();render();$("dlg").close()}catch(e){$("err").style.display="block"}};
$("defs").onclick=async()=>{if(await askConfirm("Replace all your tasks and progress with the default list?")){snap("Reset to defaults");ROOT.profiles[ROOT.current].data=fresh();pick();checkResets();RS=[];save();render();$("dlg").close()}};

function moveTask(fk,id,tk,before){if(before===id)return;const from=S.tasks[fk],i=from.findIndex(x=>x.id===id);if(i<0)return;
  const [t]=from.splice(i,1);if(fk!==tk){clearTask(t,S.done[fk]);t.skipped=false}
  const to=S.tasks[tk];let j=before?to.findIndex(x=>x.id===before):-1;if(j<0)j=to.length;to.splice(j,0,t);save();render()}
function notify(m){if(!(ROOT.notif&&"Notification" in window&&Notification.permission==="granted"))return;
  const plain=()=>{try{new Notification("OzVault",{body:m,icon:"icon-192.png"})}catch(e){}};
  if(!("serviceWorker" in navigator)){plain();return}
  navigator.serviceWorker.getRegistration().then(r=>r&&r.active?r.showNotification("OzVault",{body:m,icon:"icon-192.png"}):plain()).catch(plain)}
function runePixelsUrl(name){return "https://runepixels.com/players/"+encodeURIComponent(String(name).trim().toLowerCase())+"/skills"}
function fillProf(){
  const rp=$("runePixels"),actualName=ROOT.profiles[ROOT.current].name,name=displayName(actualName);
  const unnamed=!actualName.trim()||actualName.trim().toLowerCase()==="main";
  rp.hidden=unnamed||prefs.privacy;if(unnamed||prefs.privacy)rp.removeAttribute("href");else rp.href=runePixelsUrl(actualName);
  $("charName").hidden=!unnamed;
  rp.title="View "+name+" on RunePixels (opens in new tab)";rp.setAttribute("aria-label",rp.title);
  $("pname").textContent=name;$("charSwitch").dataset.initial=Array.from(name)[0]?.toUpperCase()||"?";$("charSwitch").title="Switch character: "+name;$("charSwitch").setAttribute("aria-label","Switch character: "+name);$("bell").classList.toggle("on",!!ROOT.notif);
  const m=$("pmenu"),ids=Object.keys(ROOT.profiles),many=ids.length>1;
  $("charAdd").hidden=many||!unnamed;
  m.innerHTML='<div class="mh">Character settings</div>';
  ids.forEach(id=>{const p=ROOT.profiles[id],cur=id===ROOT.current,r=document.createElement("div");r.className="mi"+(cur?" cur":"");
    r.innerHTML=`<span class="sw"><span class="ck">${cur?"✓":""}</span><span class="pnm">${esc(displayName(p.name))}</span></span><button class="a mr" title="Rename" aria-label="Rename ${esc(displayName(p.name))}">${PEN}</button>${many?`<button class="a md" title="Delete" aria-label="Delete ${esc(displayName(p.name))}">${TRASH}</button>`:""}`;
    r.querySelector(".mr").onclick=()=>openProf("ren",id);const d=r.querySelector(".md");if(d)d.onclick=()=>delProf(id);m.appendChild(r)});
  const add=document.createElement("button");add.className="mnew";add.textContent="＋ Add character";add.onclick=()=>openProf("new");m.appendChild(add);
  const sm=$("switchMenu");sm.innerHTML='<div class="mh">Switch character</div>';ids.forEach(id=>{const b=document.createElement("button");b.className="sw";b.textContent=(id===ROOT.current?"✓ ":"")+displayName(ROOT.profiles[id].name);b.onclick=()=>switchProf(id);sm.appendChild(b)})}
$("charName").onclick=()=>openProf("ren",ROOT.current);
$("charAdd").onclick=()=>openProf("new");
const MENUS=[["pmenu","pbtn"],["vmenu","vbtn"],["switchMenu","charSwitch"],["cloudMenu","cloudMenuBtn"]];
function closeMenu(){MENUS.forEach(([m,b])=>{$(m).hidden=true;$(b).setAttribute("aria-expanded","false")})}
MENUS.forEach(([mi,bi])=>$(bi).onclick=()=>{const m=$(mi),open=m.hidden;closeMenu();if(!open)return;
  m.hidden=false;const r=$(bi).getBoundingClientRect();
  m.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-Math.min(m.scrollHeight+12,innerHeight-16)-8))+"px";m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+"px";m.style.maxHeight=Math.max(160,innerHeight-parseFloat(m.style.top)-8)+"px";$(bi).setAttribute("aria-expanded","true")});
document.addEventListener("pointerdown",e=>{if(MENUS.some(([m,b])=>$(m).contains(e.target)||$(b).contains(e.target)))return;closeMenu()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
const mobileNav=matchMedia("(max-width: 700px)"), tabletNav=matchMedia("(max-width: 1100px)");
const interfaceDefaults={compact:true,remember:true,hideDone:null,animations:true,floating:true,countdowns:true,privacy:false,sidebar:"remember"};
let prefs={...interfaceDefaults};try{const v=JSON.parse(localStorage.getItem("ozvault-interface")||"{}");for(const k of Object.keys(interfaceDefaults)){if(typeof v[k]==="boolean"&&k!=="sidebar")prefs[k]=v[k];}if(["auto","open","closed","remember"].includes(v.sidebar))prefs.sidebar=v.sidebar}catch(e){}
function hideDone(){return prefs.hideDone===null?!!ROOT.hideDone:prefs.hideDone}
function storePrefs(){try{localStorage.setItem("ozvault-interface",JSON.stringify(prefs))}catch(e){}}
function displayName(name){return prefs.privacy?"Character "+(Object.values(ROOT.profiles).findIndex(p=>p.name===name)+1):name}
function applyInterface(){for(const [c,on] of [["compact",prefs.compact],["no-motion",!prefs.animations],["no-countdowns",!prefs.countdowns],["privacy-mode",prefs.privacy]])document.body.classList.toggle(c,on);$("quickActions").hidden=!prefs.floating;if(!prefs.floating)actionClose()}
function rememberPage(){if(!prefs.remember)return;try{localStorage.setItem("ozvault-last-page",personalView==="notes"?"notes":quickOpen?"links":sectionView)}catch(e){}}
let navPref=null, drawerOpen=false, sectionView="all", quickOpen=false, personalView="";
try{navPref=localStorage.getItem("rschecklist-sidebar");sectionView=localStorage.getItem("rschecklist-section-view")||"all"}catch(e){}
if(!["all","daily","weekly","monthly"].includes(sectionView))sectionView="all";
if(!prefs.remember)sectionView="all";else try{const page=localStorage.getItem("ozvault-last-page");if(page==="notes")personalView="notes";else if(page==="links")quickOpen=true;else if(["all","daily","weekly","monthly"].includes(page))sectionView=page}catch(e){}
if(prefs.sidebar!=="remember")navPref=prefs.sidebar==="auto"?null:prefs.sidebar;
function navExpanded(){return mobileNav.matches?drawerOpen:navPref===null?!tabletNav.matches:navPref==="open"}
function syncNav(){const open=navExpanded();document.body.classList.toggle("nav-expanded",open);document.body.classList.toggle("nav-mobile",mobileNav.matches);$("mnu").setAttribute("aria-expanded",String(open));$("sideBackdrop").hidden=!(mobileNav.matches&&open);$("tb").inert=mobileNav.matches&&!open;}
function closeDrawer(){if(mobileNav.matches){drawerOpen=false;syncNav()}}
$("mnu").onclick=()=>{closeMenu();if(mobileNav.matches)drawerOpen=!drawerOpen;else{navPref=navExpanded()?"closed":"open";try{localStorage.setItem("rschecklist-sidebar",navPref)}catch(e){}}syncNav()};
$("sideBackdrop").onclick=()=>{closeMenu();closeDrawer();$("mnu").focus()};
mobileNav.addEventListener("change",()=>{drawerOpen=false;closeMenu();syncNav()});tabletNav.addEventListener("change",syncNav);
addEventListener("resize",closeMenu);
$("tb").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&!["pbtn","vbtn","sideHidden","sideDone","charSwitch"].includes(b.id))closeDrawer()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&drawerOpen&&!document.querySelector("dialog[open]")){closeDrawer();$("mnu").focus()}});
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{editSection=null;SEL.clear();document.body.classList.remove("edit");Q="";$("q").value="";quickOpen=false;personalView="";sectionView=b.dataset.view;try{localStorage.setItem("rschecklist-section-view",sectionView)}catch(e){}render()});
function syncQuick(){
  $("quickLinks").hidden=!quickOpen;$("app").hidden=quickOpen||!!personalView;
  syncPersonal();
  drawLinks();
  $("quickNav").classList.toggle("on",quickOpen);$("quickNav").setAttribute("aria-pressed",String(quickOpen));
  
  for(const id of ["sideHidden","sideDone","vbtn"])$(id).disabled=quickOpen||!!personalView||((id==="sideHidden"||id==="sideDone")&&!!Q);
}
$("quickNav").onclick=()=>{if(document.body.classList.contains("edit"))$("edit").click();Q="";$("q").value="";personalView="";quickOpen=true;render()};
function viewKeys(){return sectionView==="all"?Object.keys(CYCLES):[sectionView]}
$("sideHidden").onclick=()=>{const keys=viewKeys(),on=!keys.every(k=>S.showHidden[k]);keys.forEach(k=>S.showHidden[k]=on);save();render()};
$("sideDone").onclick=()=>{prefs.hideDone=!hideDone();storePrefs();render()};
function syncSidebar(){const keys=viewKeys(),hidden=keys.every(k=>S.showHidden[k]);$("sideHidden").classList.toggle("on",hidden);$("sideHidden").setAttribute("aria-pressed",String(hidden));$("sideDone").classList.toggle("on",!!hideDone());$("sideDone").setAttribute("aria-pressed",String(!!hideDone()));$("sideHidden").disabled=!!Q;$("sideDone").disabled=!!Q;document.querySelectorAll("[data-view]").forEach(b=>{const on=!quickOpen&&!personalView&&b.dataset.view===(Q?"all":sectionView);b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))})}
syncNav();
function switchProf(id){closeMenu();if(id===ROOT.current)return;$("toast").classList.remove("show");UNDO=null;SEL.clear();ROOT.current=id;pick();checkResets();RS=[];save();fillProf();render()}
function openProf(mode,id){PM={mode,id};closeMenu();$("pTitle").textContent=mode==="ren"?"Rename character":"New character";$("pStart").hidden=mode==="ren";$("pHint").textContent=mode==="ren"?"Update the name of this character.":"Create a separate checklist for another RuneScape character.";$("pSave").textContent=mode==="ren"?"Save name":"Add character";$("fP").querySelector("[value=default]").checked=true;$("pN").value=mode==="ren"?ROOT.profiles[id].name:"";$("dlgP").showModal();$("pN").select()}
$("fP").onsubmit=e=>{const n=$("pN").value.trim();if(!n||!PM){e.preventDefault();return;}
  if(PM.mode==="ren"){ROOT.profiles[PM.id].name=n;save();fillProf()}
  else{const id="p"+uid();const data=fresh(),start=$("fP").querySelector("[name=start]:checked").value;for(const k in data.tasks){if(start==="empty")data.tasks[k]=[];if(start==="copy")data.tasks[k]=S.tasks[k].map(t=>({...JSON.parse(JSON.stringify(t)),id:uid(),subOpen:false,subs:subs(t).map(x=>({...x,id:uid()}))}));}ROOT.profiles[id]={name:n,data};SEL.clear();ROOT.current=id;pick();checkResets();RS=[];save();fillProf();render()}};
$("pC").onclick=()=>$("dlgP").close();
async function delProf(id){if(Object.keys(ROOT.profiles).length<2)return;const p=ROOT.profiles[id];
  if(!await askConfirm("Delete “"+p.name+"” and all its data?"))return;
  snap("Deleted “"+p.name+"”");delete ROOT.profiles[id];
  if(ROOT.current===id){ROOT.current=Object.keys(ROOT.profiles)[0];pick();SEL.clear()}
  save();fillProf();render();closeMenu()}

// ---- Bulk actions (Edit mode) ----
function selTasks(){const r=[];for(const k in S.tasks)S.tasks[k].forEach(t=>{if(SEL.has(t.id))r.push({k,t})});return r}
function updateBulk(){const L=selTasks(),ed=document.body.classList.contains("edit");
  document.body.classList.toggle("hasSel",ed&&L.length>0);if(!L.length)return;
  const lab={pinned:["Pin","Unpin"],skipped:["Skip today","Unskip"],hidden:["Hide","Unhide"]};
  $("bcnt").textContent=L.length+" selected";
  document.querySelectorAll("#bulk [data-b]").forEach(b=>{const f=b.dataset.b;b.textContent=lab[f][L.every(x=>x.t[f])?1:0]})}
function bulkFlag(f){const L=selTasks();if(!L.length)return;const on=!L.every(x=>x.t[f]);
  const w={pinned:["Pinned","Unpinned"],skipped:["Skipped","Unskipped"],hidden:["Hidden","Unhidden"]}[f][on?0:1];
  snap(w+" "+L.length+" task"+(L.length>1?"s":""));L.forEach(x=>x.t[f]=on);if(f==="hidden"&&on)SEL.clear();save();render()}
document.querySelectorAll("#bulk [data-b]").forEach(b=>b.onclick=()=>bulkFlag(b.dataset.b));
$("bmove").onchange=e=>{const tk=e.target.value;e.target.value="";const L=selTasks().filter(x=>x.k!==tk);if(!tk||!L.length)return;
  snap("Moved "+L.length+" task"+(L.length>1?"s":"")+" to "+CYCLES[tk].title);
  L.forEach(x=>{S.tasks[x.k]=S.tasks[x.k].filter(a=>a.id!==x.t.id);clearTask(x.t,S.done[x.k]);x.t.skipped=false;S.tasks[tk].push(x.t)});
  SEL.clear();save();render()};
$("bDel").onclick=()=>{const L=selTasks();if(!L.length)return;snap("Deleted "+L.length+" task"+(L.length>1?"s":""));
  L.forEach(x=>{S.tasks[x.k]=S.tasks[x.k].filter(a=>a.id!==x.t.id);clearTask(x.t,S.done[x.k])});SEL.clear();save();render()};
$("bClr").onclick=()=>{SEL.clear();render()};
$("q").oninput=e=>{Q=e.target.value.trim().toLowerCase();render()};
$("bell").onclick=async()=>{if(ROOT.notif){ROOT.notif=false}else{
  if(!("Notification" in window)){showNotice("This browser doesn’t support notifications.");return}
  let p=Notification.permission;if(p!=="granted")p=await Notification.requestPermission();
  if(p==="granted"){ROOT.notif=true;notify("Notifications on. You’ll be told when a list resets.")}else showNotice("Notifications are blocked. Allow them in your browser’s site settings.")}
  save();fillProf()};

// ---- Install to home screen and offline use ----
const UA=navigator.userAgent,IOS=/iPad|iPhone|iPod/.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),MOBILE=IOS||/Android|Mobi/i.test(UA);
const standalone=()=>navigator.standalone===true||!!(window.matchMedia&&matchMedia("(display-mode: standalone)").matches);
let INSTALL=null;
$("inst").hidden=!MOBILE||standalone();
addEventListener("beforeinstallprompt",e=>{e.preventDefault();INSTALL=e;if(MOBILE)$("inst").hidden=false});
addEventListener("appinstalled",()=>{INSTALL=null;$("inst").hidden=true});
$("inst").onclick=async()=>{if(INSTALL){const p=INSTALL;INSTALL=null;p.prompt();await p.userChoice;return}
  $("iText").textContent=(IOS?"1. Open this page in Safari.\n2. Tap the Share button.\n3. Choose “Add to Home Screen”, then tap Add.":"1. Open your browser menu (⋮).\n2. Choose “Add to Home screen” or “Install app”.")
    +"\n\nIf the installed app starts with a fresh list, use Export here and Import there.";
  $("dlgI").showModal()};
$("iClose").onclick=()=>$("dlgI").close();
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(()=>{});

window.RSChecklist={
  getRoot:()=>JSON.parse(JSON.stringify(ROOT)),
  setRoot:value=>{
    if(!value||!value.profiles||!value.current||!value.profiles[value.current])throw new Error("Invalid checklist data from cloud");
    ROOT=value;pick();applyTheme();checkResets();RS=[];save();fillProf();render();
  }
};
function askConfirm(message){const d=$("dlgConfirm");$("confirmText").textContent=message;d.returnValue="cancel";return new Promise(resolve=>{d.addEventListener("close",()=>resolve(d.returnValue==="yes"),{once:true});d.showModal()})}
let noticeTimer;function showNotice(message){const el=$("notice");el.textContent=message;el.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,6500)}window.rsNotice=showNotice;
$("clearFilter").onclick=()=>$("clearSearch").click();
$("clearSearch").onclick=()=>{$("q").value="";Q="";render();$("paletteOpen").focus()};
document.addEventListener("keydown",e=>{if(quickOpen||personalView||e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,textarea,select,[contenteditable]")||document.querySelector("dialog[open]"))return;if(e.key==="/"){e.preventDefault();$("paletteOpen").click()}if(e.key.toLowerCase()==="e"&&!e.repeat){e.preventDefault();$("edit").click()}});
for(const b of document.querySelectorAll("[data-view]"))b.querySelector(".sideicon").innerHTML=ICO(UI_ICONS[b.dataset.view]);
const sidePaths={bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',theme:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/>',io:'<path d="M4 12v8h16v-8M12 3v12m-4-4 4 4 4-4"/>',cloudAuthBtn:'<path d="M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-11-2 5 5 0 0 0 0 10z"/>',runePixels:'<path d="M13 5h6v6m0-6-9 9M19 13v6H5V5h6"/>',sideHidden:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',sideDone:'<path d="m5 12 4 4L19 6"/>'};for(const [id,path] of Object.entries(sidePaths))$(id).querySelector(".sideicon").innerHTML=ICO(path);
function vaultData(){if(typeof S.notes!=="string")S.notes="";return S;}
function openPersonal(view){if(document.body.classList.contains("edit"))$("edit").click();Q="";$("q").value="";quickOpen=false;personalView=view;render();closeDrawer()}
function safeURL(v){try{const u=new URL(v);return ["https:","http:"].includes(u.protocol)?u.href:""}catch(e){return ""}}
function cleanNotes(html){const t=document.createElement("template");t.innerHTML=html;const allowed=new Set(["DIV","P","BR","B","STRONG","I","EM","U","H2","H3","UL","OL","LI","A","SPAN","BLOCKQUOTE"]);function walk(parent){for(const el of [...parent.children]){if(["SCRIPT","STYLE","IFRAME","OBJECT","SVG","MATH"].includes(el.tagName)){el.remove();continue}walk(el);if(!allowed.has(el.tagName)){el.replaceWith(...el.childNodes);continue}const href=el.tagName==="A"?safeURL(el.getAttribute("href")):"",check=el.tagName==="SPAN"&&el.hasAttribute("data-note-check"),checked=el.getAttribute("data-note-check")==="1";for(const at of [...el.attributes])el.removeAttribute(at.name);if(href){el.href=href;el.target="_blank";el.rel="noopener noreferrer"}if(check){el.dataset.noteCheck=checked?"1":"0";el.contentEditable="false";el.setAttribute("role","checkbox");el.setAttribute("aria-checked",String(checked));el.tabIndex=0;el.textContent=checked?"☑":"☐"}}}walk(t.content);return t.innerHTML}
let noteOwner=null,noteRendered=null;const editor=$("vaultNotes");
function syncPersonal(){const on=personalView==="notes";$("notesPage").hidden=!on;$("notesNav").classList.toggle("on",on);$("notesNav").setAttribute("aria-pressed",String(on));if(!on)return;const data=vaultData();$("notesOwner").textContent=displayName(ROOT.profiles[ROOT.current].name);const html=cleanNotes(typeof data.notesHtml==="string"?data.notesHtml:esc(data.notes).replace(/\n/g,"<br>"));if(noteOwner!==data||noteRendered!==html){editor.innerHTML=html;noteOwner=data;noteRendered=html}}
function saveNote(){const data=vaultData();data.notesHtml=cleanNotes(editor.innerHTML);data.notes=editor.innerText;noteRendered=data.notesHtml;noteOwner=data;save()}
$("notesNav").onclick=()=>openPersonal("notes");editor.oninput=saveNote;
editor.addEventListener("paste",e=>{e.preventDefault();document.execCommand("insertText",false,e.clipboardData.getData("text/plain"));saveNote()});editor.addEventListener("drop",e=>e.preventDefault());
function toggleCheck(el){el.dataset.noteCheck=el.dataset.noteCheck==="1"?"0":"1";el.textContent=el.dataset.noteCheck==="1"?"☑":"☐";el.setAttribute("aria-checked",String(el.dataset.noteCheck==="1"));saveNote()}
editor.addEventListener("click",e=>{const c=e.target.closest("[data-note-check]");if(c){e.preventDefault();toggleCheck(c)}const a=e.target.closest("a");if(a){e.preventDefault();const u=safeURL(a.href);if(u)window.open(u,"_blank","noopener,noreferrer")}});editor.addEventListener("keydown",e=>{if(e.target.matches("[data-note-check]")&&[" ","Enter"].includes(e.key)){e.preventDefault();toggleCheck(e.target)}});
for(const b of document.querySelectorAll("[data-format]")){b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const cmd=b.dataset.format;editor.focus();const sel=getSelection();if(!sel.rangeCount||!editor.contains(sel.anchorNode)){const r=document.createRange();r.selectNodeContents(editor);r.collapse(false);sel.removeAllRanges();sel.addRange(r)}if(cmd==="heading")document.execCommand("formatBlock",false,"h3");else if(cmd==="check")document.execCommand("insertHTML",false,'<span data-note-check="0" contenteditable="false" role="checkbox" aria-checked="false" tabindex="0">☐</span> &nbsp;');else if(cmd==="link"){const u=safeURL(prompt("Website URL","https://")||"");if(!u)return;if(sel.isCollapsed)document.execCommand("insertHTML",false,`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>`);else document.execCommand("createLink",false,u)}else document.execCommand(cmd,false,null);saveNote()}}
const defaultLinks=()=>[["Penguin Tracker","https://world60pengs.com/","Trackers & Tools"],["Grand Exchange Prices","https://prices.runescape.wiki/rs","Trackers & Tools"],["Ironman Guide","https://runescape.wiki/w/Ironman_Mode/Guide","Guides & Progression"],["Efficient Ironman Pathway","https://runescape.wiki/w/Ironman_Mode/Guide/Efficient_Ironman_Pathway_Guide","Guides & Progression"],["PvM Encyclopedia","https://pvme.io/","Guides & Progression"]].map(([name,url,group],i)=>({id:"default-"+i,name,url,group}));
function links(){if(!Array.isArray(ROOT.quickLinks))ROOT.quickLinks=defaultLinks();return ROOT.quickLinks}
function drawLinks(){const list=$("linkList"),items=links();list.replaceChildren();$("linkCount").textContent=items.length+" websites";const groups=[...new Set(items.map(x=>x.group||"My links"))];for(const group of groups){const section=document.createElement("div");section.className="quick-group";const title=document.createElement("h3");title.textContent=group;const grid=document.createElement("div");grid.className="quick-grid";section.append(title,grid);for(const x of items.filter(x=>(x.group||"My links")===group)){const url=safeURL(x.url);if(!url)continue;const wrap=document.createElement("div");wrap.className="link-wrap";const a=document.createElement("a");a.className="quick-card";a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.innerHTML=`<span class="quick-icon"><span>${esc(String(x.name).slice(0,2))}</span><img alt="" loading="lazy" referrerpolicy="no-referrer" width="28" height="28"></span><span class="quick-copy"><strong>${esc(x.name)}</strong><small>${esc(new URL(url).hostname)}</small></span><span class="quick-out">↗</span>`;const img=a.querySelector("img");img.onerror=()=>img.hidden=true;img.src="https://www.google.com/s2/favicons?domain="+encodeURIComponent(new URL(url).hostname)+"&sz=64";const controls=document.createElement("div");controls.className="link-controls";for(const [label,fn] of [["↑",()=>moveLink(x,-1)],["↓",()=>moveLink(x,1)],["Edit",()=>editLink(x)],["Delete",async()=>{const root=ROOT;if(await askConfirm("Delete this link?")&&ROOT===root){ROOT.quickLinks=links().filter(y=>y!==x);save();drawLinks()}}]]){const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-label",label+" "+x.name);b.onclick=fn;controls.append(b)}wrap.append(a,controls);grid.append(wrap)}list.append(section)}if(!items.length)list.textContent="No links yet. Add your first website."}
function moveLink(x,dir){const a=links(),i=a.indexOf(x),j=i+dir;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save();drawLinks()}
let editingLink=null,linkRoot=null;function editLink(x){editingLink=x;linkRoot=ROOT;$("linkTitle").textContent=x?"Edit link":"Add link";$("linkName").value=x?.name||"";$("linkUrl").value=x?.url||"";$("linkGroup").value=x?.group||"";$("linkDialog").showModal()}
$("linkAdd").onclick=()=>editLink(null);$("linkCancel").onclick=()=>$("linkDialog").close();$("linkForm").onsubmit=e=>{e.preventDefault();if(linkRoot!==ROOT){$("linkDialog").close();return}const url=safeURL($("linkUrl").value),name=$("linkName").value.trim();if(!url||!name){showNotice("Enter a name and an HTTP or HTTPS URL.");return}const v={name,url,group:$("linkGroup").value.trim()||"My links"};if(editingLink)Object.assign(editingLink,v);else links().push({id:uid(),...v});save();drawLinks();$("linkDialog").close()};
function actionClose(){ $("actionMenu").hidden=true;$("actionToggle").setAttribute("aria-expanded","false") }
$("actionToggle").onclick=()=>{const open=$("actionMenu").hidden;$("actionMenu").hidden=!open;$("actionToggle").setAttribute("aria-expanded",String(open))};document.addEventListener("click",e=>{if(!$("quickActions").contains(e.target))actionClose()});document.addEventListener("keydown",e=>{if(e.key==="Escape")actionClose()});$("actionMenu").onclick=e=>{const a=e.target.closest("[data-action]")?.dataset.action;if(!a)return;actionClose();if(a==="notes"){openPersonal("notes");editor.focus()}else if(a==="links"){$("quickNav").click();closeDrawer()}else if(a==="add"){const k=sectionView==="all"?"daily":sectionView;document.querySelector(`[data-view="${k}"]`).click();openEdit(k,{id:uid(),name:"",hidden:false},true)}else{$("paletteOpen").click();if(a==="wiki"){$("palQuery").value="wiki ";$("palQuery").dispatchEvent(new Event("input"))}}};
const interfaceFields=$("interfaceFields");
function drawInterface(){interfaceFields.replaceChildren();const fields=[["compact","Compact mode","Reduce spacing between entries"],["remember","Remember last page","Resume where you left off"],["hideDone","Hide completed tasks","Only show unfinished activities"],["animations","Interface animations","Enable transitions and celebrations"],["floating","Floating quick actions","Show the shortcut button"],["countdowns","Reset countdowns","Show upcoming reset times"],["privacy","Privacy mode","Mask character names in normal views"]];for(const [key,name,desc] of fields){const label=document.createElement("label");label.className="interface-row";const copy=document.createElement("span"),strong=document.createElement("strong"),small=document.createElement("small"),input=document.createElement("input");strong.textContent=name;small.textContent=desc;copy.append(strong,small);input.type="checkbox";input.checked=key==="hideDone"?hideDone():prefs[key];input.onchange=()=>{prefs[key]=input.checked;storePrefs();fillProf();render()};label.append(copy,input);interfaceFields.append(label)}const label=document.createElement("label");label.className="interface-row";label.textContent="Default sidebar";const select=document.createElement("select");for(const [value,name] of [["remember","Remember last"],["auto","Auto"],["open","Expanded"],["closed","Collapsed"]]){const o=document.createElement("option");o.value=value;o.textContent=name;select.append(o)}select.value=prefs.sidebar;select.onchange=()=>{prefs.sidebar=select.value;if(prefs.sidebar!=="remember")navPref=prefs.sidebar==="auto"?null:prefs.sidebar;storePrefs();syncNav()};label.append(select);interfaceFields.append(label)}
$("interfaceOpen").onclick=()=>{drawInterface();$("interfaceDialog").showModal()};$("interfaceClose").onclick=()=>$("interfaceDialog").close();$("interfaceReset").onclick=()=>{prefs={...interfaceDefaults};navPref=null;try{localStorage.removeItem("rschecklist-sidebar")}catch(e){}storePrefs();syncNav();fillProf();render();drawInterface()};
load();buildSwatches();buildBtnOpts();applyTheme();checkResets();RS=[];fillProf();render();setInterval(tick,1000);

// Dismiss modal dialogs only when a pointer gesture starts and ends outside.
document.querySelectorAll("dialog").forEach(d=>{
  let outsideStart=false;
  const outside=e=>{const r=d.getBoundingClientRect();return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};
  d.addEventListener("pointerdown",e=>{outsideStart=outside(e)});
  d.addEventListener("pointercancel",()=>{outsideStart=false});
  d.addEventListener("click",e=>{if(d.open&&outsideStart&&outside(e))d.close();outsideStart=false});
  d.addEventListener("close",()=>{outsideStart=false});
});

// Dismiss section menus without interfering with their actions.
document.addEventListener("click",e=>{document.querySelectorAll(".section-menu[open]").forEach(m=>{if(!m.contains(e.target))m.open=false})});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".section-menu[open]").forEach(m=>{m.open=false;m.querySelector("summary").focus()})});
window.rsConfirm=askConfirm;

// Command palette: derive commands from the current character and existing links.
(()=>{
 const dlg=$("palette"), input=$("palQuery"), results=$("palResults");
 let items=[], active=0, previous=null, recent=[];
 try{recent=JSON.parse(localStorage.getItem("ozvault-palette-recent")||"[]");if(!Array.isArray(recent))recent=[]}catch(e){}
 if(/Mac|iPhone|iPad/.test(navigator.platform))$("paletteOpen").querySelector("kbd").textContent="⌘ K";
 const nav=k=>{Q="";$("q").value="";document.querySelector(`[data-view="${k}"]`).click();closeDrawer()};
 const jump=(k,t,sub)=>{nav(k);Q=t.name.toLowerCase();$("q").value=t.name;render();const row=[...document.querySelectorAll(`#app section[data-k="${k}"] li[data-task-id]`)].find(el=>el.dataset.taskId===String(t.id));if(row){row.scrollIntoView({block:"center"});const target=sub?[...row.querySelectorAll(".subitem")][subs(t).indexOf(sub)]:row.querySelector(".dc");if(target&&!target.disabled)target.focus({preventScroll:true});row.classList.add("pal-highlight");setTimeout(()=>row.classList.remove("pal-highlight"),1800)}};
 function commands(){const out=[];const add=(id,name,group,run,extra="",icon="›")=>out.push({id,name,group,run,extra,icon});
 for(const [k,n] of [["all","All entries"],["daily","Dailies"],["weekly","Weeklies"],["monthly","Monthlies"]])add("nav:"+k,n,"Navigation",()=>nav(k),k+" checklist","▦");
 add("notes","Scratchpad","My Vault",()=>openPersonal("notes"),"notes personal","✎");

 add("links","Quick Links","Navigation",()=>{$("quickNav").click();closeDrawer()},"bookmarks websites","↗");
 for(const x of links()){const u=safeURL(x.url);if(u)add("link:"+x.id,x.name,"Quick Links",()=>window.open(u,"_blank","noopener,noreferrer"),x.group+" "+u,"↗")}
 for(const k of Object.keys(CYCLES)){
 add("new:"+k,"Add entry · "+CYCLES[k].title,"Actions",()=>{nav(k);openEdit(k,{id:uid(),name:"",hidden:false},true)},"new task create","+");
 for(const t of S.tasks[k]){const group=CYCLES[k].title+(S.done[k][t.id]?" · Completed":"")+(t.hidden?" · Hidden":"")+(t.skipped?" · Skipped":"");add("task:"+k+":"+t.id,t.name,group,()=>jump(k,t),t.note||"","☑");for(const sub of subs(t))add("sub:"+k+":"+t.id+":"+sub.id,sub.name,group+" · "+t.name,()=>jump(k,t,sub),sub.note||"","☑");}}
 for(const [id,p] of Object.entries(ROOT.profiles))add("char:"+id,displayName(p.name),"Switch character"+(id===ROOT.current?" · Current":""),()=>{nav("all");switchProf(id)},"profile account","◎");
 add("newchar","Add character","Actions",()=>openProf("new"),"profile","+");
 for(const k of Object.keys(CYCLES))add("manage:"+k,"Edit "+CYCLES[k].title,"Actions",()=>{nav(k);setSectionEdit(k)},"edit tasks","✎");
 add("theme","Theme and accent colour","Settings",()=>$("theme").click(),"appearance settings","◐");
 for(const theme of ["dark","light","auto"])add("theme:"+theme,theme==="auto"?"Use system theme":"Use "+theme+" mode","Appearance",()=>{ROOT.theme=theme;save();applyTheme()},"theme","◐");
 add("interface","Interface preferences","Settings",()=>$("interfaceOpen").click(),"layout privacy animations","☷");
 add("backup","Backup & Restore","Settings",()=>$("io").click(),"export import settings","↕");
 return out;}
 function score(c,q){const name=c.name.toLowerCase(),hay=(name+" "+c.group+" "+c.extra).toLowerCase();if(!q)return 0;if(name===q)return 100;if(name.startsWith(q))return 80;if(name.includes(q))return 65;if(q.split(/\s+/).every(w=>hay.includes(w)))return 45;if(q.length<3)return -1;let i=0;for(const ch of name)if(ch===q[i])i++;return i===q.length?10:-1;}
 function draw(){const raw=input.value.trim(),q=raw.toLowerCase();const all=commands();items=q?all.map(c=>({c,s:score(c,q)})).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s).map(x=>x.c):[...recent.map(id=>all.find(c=>c.id===id)).filter(Boolean),...all.filter(c=>!recent.includes(c.id))];const match=raw.match(/^(wiki|ge|pvm|note|task)\s+(.+)$/i);if(match){const prefix=match[1].toLowerCase(),term=match[2].trim(),needle=term.toLowerCase();if(prefix==="task")items=all.filter(c=>/^(task|sub):/.test(c.id)&&score(c,needle)>=0).sort((a,b)=>score(b,needle)-score(a,needle));else if(prefix==="note"){const text=typeof S.notes==="string"?S.notes:"";const pos=text.toLowerCase().indexOf(needle);items=pos<0?[]:[{id:"note-search",name:text.slice(Math.max(0,pos-35),pos+term.length+65),group:"Scratchpad · current character",icon:"✎",run:()=>{openPersonal("notes");editor.focus();const walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode()){const i=node.textContent.toLowerCase().indexOf(needle);if(i>=0){const range=document.createRange();range.setStart(node,i);range.setEnd(node,i+term.length);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);node.parentElement.scrollIntoView({block:"center"});break}}}}]}else{const urls={wiki:"https://runescape.wiki/w/Special:Search?search=",ge:"https://runescape.wiki/w/Special:Search?search=",pvm:"https://www.google.com/search?q="};items=[{id:prefix+"-search",name:(prefix==="ge"?"Find item and GE price: ":prefix==="pvm"?"Find PvME guide: ":"Search Wiki: ")+term,group:prefix==="ge"?"RuneScape Wiki · item prices":prefix==="pvm"?"PvME · site search":"RuneScape Wiki",icon:"↗",run:()=>window.open(urls[prefix]+encodeURIComponent(prefix==="pvm"?"site:pvme.io "+term:term),"_blank","noopener,noreferrer")}]}}items=items.slice(0,60);active=0;results.replaceChildren();items.forEach((c,i)=>{const b=document.createElement("div");b.id="pal-option-"+i;b.className="pal-option";b.setAttribute("role","option");const icon=document.createElement("span"),copy=document.createElement("span"),name=document.createElement("strong"),group=document.createElement("small");icon.className="pal-icon";icon.textContent=c.icon;name.textContent=c.name;group.textContent=c.group;copy.append(name,group);b.append(icon,copy);b.onpointerdown=e=>e.preventDefault();b.onclick=()=>run(i);results.append(b)});if(!items.length){const p=document.createElement("p");p.textContent="No matching commands";results.append(p)}$("palCount").textContent=items.length+" results";select(0);}
 function select(i){if(!items.length){input.removeAttribute("aria-activedescendant");return}active=(i+items.length)%items.length;[...results.children].forEach((b,j)=>b.setAttribute("aria-selected",String(j===active)));input.setAttribute("aria-activedescendant","pal-option-"+active);results.children[active].scrollIntoView({block:"nearest"});}
 function run(i){const c=items[i];if(!c)return;recent=[c.id,...recent.filter(id=>id!==c.id)].slice(0,8);try{localStorage.setItem("ozvault-palette-recent",JSON.stringify(recent))}catch(e){}dlg.close();c.run()}
 function open(){if(dlg.open){dlg.close();return}if(document.querySelector("dialog[open]"))return;previous=document.activeElement;closeMenu();closeDrawer();input.value="";dlg.showModal();draw();input.focus()}
 $("paletteOpen").onclick=open;$("palClose").onclick=()=>dlg.close();input.oninput=draw;
 dlg.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();select(active+(e.key==="ArrowDown"?1:-1))}else if(e.key==="Enter"&&e.target===input){e.preventDefault();run(active)}});
 document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==="k"){if(!dlg.open&&document.querySelector("dialog[open]"))return;e.preventDefault();open()}});
 dlg.addEventListener("cancel",()=>{if(previous?.isConnected)requestAnimationFrame(()=>previous.focus())});
})();
