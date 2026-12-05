const $=id=>document.getElementById(id);
const ICO=d=>`<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const EYE=ICO('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
const EYEOFF=ICO('<path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.5 0-10-7-10-7a17.6 17.6 0 0 1 5.1-5.9M9.9 5.2A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-2.2 3.2M1 1l22 22"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>');
const PEN=ICO('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>');
const TRASH=ICO('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>');
const WIKI_S="https://runescape.wiki/w/Special:Search?search=";
const autoWiki=n=>WIKI_S+encodeURIComponent(n);
function wikiBtn(t){if(!t.wiki)return`<span class="a wk ph" aria-hidden="true">${BOOK}</span>`;const tt=t.wiki.indexOf(WIKI_S)===0?"Search the RS Wiki":"Open wiki page";
  return `<a class="a wk" href="${esc(t.wiki)}" target="_blank" rel="noopener" title="${tt}" aria-label="${tt}: ${esc(t.name)}">${BOOK}</a>`}
const BOOK=ICO('<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>');
const ACC={gold:["#f2b84b","#805600"],blue:["#5aa9ff","#1a62c9"],green:["#5fd38d","#1d7a45"],red:["#ff7a7a","#c02f2f"],purple:["#b794f6","#6b3fc0"],teal:["#4fd1c5","#0f7f78"],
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

let S,ROOT,RS=[],editK,DRAG,POP,TICK=null,Q="",UNDO=null,UT,PM=null;const SEL=new Set();
const rankOf=(k,t)=>ROOT.doneLast&&S.done[k][t.id]?1:0;
const uid=()=>Math.random().toString(36).slice(2,9);
function defaultSubs(name){return (DEFAULT_SUBS[name]||[]).map(x=>({id:uid(),name:x[0],note:x[1]||""}))}
function subs(t){return Array.isArray(t.subs)?t.subs:[]}
function subCount(t,d){return subs(t).filter(s=>d[s.id]).length}
function setParent(t,d,on){for(const s of subs(t)){if(on)d[s.id]=true;else delete d[s.id]}if(on){d[t.id]=true;if(subs(t).length)t.subOpen=false}else delete d[t.id]}
function clearTask(t,d){setParent(t,d,false)}
function defaultTask(t){return {id:uid(),name:t.name,url:t.url||"",note:t.note||"",wiki:t.wiki!==undefined?t.wiki:autoWiki(t.name),hidden:false,subs:defaultSubs(t.name)}}
function fresh(){const s={tasks:{},done:{},cycle:{},showHidden:{},collapsed:{},weeklyShopRunsMigrated:true};
  for(const k in DEFAULTS){s.tasks[k]=DEFAULTS[k].map(defaultTask);s.done[k]={};s.cycle[k]=0;s.showHidden[k]=false}return s}
function load(){let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(o&&o.profiles&&o.profiles[o.current])ROOT=o;
  else ROOT={current:"p1",profiles:{p1:{name:"Main",data:(o&&o.tasks&&o.done)?o:fresh()}}};
  const needsShopRuns=!ROOT.profiles[ROOT.current].data.weeklyShopRunsMigrated;
  pick();
  if(needsShopRuns&&S.weeklyShopRunsMigrated){
    // Preserve the last user edit timestamp used for cloud conflict resolution.
    try{localStorage.setItem(KEY,JSON.stringify(ROOT))}catch{}
  }
}
function migrateTask(from,to,name){
  S.tasks[from]=S.tasks[from].filter(task=>{
    if(task.name.toLowerCase()!==name)return true;
    clearTask(task,S.done[from]);
    S.tasks[to].push(task);
    return false;
  });
}
function pick(){S=ROOT.profiles[ROOT.current].data;S.showHidden=S.showHidden||{};S.collapsed=S.collapsed||{};S.streak=S.streak||{};S.autoCol=S.autoCol||{};
  for(const tasks of Object.values(S.tasks))for(const task of tasks){
    if(task.name!=="Dream of Iaia XP")continue;
    const oldName=task.name;
    task.name="Dream Of Iaia";
    if(task.wiki===autoWiki(oldName))task.wiki=autoWiki(task.name);
  }
  if(!S.weeklyTasksMigrated){
    migrateTask("monthly","weekly","dream of iaia");
    migrateTask("daily","weekly","crystal tree blossom");
    S.weeklyTasksMigrated=true;
  }
  if(!S.waterFiltrationMigrated){
    migrateTask("weekly","monthly","water filtration");
    S.waterFiltrationMigrated=true;
  }
  if(!S.weeklyShopRunsMigrated){
    const existing=new Set(S.tasks.weekly.map(task=>task.name.trim().toLowerCase()));
    const shopRuns=DEFAULTS.weekly.filter(task=>["Herblore Shop run","Bloodweed Seed Shop run"].includes(task.name));
    for(const task of shopRuns){
      if(!existing.has(task.name.toLowerCase()))S.tasks.weekly.push(defaultTask(task));
    }
    // Retry on reload if the browser is still using an older defaults.js.
    S.weeklyShopRunsMigrated=shopRuns.length===2;
  }
  for(const task of S.tasks.monthly){
    if(task.name!=="God Statues"||task.godStatuesMigrated)continue;
    const existing=subs(task);
    const names=new Set(existing.map(sub=>sub.name.trim().toLowerCase()));
    task.subs=existing.concat(defaultSubs(task.name).filter(sub=>!names.has(sub.name.toLowerCase())));
    task.godStatuesMigrated=true;
    if(S.done.monthly[task.id])setParent(task,S.done.monthly,true);
  }
  for(const tasks of Object.values(S.tasks))for(const task of tasks){
    if(task.name!=="Invention Shop Run")continue;
    for(const shop of subs(task)){
      if(shop.name!=="Slayer Equipment"||!shop.note)continue;
      shop.note=shop.note
        .replace(/(^|[\r\n]|,\s*)[ \t]*Broad arrowheads[ \t]*,\s*/gi,"$1")
        .replace(/,[ \t]*Broad arrowheads[ \t]*(?=\r?$|\n)/gi,"")
        .replace(/^[ \t]*Broad arrowheads[ \t]*(?:\r?\n|$)/gim,"");
    }
  }
  for(const k in S.tasks)S.tasks[k].forEach(t=>{delete t.pinned;delete t.skipped;if(t.name==="Rune Shop Run"&&t.note==="Mage Bank, Wizards’ Guild, Lunar Isle, Mage of Zamorak, Pest Control, and Ali’s Discount Wares after The Feud")t.note="";if(t.name==="Invention Shop Run"&&t.note==="Slayer Equipment (any slayer master, or Burthorpe for separate stock): Enchanted gem pack, Broad arrowheads, Insulated boots\nZaff’s Superior Spellcasting (Varrock): Armour, staves, wands, orbs\nBetty’s Magic Emporium (Port Sarim): Armour, staves, wands, orbs\nLowe’s Archery Emporium (Varrock): Armour, crossbows, bows\nMartin Thwait’s Lost and Found (Rogue’s Den): Knives and claws\nWhite Knight Master Armoury (White Knights’ Castle): All items\nAli Morrisane, after Ali the Trader (Al Kharid): Blackjacks")t.note="";if(t.subs===undefined||(t.name==="Broad Arrowheads"&&Array.isArray(t.subs)&&t.subs.length===0&&!t.broadShopMigrated)){t.subs=defaultSubs(t.name);if(t.name==="Broad Arrowheads")t.broadShopMigrated=true;if(S.done[k][t.id])setParent(t,S.done[k],true)}delete t.autoSub; if(subs(t).length){const d=S.done[k];if(subCount(t,d)===subs(t).length)d[t.id]=true;else delete d[t.id]}for(const sub of subs(t))delete sub.wiki;if(t.name==="Fort BXP"&&(t.wiki===undefined||t.wiki===autoWiki(t.name)))t.wiki="";if(t.wiki===undefined)t.wiki=t.name==="Invention Shop Run"?"":autoWiki(t.name)})}
function save(){if(UNDO?.bulk){UNDO=null;$("bulkUndo").hidden=true}try{localStorage.setItem(KEY,JSON.stringify(ROOT));localStorage.setItem(KEY+".modified",String(Date.now()))}catch(e){}
  try{window.dispatchEvent(new CustomEvent("rschecklist:save"))}catch(e){}}
function checkResets(){const n=new Date();let ch=false;
  for(const k in CYCLES){const l=CYCLES[k].last(n);if((S.cycle[k]||0)<l){S.done[k]={};S.cycle[k]=l;ch=true;RS.push(CYCLES[k].title)}}
  if(ch)save();return ch}
function streakOf(k){return S.streak[k]||(S.streak[k]={n:0,best:0,last:0,p:null})}
const UTC_DAY=864e5;
function vacationPeriods(){return Array.isArray(ROOT.vacations)?ROOT.vacations:[]}
function vacationActive(now=Date.now()){
  return vacationPeriods().some(period=>period&&period.start<=now&&now<period.end);
}
function protectedReset(reset){
  return vacationPeriods().some(period=>period&&period.start<reset&&reset<=period.end);
}
function continuesStreak(k,last,current){
  if(!last||last>current)return false;
  let reset=current;
  while(reset>last){
    const previous=CYCLES[k].prev(reset);
    if(previous===last)return true;
    if(!protectedReset(reset))return false;
    reset=previous;
  }
  return reset===last;
}
function syncStreak(k,vis){const L=S.cycle[k];if(!L)return false;
  if(vacationActive())return false;
  const st=streakOf(k),d=S.done[k],full=vis.length>0&&vis.every(t=>d[t.id]);
  if(full&&st.last!==L){st.p={n:st.n,best:st.best,last:st.last};st.n=continuesStreak(k,st.last,L)?st.n+1:1;st.last=L;st.best=Math.max(st.best,st.n);return true}
  if(!full&&st.last===L&&st.p){st.n=st.p.n;st.best=st.p.best;st.last=st.p.last;st.p=null;return true}
  return false}
function curStreak(k){const st=S.streak[k];return st&&continuesStreak(k,st.last,S.cycle[k])?st.n:0}
const resetDateFormat=new Intl.DateTimeFormat(undefined,{
  weekday:"short",year:"numeric",month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"
});
function undoSnapshot(){return {cur:ROOT.current,p:JSON.stringify(ROOT.profiles)}}
function snap(msg){UNDO=undoSnapshot();$("bulkUndo").hidden=true;toast(msg)}
function toast(msg){$("tmsg").textContent=msg;$("toast").classList.add("show");clearTimeout(UT);UT=setTimeout(()=>$("toast").classList.remove("show"),8000)}
function applyTheme(){const t=ROOT.theme||"dark";
  const font=$("fontStyle");
  font.value=ROOT.fontStyle||"system";
  if(!font.value)font.value="system";
  document.documentElement.dataset.font=font.value;
  const light=t==="light"||(t==="auto"&&mq&&mq.matches),custom=/^#[0-9a-f]{6}$/i.test(ROOT.accent||""),name=ACC[ROOT.accent]?ROOT.accent:"gold";
  document.documentElement.dataset.theme=light?"light":"dark";
  document.documentElement.style.setProperty("--accent",custom?readable(ROOT.accent,light):ACC[name][light?1:0]);
  document.querySelector('meta[name=theme-color]').content=light?"#f6f7f9":"#000000";
  const cp=$("acCustom");cp.classList.toggle("on",custom);cp.value=custom?ROOT.accent:ACC[name][0];
  document.querySelectorAll("[data-th]").forEach(b=>{const active=b.dataset.th===t;b.classList.toggle("on",active);b.setAttribute("aria-pressed",String(active))});
  document.querySelectorAll(".swb").forEach(b=>{b.style.background=ACC[b.dataset.ac][light?1:0];b.classList.toggle("on",!custom&&b.dataset.ac===name)})}
function buildSwatches(){const r=$("acRow");r.innerHTML="";for(const k of ["gold","blue","green","red","purple","teal"]){const b=document.createElement("button");b.className="swb";b.dataset.ac=k;b.title=k[0].toUpperCase()+k.slice(1);b.setAttribute("aria-label",b.title+" accent");r.appendChild(b)}
  const c=document.createElement("input");c.type="color";c.id="acCustom";c.value="#f2b84b";c.title="Custom colour";c.setAttribute("aria-label","Custom accent colour");
  c.oninput=()=>{ROOT.accent=c.value;save();applyTheme()};
  const picker=document.createElement("span");
  picker.className="accent-picker";
  picker.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 7 5 5M9 10l6.5-6.5a2.8 2.8 0 0 1 4 4L13 14l-4-4Z"/><path d="m10 11-6 6v3h3l6-6"/></svg>';
  picker.appendChild(c);
  r.appendChild(picker)}
function fmt(ms){
  const seconds=Math.max(0,Math.ceil(ms/1000));
  if(ms<60000)return `${seconds}s`;
  const minutes=Math.floor(ms/60000),days=Math.floor(minutes/1440),hours=Math.floor(minutes/60)%24;
  const remainingMinutes=minutes%60;
  if(days)return `${days}d ${hours}h ${remainingMinutes}m`;
  return hours?`${hours}h ${remainingMinutes}m`:`${remainingMinutes}m`;
}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fixUrl=u=>u&&!/^https?:\/\//i.test(u)?"https://"+u:u;


function celebrate(sec){
  if(ROOT.celebrations===false||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  sec.classList.add("pop");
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
const mobileTouch=matchMedia("(pointer: coarse)");
function canSwipe(){return mobileTouch.matches&&navigator.maxTouchPoints>0&&ROOT.swipeActions!==false}
function bindSwipe(li,onRight){
  let start=null;
  const clear=()=>{start=null;li.classList.remove('swipe-right');li.style.removeProperty('--swipe-x')};
  li.addEventListener('touchstart',e=>{
    clear();if(!canSwipe()||document.body.classList.contains('edit')||e.touches.length!==1||e.target.closest('button,input,a,.info'))return;
    const t=e.touches[0];start={x:t.clientX,y:t.clientY,id:t.identifier,locked:false};
  },{passive:true});
  li.addEventListener('touchmove',e=>{
    if(!start)return;if(!canSwipe()||e.touches.length!==1){clear();return}
    const t=e.touches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;
    if(!start.locked){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){clear();return}if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.5)return;start.locked=true}
    if(dx<0){clear();return}
    if(e.cancelable)e.preventDefault();
    li.classList.toggle('swipe-right',dx>0);
    li.style.setProperty('--swipe-x',Math.min(75,dx)+'px');
  },{passive:false});
  li.addEventListener('touchcancel',clear,{passive:true});
  li.addEventListener('touchend',e=>{
    if(!start)return;const t=Array.from(e.changedTouches).find(t=>t.identifier===start.id);
    const dx=t?t.clientX-start.x:0,dy=t?t.clientY-start.y:0;
    const valid=start.locked&&Math.abs(dx)>=65&&Math.abs(dx)>Math.abs(dy)*1.5;clear();
    if(!valid||dx<0||!canSwipe()||document.body.classList.contains('edit'))return;
    if(e.cancelable)e.preventDefault();
    if(onRight()){try{navigator.vibrate?.(18)}catch(_){}}
  },{passive:false});
}

const UI_ICONS={daily:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',weekly:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',monthly:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',all:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'};
function render(){
  const locked=vacationActive();
  if(locked&&document.body.classList.contains("edit")){$("edit").onclick();return}
  document.body.classList.add("compact");
  syncQuickActions();
  syncView();syncSidebar();syncQuick();
  document.body.classList.toggle("searching",!!Q);
  const editMode=document.body.classList.contains("edit"),query=Q.toLowerCase();
  const firstUse=!editMode&&!Q&&!locked&&Object.keys(CYCLES).every(k=>!S.tasks[k].length);
  const app=$("app"),bulk=$("bulk"),vacationBanner=$("vacationBanner"),firstTask=$("firstTask");
  bulk.hidden=!editMode;
  firstTask.hidden=!firstUse;
  app.replaceChildren(bulk,vacationBanner,firstTask);
  app.classList.toggle("vacation-locked",locked);
  vacationBanner.hidden=!locked;
  $("edit").disabled=locked;
  $("actionMenu").querySelector('[data-action="add"]').hidden=locked;
  if(locked){
    DRAG=null;
    UNDO=null;
    $("toast").classList.remove("show");
    if($("dlgE").open)$("dlgE").close();
  }
  app.classList.toggle("show-task-notes",ROOT.showTaskNotesInline===true);
  let matches=0,taskNumber=0;
  const streakPanel=document.createElement("div");streakPanel.className="tracker-streak-summary";streakPanel.setAttribute("role","group");streakPanel.setAttribute("aria-label","Streak summary");
  streakPanel.hidden=firstUse||ROOT.showStreakSummary===false;
  app.appendChild(streakPanel);
  for(const k in CYCLES){
    const sec=document.createElement("section");
    const all=S.tasks[k],done=S.done[k],vis=all.filter(t=>!t.hidden);
    const hn=all.filter(t=>t.hidden).length,shown=[],show=!!S.showHidden[k];
    const cnt=vis.filter(t=>done[t.id]).length,complete=vis.length>0&&cnt===vis.length;
    if(syncStreak(k,vis))save();
    sec.dataset.k=k;sec.toggleAttribute("data-incomplete",cnt<vis.length);
    sec.classList.toggle("empty-section",!all.length);
    // Reopen sections collapsed automatically by older versions; preserve manual collapse.
    if(S.autoCol[k]){S.autoCol[k]=false;S.collapsed[k]=false;save()}
    const stk=curStreak(k),sb=S.streak[k]?S.streak[k].best:0;
    const shopRuns=all.filter(t=>subs(t).length),allShopRunsOpen=shopRuns.length>0&&shopRuns.every(t=>t.subOpen);
    const collapsed=!!S.collapsed[k]&&!Q;
    const sectionActions=k.charAt(0).toUpperCase()+k.slice(1)+" actions";
    const resetDetail=`Next reset: ${resetDateFormat.format(CYCLES[k].next(S.cycle[k]))}`;
    sec.innerHTML=`<div class="head"><button class="h2c" aria-label="Toggle ${CYCLES[k].title}" aria-expanded="${!S.collapsed[k]||!!Q}"><span class="section-icon">${ICO(UI_ICONS[k])}</span><span class="section-title">${CYCLES[k].title}<span class="section-chevron">${ICO('<path d="m6 9 6 6 6-6"/>')}</span></span></button><div class="section-total"><strong aria-label="${cnt} of ${vis.length} entries complete">${complete?ICO('<path d="m5 12 4 4L19 6"/>'):""}${cnt}/${vis.length}</strong></div><details class="section-menu"><summary title="${sectionActions}" aria-label="${sectionActions}">${ICO('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>')}</summary><div class="section-actions"><button data-all ${vis.length?"":"disabled"}>${complete?"Unmark all":"Mark all complete"}</button>${shopRuns.length?`<button data-shop-toggle ${Q?"disabled":""}>${allShopRunsOpen?"Collapse":"Expand"} all shop runs</button>`:""}${hn&&!editMode&&!Q?`<button data-sh class="${show?"on":""}">${show?"Hide":"Show"} hidden (${hn})</button>`:""}<button class="ed" data-sel>Select all</button></div></details></div>
      <div class="bar"><i style="width:${vis.length?cnt/vis.length*100:0}%"></i></div><div class="sub" ${ROOT.showResetCountdowns===false?"hidden":""}><span class="reset-time" tabindex="0" role="group" aria-describedby="reset-detail-${k}">Resets in <span class="timer" data-k="${k}"></span><span class="reset-detail" id="reset-detail-${k}" role="tooltip">${esc(resetDetail)}</span></span></div><ul></ul>
      <div class="add"><button type="button" data-new>＋ Add entry</button></div>`;
    const streakDetails=()=>{const unit=CYCLES[k].unit;$("streakTitle").textContent=CYCLES[k].title+" streak";$("streakCurrent").textContent=stk+" "+unit+(stk===1?"":"s");$("streakBest").textContent=sb+" "+unit+(sb===1?"":"s");$("dlgStreak").showModal()};
    const streakButton=document.createElement("button");streakButton.type="button";streakButton.className="tracker-streak-item";streakButton.innerHTML=`<small>${({day:"Daily",week:"Weekly",month:"Monthly"})[CYCLES[k].unit] || CYCLES[k].title}<span class="streak-label-suffix"> streak</span></small><strong>${ICO('<path d="M12 22c4 0 7-3 7-7 0-4-3-7-5-10 0 3-1 5-3 6 0-3-2-6-3-7 0 4-4 7-4 11 0 4 3 7 8 7Z"/>')}<span>${stk} ${CYCLES[k].unit}${stk===1?"":"s"}</span></strong>`;streakButton.setAttribute("aria-label",CYCLES[k].title+" streak: "+stk+" "+CYCLES[k].unit+(stk===1?"":"s"));streakButton.title="Personal best: "+sb;streakButton.onclick=streakDetails;streakPanel.appendChild(streakButton);
    const shopToggle=sec.querySelector("[data-shop-toggle]");if(shopToggle)shopToggle.onclick=()=>{if(Q)return;shopRuns.forEach(t=>t.subOpen=!allShopRunsOpen);save();render()};
    const menu=sec.querySelector(".section-menu");menu.addEventListener("toggle",()=>{if(menu.open)document.querySelectorAll(".section-menu[open]").forEach(other=>{if(other!==menu)other.open=false})});
    if(collapsed)sec.classList.add("col");
    sec.querySelector(".h2c").onclick=()=>{if(Q)return;S.collapsed[k]=!S.collapsed[k];S.autoCol[k]=false;save();render()};
    const ul=sec.querySelector("ul");if(complete)sec.classList.add("full");if(POP===k&&complete)celebrate(sec);
    if(TICK&&TICK.k===k){sec.classList.add("tk");const bi=sec.querySelector(".bar i");if(bi)bi.style.setProperty("--from",(vis.length?Math.max(0,cnt-1)/vis.length*100:0)+"%")}
    all.map((t,i)=>[t,i]).sort((a,b)=>rankOf(k,a[0])-rankOf(k,b[0])||a[1]-b[1]).map(x=>x[0]).forEach(t=>{
      if(t.hidden&&!show&&!editMode&&!Q)return;
      if(ROOT.hideDone&&done[t.id]&&!Q&&!editMode)return;
      if(Q&&!(t.name+" "+(t.note||"")+" "+subs(t).map(s=>s.name+" "+(s.note||"")).join(" ")).toLowerCase().includes(query))return;shown.push(t);
      const isDone=!!done[t.id];
      const li=document.createElement("li");li.className=[isDone?"done":"",t.hidden?"hid":"",SEL.has(t.id)?"sel":""].filter(Boolean).join(" ");
      if(TICK&&TICK.id===t.id)li.classList.add("just");
      const checkboxId=`task-done-${++taskNumber}`;
      const hasSubtasks=subs(t).length>0,canTapName=!hasSubtasks&&!editMode&&!locked;
      const label=canTapName?`<label class="task-name-toggle" for="${checkboxId}">${esc(t.name)}</label>`:hasSubtasks?"":esc(t.name);
      const entryLink=t.url?`<a href="${esc(t.url)}" target="_blank" rel="noopener" class="subparentlink" title="Open entry link" aria-label="Open entry link">↗</a>`:"";
      li.innerHTML=`<input type="checkbox" id="${checkboxId}" class="dc" aria-label="${esc(t.name)} complete" ${isDone?"checked":""}><input type="checkbox" class="sc" aria-label="Select" ${SEL.has(t.id)?"checked":""}><span class="n"><b${t.note?` title="${esc(t.note)}"`:""}>${label}${entryLink}</b>${t.hidden?'<span class="hidden-tag">Hidden</span>':""}${t.note?`<span class="info" title="Show notes">ⓘ</span><span class="note">${esc(t.note)}</span>`:""}</span>
        <button class="a ed en" title="Edit entry" aria-label="Edit entry">${PEN}<span class="entry-action-label">Edit</span></button>${wikiBtn(t)}<button class="a hd" title="${t.hidden?"Unhide":"Hide"}" aria-label="${t.hidden?"Unhide entry":"Hide entry"}" aria-pressed="${!!t.hidden}">${t.hidden?EYEOFF:EYE}<span class="entry-action-label">${t.hidden?"Unhide":"Hide"}</span></button><button class="a ed del" data-destructive title="Delete entry" aria-label="Delete entry">${TRASH}<span class="entry-action-label">Delete</span></button>`;
      li.querySelector(".sc").onchange=e=>{if(e.target.checked)SEL.add(t.id);else SEL.delete(t.id);li.classList.toggle("sel",e.target.checked);updateBulk()};
      const setDone=checked=>{
        const wasFull=vis.length>0&&vis.every(x=>done[x.id]);
        if(checked&&ROOT.hideDone)snap("Task completed");
        setParent(t,done,checked);save();TICK=checked?{k,id:t.id}:null;
        if(!wasFull&&vis.length&&vis.every(x=>done[x.id]))POP=k;
        render();
      };
      li.querySelector(".dc").onchange=e=>setDone(e.target.checked);
      if(!locked)bindSwipe(li,()=>{if(done[t.id])return false;setDone(true);return true});
      const inf=li.querySelector(".info");if(inf)inf.onclick=()=>li.classList.toggle("open");
      li.querySelector(".hd").onclick=()=>{t.hidden=!t.hidden;save();render()};
      li.querySelector(".en").onclick=()=>openEdit(k,t);
      li.querySelector(".del").onclick=()=>{{SEL.delete(t.id);snap("Entry deleted");S.tasks[k]=all.filter(a=>a.id!==t.id);clearTask(t,done);save();render()}};
      li.dataset.taskId=t.id;li.draggable=!locked;
      li.ondragstart=e=>{DRAG={k,id:t.id};li.classList.add("dragging");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",t.id)}catch(_){}};
      li.ondragend=()=>{DRAG=null;document.querySelectorAll("#app .over,#app .dragging").forEach(x=>x.classList.remove("over","dragging"))};
      li.ondragover=e=>{if(DRAG){e.preventDefault();li.classList.add("over")}};
      li.ondragleave=()=>li.classList.remove("over");
      li.ondrop=e=>{e.preventDefault();e.stopPropagation();li.classList.remove("over");if(DRAG){const d=DRAG;DRAG=null;moveTask(d.k,d.id,k,t.id)}};
      if(hasSubtasks){
        const expanded=!!t.subOpen||!!Q;
        const toggle=document.createElement("button");toggle.type="button";toggle.className="subtoggle";
        toggle.setAttribute("aria-expanded",String(expanded));toggle.innerHTML=`<span class="subname">${esc(t.name)}</span> <span class="subcount">${subCount(t,done)}/${subs(t).length}</span> <span class="subchevron" aria-hidden="true">${ICO('<path d="m9 4 8 8-8 8"/>')}</span>`;
        toggle.onclick=()=>{if(Q)return;t.subOpen=!expanded;save();render()};
        li.querySelector(".n>b").prepend(toggle);
        const panel=document.createElement("div");panel.className="subpanel";panel.hidden=!expanded;
        for(const sub of subs(t)){const row=document.createElement("button");row.type="button";row.className="subitem";row.setAttribute("aria-pressed",String(!!done[sub.id]));row.innerHTML=`<span>${esc(sub.name)}</span>${sub.note?`<small>${esc(sub.note)}</small>`:""}`;
          row.onclick=()=>{snap("Subtask updated");const wasFull=vis.length>0&&vis.every(x=>done[x.id]);if(done[sub.id])delete done[sub.id];else done[sub.id]=true;if(subCount(t,done)===subs(t).length){done[t.id]=true;t.subOpen=false}else if(subCount(t,done)<subs(t).length)delete done[t.id];if(!wasFull&&vis.length&&vis.every(x=>done[x.id]))POP=k;save();render();if(row.isConnected===false){const next=document.querySelector(`[data-sub-id="${CSS.escape(sub.id)}"]`);if(next&&!next.closest("[hidden]"))next.focus({preventScroll:true})}};row.dataset.subId=sub.id;panel.appendChild(row)}
        li.querySelector(".n").appendChild(panel);panel.addEventListener("touchstart",e=>e.stopPropagation(),{passive:true});panel.addEventListener("dragstart",e=>e.preventDefault());
      }if(Q){for(const node of li.querySelectorAll(".n b:not(:has(.subtoggle)),.subname,.subitem span,.subitem small,.note")){const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);const texts=[];while(walker.nextNode())texts.push(walker.currentNode);for(const text of texts){const raw=text.nodeValue,lower=raw.toLowerCase();let pos=0,at;const frag=document.createDocumentFragment();while((at=lower.indexOf(query,pos))!==-1){frag.append(raw.slice(pos,at));const mark=document.createElement("mark");mark.textContent=raw.slice(at,at+query.length);frag.append(mark);pos=at+query.length}if(pos){frag.append(raw.slice(pos));text.replaceWith(frag)}}}}ul.appendChild(li)});
    if(!shown.length&&!Q){
      const empty=document.createElement("li");
      empty.className="empty-state";
      const message=document.createElement("span"),action=document.createElement("button");
      action.type="button";
      if(!all.length){
        message.textContent=`No ${k} tasks yet`;
        action.hidden=true;
      }else if(!editMode&&ROOT.hideDone&&vis.length){
        message.textContent="No entries match your filters";
        action.textContent="Clear Filters";
        action.dataset.viewAction="";
        action.onclick=()=>$("searchReset").click();
      }else if(hn&&!show){
        message.textContent="All entries are hidden";
        action.textContent="Show hidden entries";
        action.dataset.viewAction="";
        action.onclick=()=>{S.showHidden[k]=true;save();render()};
      }else{
        message.textContent="No entries in this view";
        action.hidden=true;
      }
      empty.append(message,action);
      ul.appendChild(empty);
    }
    sec.querySelector("[data-all]").onclick=()=>{if(!vis.length)return;const wasFull=vis.every(t=>done[t.id]);snap(CYCLES[k].title+(wasFull?" unmarked":" marked complete"));vis.forEach(t=>setParent(t,done,!wasFull));if(!wasFull){POP=k}save();render()};
    const sh=sec.querySelector("[data-sh]");if(sh)sh.onclick=()=>{S.showHidden[k]=!show;save();render()};
    const selectAll=sec.querySelector("[data-sel]");
    selectAll.hidden=shown.length<2;
    selectAll.onclick=()=>{const every=shown.every(t=>SEL.has(t.id));shown.forEach(t=>every?SEL.delete(t.id):SEL.add(t.id));render()};
    sec.querySelector("[data-new]").onclick=()=>openNewEntry(k);
    sec.ondragover=e=>{if(DRAG)e.preventDefault()};
    sec.ondrop=e=>{e.preventDefault();if(DRAG){const d=DRAG;DRAG=null;moveTask(d.k,d.id,k,null)}};
    matches+=shown.length;
    sec.hidden=firstUse||(!!Q&&!shown.length);
    app.appendChild(sec);
  }
  const filters=[];
  if(Q)filters.push([`Search: “${Q.trim()}”`,clearSearch]);
  else if(!editMode){
    if(Object.keys(CYCLES).some(k=>S.showHidden[k]))filters.push(["Showing hidden entries",()=>{
      for(const k in CYCLES)S.showHidden[k]=false;
      save();render();
    }]);
    if(ROOT.hideDone)filters.push(["Completed entries hidden",()=>$("sideDone").click()]);
  }
  $("searchStatus").hidden=!filters.length||quickOpen||!!personalView;
  const resultCount=matches===0?"No entries match your filters":matches===1?"1 entry":`${matches} entries`;
  $("searchLabel").textContent=filters.length?resultCount:"";
  const chips=$("filterChips");
  chips.replaceChildren(...filters.map(([label,remove])=>{
    const button=document.createElement("button"),icon=document.createElement("span");
    button.type="button";
    button.textContent=label;
    button.setAttribute("aria-label",`Remove filter: ${label}`);
    icon.textContent="×";
    icon.setAttribute("aria-hidden","true");
    button.append(icon);
    button.onclick=()=>{remove();(chips.querySelector("button")||$("vbtn")).focus()};
    return button;
  }));
  if(locked){
    app.querySelectorAll("button:not(#vacationManage,[data-view-action]),input").forEach(control=>{control.disabled=true});
    app.querySelectorAll("a,summary,.info").forEach(control=>{control.inert=true});
  }
  POP=null;TICK=null;
  updateBulk();tick()}

function tick(){
  const n=new Date();
  if(checkResets()){if(RS.length)notify(RS.join(", ")+" reset");RS=[];render();return}
  if(vacationActive(n.getTime())!==$("app").classList.contains("vacation-locked")){render();return}
  remindBeforeReset(n);
  document.querySelectorAll(".timer").forEach(el=>{const k=el.dataset.k,l=CYCLES[k].last(n),ms=CYCLES[k].next(l)-n.getTime();
    const countdown=fmt(ms);
    if(el.textContent!==countdown)el.textContent=countdown;
    const sc=el.closest("section");if(sc)sc.classList.toggle("warn",ms<WARN_MS[k]&&sc.hasAttribute("data-incomplete"))})}

let editing=null,adding=false,draftSubs=[];
function drawSubs(){$("subError").textContent="";const host=$("subFields");host.hidden=!$("eMulti").checked;const list=$("subRows");list.innerHTML="";draftSubs.forEach((s,i)=>{const row=document.createElement("div");row.className="subeditor";row.innerHTML=`<input type="text" placeholder="Subtask name" aria-label="Subtask name" value="${esc(s.name)}"><input type="text" placeholder="Notes (optional)" aria-label="Subtask notes" value="${esc(s.note||"")}"><div class="row"><button type="button" data-remove>Remove</button></div>`;const inputs=row.querySelectorAll("input");["name","note"].forEach((k,j)=>inputs[j].oninput=()=>{s[k]=inputs[j].value;if(k==="name")$("subError").textContent=""});row.querySelector("[data-remove]").onclick=()=>{draftSubs.splice(i,1);drawSubs()};list.appendChild(row)})}
$("eMulti").onchange=()=>{if($("eMulti").checked&&!draftSubs.length)draftSubs.push({id:uid(),name:""});drawSubs()};
$("subAdd").onclick=()=>{draftSubs.push({id:uid(),name:""});drawSubs()};
function openNewEntry(k){openEdit(k,{id:uid(),name:"",hidden:false},true)}
function updateEntryDuplicateHint(){
  const hint=$("entryDuplicateHint"),name=$("eN").value.trim().toLowerCase(),k=$("eL").value;
  const duplicate=!!name&&S.tasks[k]?.some(t=>t!==editing&&String(t.name).trim().toLowerCase()===name);
  hint.hidden=!duplicate;
  hint.textContent=duplicate?`A task with this name already exists in ${CYCLES[k].title}.`:"";
}
$("eN").addEventListener("input",updateEntryDuplicateHint);
$("eL").addEventListener("change",updateEntryDuplicateHint);
function openEdit(k,t,isNew=false){if(vacationActive())return;editing=t;editK=k;adding=isNew;$("entryTitle").textContent=adding?"Add entry":"Edit entry";$("eDuplicate").hidden=adding;draftSubs=subs(t).map(s=>({...s}));$("eMulti").checked=!!draftSubs.length;drawSubs();$("eN").value=t.name;$("eU").value=t.url||"";$("eT").value=t.note||"";$("eW").value=t.wiki||"";$("eL").value=k;updateEntryDuplicateHint();$("entryOptions").open=!!(t.url||t.wiki||t.note||draftSubs.length);$("dlgE").showModal()}
$("fE").onsubmit=e=>{const n=$("eN").value.trim();if(vacationActive()||!editing||!n){e.preventDefault();return}const next=$("eMulti").checked?draftSubs.filter(s=>s.name.trim()).map(s=>({id:s.id,name:s.name.trim(),note:(s.note||"").trim()})):[];if($("eMulti").checked&&!next.length){e.preventDefault();$("entryOptions").open=true;$("subError").textContent="Add at least one named subtask.";return}const d=S.done[editK],wasDone=!!d[editing.id],old=subs(editing);snap(adding?"Entry added":"Entry edited");for(const s of old)if(!next.some(x=>x.id===s.id))delete d[s.id];editing.name=n;editing.url=fixUrl($("eU").value.trim());editing.note=$("eT").value.trim();editing.wiki=fixUrl($("eW").value.trim());editing.subs=next;delete editing.autoSub;if(!old.length&&wasDone)setParent(editing,d,true);else if(next.length){if(subCount(editing,d)<next.length)delete d[editing.id];else{d[editing.id]=true;if(!wasDone)editing.subOpen=false}}const nk=$("eL").value;if(adding){S.tasks[nk].push(editing);save();render()}else if(nk!==editK)moveTask(editK,editing.id,nk,null);else{save();render()}};
$("eDuplicate").onclick=()=>{if(!editing||adding)return;const copy={...editing,id:uid(),name:$("eN").value.trim()+" (copy)",url:$("eU").value,note:$("eT").value,wiki:$("eW").value,subs:$("eMulti").checked?draftSubs.map(s=>({...s,id:uid()})):[],subOpen:false};const target=$("eL").value;$("dlgE").close();openEdit(target,copy,true)};
$("eC").onclick=()=>$("dlgE").close();
$("firstTask").insertAdjacentHTML("afterbegin",ICO(UI_ICONS.all));
$("addFirstTask").onclick=()=>openNewEntry("daily");
$("eWa").onclick=()=>{const n=$("eN").value.trim();if(!n){$("eN").focus();$("eN").reportValidity();return}$("eW").value=autoWiki(n);$("eW").dispatchEvent(new Event("input",{bubbles:true}));$("eW").focus()};
{
  const header=$("hdr"),toolbar=$("trackerToolbar"),workspace=$("workspace");
  const updateStickyOffsets=()=>{
    workspace.style.setProperty("--tracker-sticky-top",header.getBoundingClientRect().height+"px");
    workspace.style.setProperty("--tracker-toolbar-height",toolbar.getBoundingClientRect().height+"px");
  };
  const observer=new ResizeObserver(updateStickyOffsets);
  observer.observe(header,{box:"border-box"});
  observer.observe(toolbar,{box:"border-box"});
  updateStickyOffsets();
}
$("edit").onclick=()=>{const on=document.body.classList.toggle("edit");$("edit").classList.toggle("on",on);$("edit").setAttribute("aria-pressed",String(on));$("manageLabel").textContent=on?"Done":"Manage entries";$("edit").title=on?"Done editing (E)":"Manage entries (E)";$("manageIcon").setAttribute("d",on?"M5 12l4 4L19 6":"M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2");if(!on)SEL.clear();render()};
function undoChange(){
  if(vacationActive()||!UNDO)return;
  const {cur,p,bulk}=UNDO;
  UNDO=null;SEL.clear();ROOT.profiles=JSON.parse(p);
  ROOT.current=ROOT.profiles[cur]?cur:Object.keys(ROOT.profiles)[0];
  if(bulk)$("bulkMessage").textContent="Bulk change undone";
  pick();save();fillProf();render();$("toast").classList.remove("show");
  if(bulk)$("bulk").focus({preventScroll:true});
}
$("tundo").onclick=undoChange;
$("bulkUndo").onclick=undoChange;
const trackerDisplayDefaults={showResetCountdowns:true,showStreakSummary:true,showTaskNotesInline:false};
function pendingVacation(now=Date.now()){
  return vacationPeriods().find(period=>period&&period.end>now);
}
const utcDate=timestamp=>new Date(timestamp).toISOString().slice(0,10);
function syncVacationSettings(){
  const now=Date.now(),period=pendingVacation(now),today=utcDate(now);
  $("vacationDates").hidden=!!period;
  $("vacationStop").hidden=!period;
  if(!$("vacationStart").value)$("vacationStart").value=today;
  if(period){
    const active=period.start<=now;
    $("vacationStatus").textContent=(active?"Active":"Scheduled")+" · "+utcDate(period.start)+" to "+utcDate(period.end-UTC_DAY)+" UTC";
    $("vacationStop").textContent=active?"End vacation now":"Cancel scheduled vacation";
  }else{
    $("vacationStatus").textContent="";
  }
}
function syncVacationLength(){
  const custom=$("vacationLength").value==="custom";
  $("vacationDaysField").hidden=!custom;
  $("vacationDays").disabled=!custom;
}
$("vacationLength").onchange=syncVacationLength;
$("vacationForm").onsubmit=e=>{
  e.preventDefault();
  const now=Date.now(),date=$("vacationStart").value,start=Date.parse(date+"T00:00:00Z");
  const length=$("vacationLength").value;
  const days=length==="custom"?$("vacationDays").valueAsNumber:Number(length);
  const end=start+days*UTC_DAY;
  if(pendingVacation(now))return syncVacationSettings();
  if(!Number.isFinite(start)||utcDate(start)!==date||start<CYCLES.daily.last(new Date(now))){
    $("vacationStatus").textContent="Enter today or a future date in YYYY-MM-DD format.";
    return;
  }
  if(!Number.isSafeInteger(days)||days<1||end>Date.UTC(9999,11,31)+UTC_DAY){
    $("vacationStatus").textContent="Enter a valid vacation length in whole days.";
    return;
  }
  ROOT.vacations=[...vacationPeriods(),{start,end}];
  e.target.reset();
  syncVacationLength();
  save();syncVacationSettings();render();
};
$("vacationStop").onclick=()=>{
  const now=Date.now(),period=pendingVacation(now);
  if(!period)return syncVacationSettings();
  if(period.start>=now)ROOT.vacations=vacationPeriods().filter(item=>item!==period);
  else period.end=now;
  save();syncVacationSettings();render();
};
for(const key of Object.keys(trackerDisplayDefaults)){
  $(key).onchange=e=>{ROOT[key]=e.target.checked;save();render()};
}
$("theme").onclick=()=>{
  $("celebrations").checked=ROOT.celebrations!==false;
  for(const [key,defaultValue] of Object.entries(trackerDisplayDefaults))$(key).checked=ROOT[key]??defaultValue;
  $("swipeSetting").hidden=!mobileTouch.matches||!(navigator.maxTouchPoints>0);
  $("swipeActions").checked=ROOT.swipeActions!==false;
  $("dlgT").showModal();
};
$("tClose").onclick=()=>$("dlgT").close();
$("fontStyle").onchange=e=>{ROOT.fontStyle=e.target.value;applyTheme();save()};
$("celebrations").onchange=e=>{ROOT.celebrations=e.target.checked;save()};
$("swipeActions").onchange=e=>{ROOT.swipeActions=e.target.checked;save()};
$("showQuickActions").onchange=e=>{ROOT.showQuickActions=e.target.checked;syncQuickActions();save()};
$("quickLinksSameTab").onchange=e=>{ROOT.quickLinksSameTab=e.target.checked;save();drawLinks()};
$("dlgT").addEventListener("click",e=>{const b=e.target.closest("[data-th],[data-ac]");if(!b)return;if(b.dataset.th)ROOT.theme=b.dataset.th;if(b.dataset.ac)ROOT.accent=b.dataset.ac;save();applyTheme()});
if(mq&&mq.addEventListener)mq.addEventListener("change",()=>applyTheme());
$("dlast").onchange=e=>{ROOT.doneLast=e.target.checked;save();render()};
function buildBtnOpts(){BTNS.forEach(([k,label,ico])=>{const l=document.createElement("label");l.className="opt";
  l.innerHTML=`<input type="checkbox" data-btn="${k}">${ico()}<span>${label}</span>`;
  l.querySelector("input").onchange=e=>{ROOT.btnOff=ROOT.btnOff||{};ROOT.btnOff[k]=!e.target.checked;save();render()};
  $("btnOpts").appendChild(l)})}
function syncView(){const off=ROOT.btnOff||{};$("dlast").checked=!!ROOT.doneLast;
  BTNS.forEach(([k])=>{document.body.classList.toggle("no-"+k,!!off[k]);const i=document.querySelector(`[data-btn="${k}"]`);if(i)i.checked=!off[k]})}
function encodeBackup(data){
  const bytes=new TextEncoder().encode(JSON.stringify(data));
  let binary="";
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary)
}
function showExport(){$("tok").value=encodeBackup(ROOT);$("copyStatus").textContent=""}
function syncImportInput(){
  $("go").disabled=!$("imp").value.trim();
  $("err").hidden=true;
}
function openIO(){$("backupStatus").textContent="";
  showExport(); $("imp").value=""; syncImportInput();
  $("dlg").showModal()}
$("io").onclick=openIO;
$("close").onclick=()=>$("dlg").close();
$("imp").oninput=syncImportInput;
$("copy").onclick=async()=>{
  $("backupStatus").textContent="";
  $("copyStatus").textContent="";
  $("tok").select();
  let copied=false;
  try{await navigator.clipboard.writeText($("tok").value);copied=true}
  catch(_){try{copied=document.execCommand("copy")}catch(_){}}
  if(copied)$("backupStatus").textContent="Backup copied";
  else $("copyStatus").textContent="Couldn’t copy automatically. Copy the selected code manually.";
};
// Accepts JSON or a code
function parseImport(text){const t=text.replace(/^\uFEFF/,"").trim();
  if(t[0]==="{")return JSON.parse(t);
  const bytes=Uint8Array.from(atob(t),char=>char.charCodeAt(0));
  return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes))}
// Checks imported lists and fills in anything a hand-edited file left out
function cleanData(d){const obj=v=>v&&typeof v==="object"&&!Array.isArray(v);
  if(!obj(d)||!obj(d.tasks)||Object.keys(d.tasks).some(k=>!Object.prototype.hasOwnProperty.call(CYCLES,k)))throw 0;
  d.done=obj(d.done)?d.done:{};d.cycle=obj(d.cycle)?d.cycle:{};
  for(const k in CYCLES){const L=d.tasks[k]===undefined?[]:d.tasks[k];if(!Array.isArray(L))throw 0;
    d.tasks[k]=L.map(t=>{if(!obj(t)||typeof t.name!=="string"||!t.name.trim())throw 0;
      t.id=String(t.id||uid());t.url=fixUrl(String(t.url||""));t.note=String(t.note||"");
      if(t.wiki!==undefined)t.wiki=fixUrl(String(t.wiki||""));if(t.subs!==undefined){if(!Array.isArray(t.subs))throw 0;t.subs=t.subs.map(s=>{if(!obj(s)||typeof s.name!=="string"||!s.name.trim())throw 0;return {id:String(s.id||uid()),name:s.name,note:String(s.note||"")}})}return t});
    d.done[k]=obj(d.done[k])?d.done[k]:{}}
  return d}
$("go").onclick=async()=>{
  if($("go").disabled)return;
  $("err").hidden=true;
  let backup,isRoot;
  try{
    backup=parseImport($("imp").value);
    isRoot=!!(backup?.profiles&&typeof backup.current==="string"&&Object.prototype.hasOwnProperty.call(backup.profiles,backup.current));
    if(isRoot)Object.values(backup.profiles).forEach(p=>{p.name=String(p.name||"Character");cleanData(p.data)});
    else cleanData(backup);
  }catch(_){$("err").hidden=false;return}
  const scope=isRoot?"all characters and their checklist progress":`the checklist and progress for “${ROOT.profiles[ROOT.current].name}”`;
  if(!await askConfirm(`Restoring this backup will replace ${scope}.`,"Restore backup"))return;
  snap("Data imported");if(isRoot)ROOT=backup;else ROOT.profiles[ROOT.current].data=backup;SEL.clear();pick();applyTheme();checkResets();RS=[];save();fillProf();render();$("dlg").close()
};
$("defs").onclick=async()=>{if(await askConfirm(`Replace the tasks and progress for “${ROOT.profiles[ROOT.current].name}” with the default checklist?`,"Reset checklist")){snap("Reset to defaults");ROOT.profiles[ROOT.current].data=fresh();pick();checkResets();RS=[];save();render();$("dlg").close()}};

function moveTask(fk,id,tk,before){if(before===id)return;const from=S.tasks[fk],i=from.findIndex(x=>x.id===id);if(i<0)return;
  const [t]=from.splice(i,1);if(fk!==tk)clearTask(t,S.done[fk]);
  const to=S.tasks[tk];let j=before?to.findIndex(x=>x.id===before):-1;if(j<0)j=to.length;to.splice(j,0,t);save();render()}
const RESET_REMINDER_MS=2*60*60*1000,resetReminders=new Map();
function notificationsEnabled(){return ROOT.notif&&"Notification" in window&&Notification.permission==="granted"}
function remindBeforeReset(now){
  if(!notificationsEnabled()||vacationActive(now.getTime()))return;
  for(const [key,cycle] of Object.entries(CYCLES)){
    const deadline=cycle.next(cycle.last(now)),remaining=deadline-now.getTime();
    if(remaining<=0||remaining>RESET_REMINDER_MS)continue;
    const reminderKey=KEY+".reset-reminder."+ROOT.current+"."+key;
    if(resetReminders.get(reminderKey)===deadline)continue;
    if(!S.tasks[key].some(task=>!task.hidden&&!S.done[key][task.id]))continue;
    resetReminders.set(reminderKey,deadline);
    try{
      if(localStorage.getItem(reminderKey)===String(deadline))continue;
      localStorage.setItem(reminderKey,String(deadline));
    }catch(e){}
    const minutes=Math.ceil(remaining/60000);
    const time=minutes>=60?Math.floor(minutes/60)+" hr"+(minutes%60?" "+minutes%60+" min":""):minutes+" min";
    notify(`${ROOT.profiles[ROOT.current].name}: ${cycle.title} reset in ${time}. You still have unfinished tasks.`,reminderKey+"."+deadline);
  }
}
function notify(m,tag){if(!notificationsEnabled())return;
  const options={body:m,icon:"icon-192.png"};
  if(tag)options.tag=tag;
  const plain=()=>{try{new Notification("OzVault",options)}catch(e){}};
  if(!("serviceWorker" in navigator)){plain();return}
  navigator.serviceWorker.getRegistration().then(r=>r&&r.active?r.showNotification("OzVault",options):plain()).catch(plain)}
function runePixelsUrl(name){return "https://runepixels.com/players/"+encodeURIComponent(String(name).trim().toLowerCase())+"/skills"}
function fillProf(){
  const rp=$("runePixels"),name=ROOT.profiles[ROOT.current].name;
  const unnamed=!name.trim()||name.trim().toLowerCase()==="main";
  rp.hidden=unnamed;if(unnamed)rp.removeAttribute("href");else rp.href=runePixelsUrl(name);
  rp.title="View "+name+" on RunePixels (opens in new tab)";rp.setAttribute("aria-label",rp.title);
  const m=$("pmenu"),ids=Object.keys(ROOT.profiles),many=ids.length>1;
  const switchButton=$("charSwitch"),singleCharacter=$("singleCharacter");
  $("pname").textContent=singleCharacter.textContent=name;
  singleCharacter.hidden=many;
  $("charRename").hidden=many||!unnamed;
  switchButton.hidden=!many;
  switchButton.title="Switch character: "+name;
  switchButton.setAttribute("aria-label",switchButton.title);
  switchButton.setAttribute("aria-expanded","false");
  $("bell").classList.toggle("on",!!ROOT.notif);
  m.innerHTML='<div class="mh">Character settings</div>';
  ids.forEach(id=>{const p=ROOT.profiles[id],cur=id===ROOT.current,r=document.createElement("div");r.className="mi"+(cur?" cur":"");
    r.innerHTML=`<span class="sw"><span class="ck">${cur?"✓":""}</span><span class="pnm">${esc(p.name)}</span></span><button class="a mr" title="Rename" aria-label="Rename ${esc(p.name)}">${PEN}</button>${many?`<button class="a md" data-destructive title="Delete" aria-label="Delete ${esc(p.name)}">${TRASH}</button>`:""}`;
    r.querySelector(".mr").onclick=()=>openProf("ren",id);const d=r.querySelector(".md");if(d)d.onclick=()=>delProf(id);m.appendChild(r)});
  const add=document.createElement("button");add.className="mnew";add.textContent="＋ Add character";add.onclick=()=>openProf("new");m.appendChild(add);
  const sm=$("switchMenu");
  sm.hidden=true;sm.replaceChildren();
  if(!many)return;
  sm.innerHTML='<div class="mh">Switch character</div>';
  ids.forEach(id=>{const b=document.createElement("button");b.className="sw";b.textContent=(id===ROOT.current?"✓ ":"")+ROOT.profiles[id].name;b.onclick=()=>switchProf(id);sm.appendChild(b)});
}
$("charRename").onclick=()=>openProf("ren",ROOT.current);
const MENUS=[["pmenu","pbtn"],["vmenu","vbtn"],["switchMenu","charSwitch"],["cloudMenu","cloudMenuBtn"]];
function closeMenu(){MENUS.forEach(([m,b])=>{$(m).hidden=true;$(b).setAttribute("aria-expanded","false")})}
MENUS.forEach(([mi,bi])=>$(bi).onclick=()=>{const m=$(mi),open=m.hidden;closeMenu();if(!open||(bi==="charSwitch"&&$(bi).hidden))return;
  m.hidden=false;const r=$(bi).getBoundingClientRect();
  m.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-Math.min(m.scrollHeight+12,innerHeight-16)-8))+"px";m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+"px";m.style.maxHeight=Math.max(160,innerHeight-parseFloat(m.style.top)-8)+"px";$(bi).setAttribute("aria-expanded","true")});
document.addEventListener("pointerdown",e=>{if(MENUS.some(([m,b])=>$(m).contains(e.target)||$(b).contains(e.target)))return;closeMenu()});
$("vbtn").addEventListener("click",()=>{if(!$("vmenu").hidden)$("vmenu").querySelector("input:not(:disabled)")?.focus({preventScroll:true})});
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape")return;
  const filtersOpen=!$("vmenu").hidden;
  closeMenu();
  if(filtersOpen)$("vbtn").focus();
});
const mobileNav=matchMedia("(max-width: 700px)"), tabletNav=matchMedia("(max-width: 1100px)");
let navPref=null, drawerOpen=false, quickOpen=false, personalView="";
try{navPref=localStorage.getItem("rschecklist-sidebar")}catch(e){}

function navExpanded(){return mobileNav.matches?drawerOpen:navPref===null?!tabletNav.matches:navPref==="open"}
function syncNav(){hideSidebarTooltip();const open=navExpanded();document.body.classList.toggle("nav-expanded",open);document.body.classList.toggle("nav-mobile",mobileNav.matches);$("mnu").setAttribute("aria-expanded",String(open));$("sideBackdrop").hidden=!(mobileNav.matches&&open);$("tb").inert=mobileNav.matches&&!open;}
let tooltipControl=null,tooltipTitle="";
function hideSidebarTooltip(){
  if(tooltipControl&&tooltipTitle&&!tooltipControl.hasAttribute("title"))tooltipControl.title=tooltipTitle;
  tooltipControl=null;
  $("sidebarTooltip").hidden=true;
}
function showSidebarTooltip(control){
  if(mobileNav.matches||navExpanded()||tooltipControl===control)return;
  hideSidebarTooltip();
  const label=control.getAttribute("aria-label")||control.title;
  if(!label)return;
  tooltipControl=control;
  tooltipTitle=control.title;
  control.removeAttribute("title");
  const tooltip=$("sidebarTooltip"),rect=control.getBoundingClientRect();
  tooltip.textContent=label;
  tooltip.style.left=`${rect.right+8}px`;
  tooltip.hidden=false;
  tooltip.style.top=`${Math.max(4,Math.min(rect.top+(rect.height-tooltip.offsetHeight)/2,innerHeight-tooltip.offsetHeight-4))}px`;
}
for(const control of $("tb").querySelectorAll("button[title],a[title]")){
  if(control.closest(".cmenu"))continue;
  if(!control.hasAttribute("aria-label"))control.setAttribute("aria-label",control.title);
  control.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")showSidebarTooltip(control)});
  control.addEventListener("pointerleave",()=>{if(tooltipControl===control&&!control.matches(":focus-visible"))hideSidebarTooltip()});
  control.addEventListener("focus",()=>{if(control.matches(":focus-visible"))showSidebarTooltip(control)});
  control.addEventListener("blur",()=>{if(tooltipControl===control)hideSidebarTooltip()});
}
$("tb").addEventListener("scroll",hideSidebarTooltip);
$("tb").addEventListener("click",hideSidebarTooltip);
document.addEventListener("keydown",e=>{if(e.key==="Escape")hideSidebarTooltip()});
function closeDrawer(){if(mobileNav.matches){drawerOpen=false;syncNav()}}
$("mnu").onclick=()=>{closeMenu();if(mobileNav.matches)drawerOpen=!drawerOpen;else{navPref=navExpanded()?"closed":"open";try{localStorage.setItem("rschecklist-sidebar",navPref)}catch(e){}}syncNav()};
$("sideBackdrop").onclick=()=>{closeMenu();closeDrawer();$("mnu").focus()};
mobileNav.addEventListener("change",()=>{drawerOpen=false;closeMenu();syncNav()});tabletNav.addEventListener("change",syncNav);
addEventListener("resize",()=>{hideSidebarTooltip();closeMenu()});
$("tb").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&!["pbtn","charSwitch"].includes(b.id))closeDrawer()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&drawerOpen&&!document.querySelector("dialog[open]")){closeDrawer();$("mnu").focus()}});
document.querySelector("[data-view=all]").onclick=()=>{
  quickOpen=false;personalView="";Q="";
  render();
};
const PATCH_FEED="https://raw.githubusercontent.com/ozvault/ozvault.github.io/main/latest-patch-notes.json";
const PATCH_LINK_KEY="rschecklist.latest-patch-link";
const PATCH_LINK=/^https:\/\/rs\.runescape\.com\/news\/(\d+)-[a-z0-9-]+\/?$/i;
let patchCheckedAt=0;
function applyPatchLink(url){
  const article=typeof url==="string"&&url.match(PATCH_LINK);
  if(!article)return false;
  const link=$("patchNotesLink"),current=link.href.match(PATCH_LINK);
  if(current&&Number(article[1])<Number(current[1]))return false;
  link.href=url;
  return true;
}
async function refreshPatchLink(){
  const now=Date.now();
  if(now-patchCheckedAt<5*60*1000)return;
  patchCheckedAt=now;
  try{applyPatchLink(localStorage.getItem(PATCH_LINK_KEY))}catch(e){}
  try{
    const response=await fetch(PATCH_FEED,{signal:AbortSignal.timeout(8000)});
    if(!response.ok)return;
    const {url}=await response.json();
    if(applyPatchLink(url))localStorage.setItem(PATCH_LINK_KEY,url);
  }catch(e){}
}
function syncQuick(){
  $("quickLinksSameTab").checked=!!ROOT.quickLinksSameTab;
  $("quickLinks").hidden=!quickOpen;$("app").hidden=quickOpen||!!personalView;
  $("trackerToolbar").hidden=$("app").hidden;
  if($("app").hidden&&!$("vmenu").hidden)closeMenu();
  if(quickOpen)refreshPatchLink();
  const vacationOpen=personalView==="vacation";
  $("vacationPage").hidden=!vacationOpen;
  $("vacationNav").classList.toggle("on",vacationOpen);
  $("vacationNav").setAttribute("aria-pressed",String(vacationOpen));
  if(vacationOpen)syncVacationSettings();
  syncPersonal();
  drawLinks();
  $("quickNav").classList.toggle("on",quickOpen);$("quickNav").setAttribute("aria-pressed",String(quickOpen));
}
$("quickNav").onclick=()=>{if(document.body.classList.contains("edit"))$("edit").click();Q="";personalView="";quickOpen=true;render()};
$("sideHidden").onchange=e=>{Object.keys(CYCLES).forEach(k=>S.showHidden[k]=e.target.checked);save();render()};
$("sideDone").onchange=e=>{ROOT.hideDone=e.target.checked;save();render()};
function syncSidebar(){
  const keys=Object.keys(CYCLES),showHidden=keys.every(k=>S.showHidden[k]);
  const showingAnyHidden=keys.some(k=>S.showHidden[k]);
  $("sideHidden").checked=showHidden;
  $("sideHidden").indeterminate=showingAnyHidden&&!showHidden;
  $("sideDone").checked=!!ROOT.hideDone;
  $("sideHidden").disabled=!!Q;
  $("sideDone").disabled=!!Q;
  $("vbtn").classList.toggle("on",!!(showingAnyHidden||ROOT.hideDone||ROOT.doneLast));
  const trackerActive=!quickOpen&&!personalView;
  const trackerNav=document.querySelector("[data-view=all]");
  trackerNav.classList.toggle("on",trackerActive);
  trackerNav.setAttribute("aria-pressed",String(trackerActive));
}
syncNav();
function switchProf(id){closeMenu();if(id===ROOT.current)return;$("toast").classList.remove("show");UNDO=null;$("bulkMessage").textContent="";SEL.clear();ROOT.current=id;pick();checkResets();RS=[];save();fillProf();render()}
function openProf(mode,id){PM={mode,id};closeMenu();$("pTitle").textContent=mode==="ren"?"Rename character":"New character";$("pStart").hidden=mode==="ren";$("pHint").textContent=mode==="ren"?"Update the name of this character.":"Create a separate checklist for another RuneScape character.";$("pSave").textContent=mode==="ren"?"Save name":"Add character";$("fP").querySelector("[value=default]").checked=true;$("pN").value=mode==="ren"?ROOT.profiles[id].name:"";$("dlgP").showModal();$("pN").select()}
$("fP").onsubmit=e=>{const n=$("pN").value.trim();if(!n||!PM){e.preventDefault();return;}
  if(PM.mode==="ren"){ROOT.profiles[PM.id].name=n;save();fillProf()}
  else{const id="p"+uid();const data=fresh(),start=$("fP").querySelector("[name=start]:checked").value;for(const k in data.tasks){if(start==="empty")data.tasks[k]=[];if(start==="copy")data.tasks[k]=S.tasks[k].map(t=>({...JSON.parse(JSON.stringify(t)),id:uid(),subOpen:false,subs:subs(t).map(x=>({...x,id:uid()}))}));}ROOT.profiles[id]={name:n,data};SEL.clear();ROOT.current=id;pick();checkResets();RS=[];save();fillProf();render()}};
$("pC").onclick=()=>$("dlgP").close();
async function delProf(id){if(Object.keys(ROOT.profiles).length<2)return;const p=ROOT.profiles[id];
  if(!await askConfirm(`Delete “${p.name}” and all its data?`,"Delete character"))return;
  snap("Deleted “"+p.name+"”");delete ROOT.profiles[id];
  if(ROOT.current===id){ROOT.current=Object.keys(ROOT.profiles)[0];pick();SEL.clear()}
  save();fillProf();render();closeMenu()}

// ---- Bulk actions (Edit mode) ----
function selTasks(){const r=[];for(const k in S.tasks)S.tasks[k].forEach(t=>{if(SEL.has(t.id))r.push({k,t})});return r}
function updateBulk(){
  if($("bulk").hidden)return;
  const selected=selTasks(),hasSelection=selected.length>0;
  const count=selected.length+" selected";
  if($("bcnt").textContent!==count)$("bcnt").textContent=count;
  $("bulk").querySelectorAll(".selection-actions button, .selection-actions select").forEach(control=>{control.disabled=!hasSelection});
  for(const option of $("bmove").options){
    if(option.value)option.disabled=!selected.some(({k})=>k!==option.value);
  }
  $("bHide").textContent=hasSelection&&selected.every(({t})=>t.hidden)?"Unhide":"Hide";
  $("bulkUndo").hidden=!UNDO?.bulk;
}
function applyBulk(message,change){
  const snapshot=undoSnapshot();
  UNDO=null;
  $("toast").classList.remove("show");
  change();
  SEL.clear();
  save();render();
  UNDO={...snapshot,bulk:true};
  $("bulkMessage").textContent=message;
  updateBulk();
  $("bulkUndo").focus({preventScroll:true});
}
const entryCount=count=>count+(count===1?" entry":" entries");
$("bHide").onclick=()=>{
  const selected=selTasks();if(!selected.length)return;
  const hide=!selected.every(({t})=>t.hidden);
  const changed=selected.filter(({t})=>!!t.hidden!==hide);
  applyBulk((hide?"Hidden ":"Unhidden ")+entryCount(changed.length),()=>{
    changed.forEach(({t})=>{t.hidden=hide});
  });
};
$("bmove").onchange=e=>{const tk=e.target.value;e.target.value="";const L=selTasks().filter(x=>x.k!==tk);if(!tk||!L.length)return;
  applyBulk("Moved "+entryCount(L.length)+" to "+CYCLES[tk].title,()=>{
    L.forEach(x=>{S.tasks[x.k]=S.tasks[x.k].filter(a=>a.id!==x.t.id);clearTask(x.t,S.done[x.k]);S.tasks[tk].push(x.t)});
  });
};
$("bDel").onclick=()=>{
  const L=selTasks();if(!L.length)return;
  applyBulk("Deleted "+entryCount(L.length),()=>{
    L.forEach(x=>{S.tasks[x.k]=S.tasks[x.k].filter(a=>a.id!==x.t.id);clearTask(x.t,S.done[x.k])});
  });
};
$("bClr").onclick=()=>{SEL.clear();render()};
$("bell").onclick=async()=>{if(ROOT.notif){ROOT.notif=false}else{
  if(!("Notification" in window)){showNotice("This browser doesn’t support notifications.");return}
  let p=Notification.permission;if(p!=="granted")p=await Notification.requestPermission();
  if(p==="granted"){ROOT.notif=true;notify("Notifications on. While OzVault is open, you’ll get reminders for unfinished lists in the final two hours and a notification at reset.")}else showNotice("Notifications are blocked. Allow them in your browser’s site settings.")}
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
  getRoot:()=>{links();return JSON.parse(JSON.stringify(ROOT))},
  setRoot:value=>{
    if(!value||!value.profiles||!value.current||!value.profiles[value.current])throw new Error("Invalid checklist data from cloud");
    $("bulkMessage").textContent="";ROOT=value;pick();applyTheme();checkResets();RS=[];save();fillProf();render();
  }
};
function askConfirm(message,action,cancel="Cancel"){
  const dialog=$("dlgConfirm");
  $("confirmText").textContent=message;
  $("confirmAction").textContent=action;
  $("confirmCancel").textContent=cancel;
  dialog.returnValue="cancel";
  return new Promise(resolve=>{
    dialog.addEventListener("close",()=>resolve(dialog.returnValue==="yes"),{once:true});
    dialog.showModal();
  });
}
let noticeTimer;function showNotice(message){const el=$("notice");el.textContent=message;el.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,6500)}window.rsNotice=showNotice;
$("searchReset").onclick=()=>{
  if(ROOT.hideDone||Object.keys(CYCLES).some(k=>S.showHidden[k])){
    for(const k in CYCLES)S.showHidden[k]=false;
    ROOT.hideDone=false;
    save();
  }
  clearSearch();
  $("paletteOpen").focus();
};
function clearSearch(){Q="";render()}
document.addEventListener("keydown",e=>{if(quickOpen||personalView||e.ctrlKey||e.metaKey||e.altKey||e.target.closest("input,textarea,select,[contenteditable]")||document.querySelector("dialog[open]"))return;if(e.key==="/"){e.preventDefault();$("paletteOpen").click()}if(e.key.toLowerCase()==="e"&&!e.repeat){e.preventDefault();$("edit").click()}});
for(const b of document.querySelectorAll("[data-view]"))b.querySelector(".sideicon").innerHTML=ICO(UI_ICONS[b.dataset.view]);
const sidePaths={cloudAuthBtn:'<path d="M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-11-2 5 5 0 0 0 0 10z"/>',runePixels:'<path d="M13 5h6v6m0-6-9 9M19 13v6H5V5h6"/>'};for(const [id,path] of Object.entries(sidePaths))$(id).querySelector(".sideicon").innerHTML=ICO(path);
function vaultData(){if(typeof S.notes!=="string")S.notes="";return S;}
function openPersonal(view){if(document.body.classList.contains("edit"))$("edit").click();Q="";quickOpen=false;personalView=view;render();closeDrawer()}
$("vacationNav").onclick=()=>openPersonal("vacation");
$("vacationManage").onclick=()=>{
  openPersonal("vacation");
  $("vacationLabel").focus();
};
function safeURL(v){try{const u=new URL(v);return ["https:","http:"].includes(u.protocol)?u.href:""}catch(e){return ""}}
function cleanNotes(html){const t=document.createElement("template");t.innerHTML=html;const allowed=new Set(["DIV","P","BR","B","STRONG","I","EM","U","H2","H3","UL","OL","LI","A","SPAN","BLOCKQUOTE"]);function walk(parent){for(const el of [...parent.children]){if(["SCRIPT","STYLE","IFRAME","OBJECT","SVG","MATH"].includes(el.tagName)){el.remove();continue}walk(el);if(!allowed.has(el.tagName)){el.replaceWith(...el.childNodes);continue}const href=el.tagName==="A"?safeURL(el.getAttribute("href")):"",check=el.tagName==="SPAN"&&el.hasAttribute("data-note-check"),checked=el.getAttribute("data-note-check")==="1";for(const at of [...el.attributes])el.removeAttribute(at.name);if(href){el.href=href;el.target="_blank";el.rel="noopener noreferrer"}if(check){el.dataset.noteCheck=checked?"1":"0";el.contentEditable="false";el.setAttribute("role","checkbox");el.setAttribute("aria-checked",String(checked));el.tabIndex=0;el.textContent=checked?"☑":"☐"}}}walk(t.content);return t.innerHTML}
let noteOwner=null,noteRendered=null,activeNote=null,editorId=null;const editor=$("vaultNotes");
function noteText(html){const t=document.createElement("template");t.innerHTML=cleanNotes(html||"");return t.content.textContent||""}
function noteItems(){const data=vaultData();if(!Array.isArray(data.vaultNotes)){const html=cleanNotes(typeof data.notesHtml==="string"?data.notesHtml:esc(data.notes).replace(/\n/g,"<br>"));data.vaultNotes=html.trim()?[{id:"legacy-scratchpad",title:"Scratchpad",html,pin:false,updated:0}]:[]}return data.vaultNotes}
function selectedNote(){return noteItems().find(n=>n.id===activeNote)}
function clearNoteSearch(){const field=$("noteSearch");field.value="";drawNoteCards();field.focus()}
$("noteSearchClear").onclick=clearNoteSearch;
function drawNoteCards(){const host=$("noteCards"),search=$("noteSearch").value,term=search.trim(),q=term.toLowerCase();$("noteSearchClear").hidden=!search;host.replaceChildren();const items=[...noteItems()].sort((a,b)=>Number(!!b.pin)-Number(!!a.pin));for(const n of items){const text=noteText(n.html);if(!(String(n.title||"")+" "+text).toLowerCase().includes(q))continue;const b=document.createElement("button");b.type="button";b.className="note-card"+(n.pin?" pinned":"");b.innerHTML=`<span class="note-card-top"><span>▤</span><span>${n.pin?"Pinned":"↗"}</span></span><strong>${esc(n.title||"Untitled note")}</strong><span class="note-preview">${esc(text||"Empty note")}</span><small>${n.updated?esc(new Date(n.updated).toLocaleDateString()):"Personal note"}</small>`;b.onclick=()=>showNote(n.id);host.append(b)}if(!host.children.length){const empty=document.createElement("div");empty.className="notes-empty";empty.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/></svg><strong role="status">${term?`No notes match &#8220;${esc(term)}&#8221;`:"No notes yet"}</strong>${term?'<button type="button">Clear search</button>':"<span>Create your first note to get started.</span>"}`;host.append(empty);if(term)empty.querySelector("button").onclick=clearNoteSearch}
}
function syncPersonal(){const on=personalView==="notes";$("notesPage").hidden=!on;$("notesNav").classList.toggle("on",on);$("notesNav").setAttribute("aria-pressed",String(on));if(!on)return;const data=vaultData();if(noteOwner&&noteOwner!==data&&editorId&&!noteItems().some(n=>n.id===activeNote))activeNote=null;const n=selectedNote();$("notesBoard").hidden=!!n;$("noteEditor").hidden=!n;$("notesOwner").textContent=noteItems().length+" notes";if(!n){drawNoteCards();return}const html=cleanNotes(n.html||"");if(noteOwner!==data||editorId!==n.id||noteRendered!==html){editor.innerHTML=html;noteRendered=html;editorId=n.id;noteOwner=data;resetNoteModes()}if(document.activeElement!==$("noteTitle"))$("noteTitle").value=n.title||"";$("notePin").textContent=n.pin?"Unpin":"Pin";$("notePin").classList.toggle("on",!!n.pin)}
function showNote(id){activeNote=id;openPersonal("notes")}
function newNote(){const n={id:uid(),title:"",html:"",pin:false,updated:Date.now()};noteItems().push(n);save();showNote(n.id);$("noteTitle").focus()}
function saveNote(){const n=selectedNote();if(!n)return;n.html=cleanNotes(editor.innerHTML);n.updated=Date.now();noteRendered=n.html;noteOwner=S;save()}
$("notesNav").onclick=()=>{activeNote=null;$("noteSearch").value="";openPersonal("notes")};$("noteBack").onclick=()=>{activeNote=null;syncPersonal()};$("noteNew").onclick=newNote;$("noteSearch").oninput=drawNoteCards;$("noteTitle").oninput=()=>{const n=selectedNote();if(n){n.title=$("noteTitle").value;n.updated=Date.now();save()}};$("notePin").onclick=()=>{const n=selectedNote();if(n){n.pin=!n.pin;save();syncPersonal()}};$("noteCopy").onclick=()=>{const n=selectedNote();if(n){const copy={...n,id:uid(),title:(n.title||"Untitled note")+" (copy)",pin:false,updated:Date.now()};noteItems().push(copy);save();showNote(copy.id)}};$("noteDelete").onclick=async()=>{const n=selectedNote(),owner=S;if(n&&await askConfirm(`Delete ?${n.title||"Untitled note"}??`,"Delete note")&&S===owner&&noteItems().includes(n)){noteItems().splice(noteItems().indexOf(n),1);activeNote=null;save();syncPersonal()}};editor.oninput=saveNote;
editor.addEventListener("paste",e=>{e.preventDefault();document.execCommand("insertText",false,e.clipboardData.getData("text/plain"));saveNote()});editor.addEventListener("drop",e=>e.preventDefault());
function toggleCheck(el){el.dataset.noteCheck=el.dataset.noteCheck==="1"?"0":"1";el.textContent=el.dataset.noteCheck==="1"?"☑":"☐";el.setAttribute("aria-checked",String(el.dataset.noteCheck==="1"));saveNote()}
editor.addEventListener("click",e=>{const c=e.target.closest("[data-note-check]");if(c){e.preventDefault();toggleCheck(c)}const a=e.target.closest("a");if(a){e.preventDefault();const u=safeURL(a.href);if(u)window.open(u,"_blank","noopener,noreferrer")}});editor.addEventListener("keydown",e=>{if(e.target.matches("[data-note-check]")&&[" ","Enter"].includes(e.key)){e.preventDefault();toggleCheck(e.target)}});
const noteFormats=["bold","italic","underline"], noteModes=new Set();let checkMode=false,noteRange=null;
const checkMarkup='<span data-note-check="0" contenteditable="false" role="checkbox" aria-checked="false" tabindex="0">☐</span> &nbsp;';
function paintNoteModes(){for(const b of document.querySelectorAll("[data-format]")){const cmd=b.dataset.format;if(cmd==="check"||noteFormats.includes(cmd)){const on=cmd==="check"?checkMode:noteModes.has(cmd);b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))}}}
function resetNoteModes(){noteModes.clear();checkMode=false;noteRange=null;paintNoteModes()}
function rememberNoteRange(){const sel=getSelection();if(sel.rangeCount&&editor.contains(sel.anchorNode)&&editor.contains(sel.focusNode))noteRange=sel.getRangeAt(0).cloneRange()}
function focusNoteRange(){editor.focus();const sel=getSelection();if(noteRange&&editor.contains(noteRange.startContainer)&&editor.contains(noteRange.endContainer)){sel.removeAllRanges();sel.addRange(noteRange)}else if(!sel.rangeCount||!editor.contains(sel.anchorNode)){const r=document.createRange();r.selectNodeContents(editor);r.collapse(false);sel.removeAllRanges();sel.addRange(r)}}
function applyNoteModes(){document.execCommand("styleWithCSS",false,false);for(const cmd of noteFormats){if(document.queryCommandState(cmd)!==noteModes.has(cmd))document.execCommand(cmd,false,null)}}
function nextNoteTask(e){if(!checkMode||e.isComposing||e.defaultPrevented)return;e.preventDefault();document.execCommand("insertParagraph",false,null);document.execCommand("insertHTML",false,checkMarkup);applyNoteModes();rememberNoteRange();saveNote()}
editor.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.target.matches("[data-note-check]"))nextNoteTask(e)});
editor.addEventListener("beforeinput",e=>{if(e.inputType==="insertParagraph")nextNoteTask(e);else if(e.inputType==="insertText"&&e.cancelable&&getSelection()?.isCollapsed)applyNoteModes()});
editor.addEventListener("input",rememberNoteRange);document.addEventListener("selectionchange",rememberNoteRange);
for(const b of document.querySelectorAll("[data-format]")){b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const cmd=b.dataset.format;focusNoteRange();const sel=getSelection();if(noteFormats.includes(cmd)){document.execCommand("styleWithCSS",false,false);const on=!noteModes.has(cmd);if(document.queryCommandState(cmd)!==on)document.execCommand(cmd,false,null);if(on)noteModes.add(cmd);else noteModes.delete(cmd)}else if(cmd==="heading")document.execCommand("formatBlock",false,"h3");else if(cmd==="check"){checkMode=!checkMode;if(checkMode){document.execCommand("insertHTML",false,checkMarkup);applyNoteModes()}}else if(cmd==="link"){const u=safeURL(prompt("Website URL","https://")||"");if(!u)return;focusNoteRange();if(sel.isCollapsed)document.execCommand("insertHTML",false,`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>`);else document.execCommand("createLink",false,u)}else document.execCommand(cmd,false,null);paintNoteModes();rememberNoteRange();saveNote()}}
const defaultLinks=()=>[[1,"Grand Exchange Prices","https://prices.runescape.wiki/rs"],[2,"Ironman Guide","https://runescape.wiki/w/Ironman_Mode/Guide"],[4,"PvM Encyclopedia","https://pvme.io/"]].map(([id,name,url])=>({id:"default-"+id,name,url}));
function links(){if(!Array.isArray(ROOT.quickLinks))ROOT.quickLinks=defaultLinks();return ROOT.quickLinks}
function linkInitials(name){
  return Array.from(String(name).trim()).slice(0,2).join("").toUpperCase()||"?";
}
function loadLinkIcon(container,hostname){
  const image=document.createElement("img"),initials=container.querySelector("span");
  image.alt="";image.loading="lazy";image.referrerPolicy="no-referrer";
  image.onload=()=>{image.classList.add("loaded");initials.hidden=true;};
  image.onerror=()=>{initials.hidden=false;image.remove();};
  image.src="https://www.google.com/s2/favicons?domain="+encodeURIComponent(hostname)+"&sz=64";
  container.append(image);
}
function quickLinkTarget(){return ROOT.quickLinksSameTab?"_self":"_blank"}
function drawLinks(){const target=quickLinkTarget();$("patchNotesLink").target=target;const list=$("linkList"),items=links();list.replaceChildren();$("linkCount").textContent=items.length+" websites";const grid=document.createElement("div");grid.className="quick-grid";for(const x of items){const url=safeURL(x.url);if(!url)continue;const hostname=new URL(url).hostname;const wrap=document.createElement("div");wrap.className="link-wrap";const a=document.createElement("a");a.className="quick-card";a.href=url;a.target=target;a.rel="noopener noreferrer";a.innerHTML=`<span class="quick-icon"><span>${esc(linkInitials(x.name))}</span></span><span class="quick-copy"><strong>${esc(x.name)}</strong><small>${esc(hostname)}</small></span><span class="quick-out">↗</span>`;loadLinkIcon(a.querySelector(".quick-icon"),hostname);wrap.append(a);grid.append(wrap)}list.append(grid);if(!items.length)list.textContent="No links yet. Add your first website."}


const bm=$("linkDialog"), bmList=$("bmList");let bmRoot=null,bmEdit=undefined,bmDrag=null;
function bmSay(t){$("bmStatus").textContent=t}
function bmMove(x,j){if(ROOT!==bmRoot)return;const a=links(),i=a.indexOf(x);if(i<0||j<0||j>=a.length||i===j)return;a.splice(i,1);a.splice(j,0,x);save();drawLinks();drawManager();bmSay(x.name+" moved to position "+(j+1));bmList.querySelectorAll(".bm-grip")[j]?.focus({preventScroll:true})}
function bmStop(e,cancel=false){const d=bmDrag;if(!d||e.pointerId!==d.id)return;bmDrag=null;d.handle.releasePointerCapture?.(e.pointerId);bmList.querySelectorAll(".bm-target,.bm-dragging").forEach(r=>r.classList.remove("bm-target","bm-dragging"));if(!cancel&&d.to!==d.from)bmMove(d.x,d.to)}
function bmHandle(handle,x,i,row){handle.onkeydown=e=>{if(e.altKey&&["ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();bmMove(x,i+(e.key==="ArrowUp"?-1:1))}};handle.onpointerdown=e=>{if(e.button!==0||bmEdit!==undefined)return;e.preventDefault();handle.focus();handle.setPointerCapture(e.pointerId);bmDrag={id:e.pointerId,x,from:i,to:i,handle};row.classList.add("bm-dragging")};handle.onpointermove=e=>{if(!bmDrag||bmDrag.id!==e.pointerId)return;const bounds=bmList.getBoundingClientRect();if(e.clientY<bounds.top+32)bmList.scrollTop-=16;else if(e.clientY>bounds.bottom-32)bmList.scrollTop+=16;const rows=[...bmList.querySelectorAll(".bm-item")];let j=rows.findIndex(r=>e.clientY<r.getBoundingClientRect().bottom);if(j<0)j=rows.length-1;bmDrag.to=j;rows.forEach((r,k)=>r.classList.toggle("bm-target",k===j&&j!==i))};handle.onpointerup=e=>bmStop(e);handle.onpointercancel=e=>bmStop(e,true);handle.onlostpointercapture=e=>bmStop(e,true)}
function bmForm(x){const form=document.createElement("form");form.className="bm-form";form.innerHTML='<label>Name<input name="name" type="text" required maxlength="120"></label><label>Website URL<input name="url" type="url" required></label><div class="bm-buttons"><span></span><button type="button" data-cancel>Cancel</button><button type="submit">Save link</button><button type="button" data-delete data-destructive>Delete</button></div><div class="bm-error" role="alert"></div>';form.elements.name.value=x?.name||"";form.elements.url.value=x?.url||"";const del=form.querySelector("[data-delete]");del.hidden=!x;del.onclick=async()=>{if(await askConfirm(`Delete ?${x.name}? from Quick Links?`,"Delete link")&&ROOT===bmRoot&&links().includes(x)){ROOT.quickLinks=links().filter(y=>y!==x);bmEdit=undefined;save();drawLinks();drawManager();bmSay("Link deleted")}};form.querySelector("[data-cancel]").onclick=()=>{bmEdit=undefined;drawManager()};form.onsubmit=e=>{e.preventDefault();if(ROOT!==bmRoot)return;const name=form.elements.name.value.trim(),url=safeURL(form.elements.url.value);if(!name||!url){form.querySelector(".bm-error").textContent="Enter a name and an HTTP or HTTPS URL.";return}if(x){if(!links().includes(x))return;Object.assign(x,{name,url})}else links().push({id:uid(),name,url});bmEdit=undefined;save();drawLinks();drawManager();bmSay("Link saved")};return form}
function drawManager(){bmList.replaceChildren();links().forEach((x,i)=>{const row=document.createElement("div");row.className="bm-item";const head=document.createElement("div");head.className="bm-row";const grip=document.createElement("button");grip.type="button";grip.className="bm-grip";grip.textContent="⠿";grip.setAttribute("aria-label","Reorder "+x.name+". Alt plus Up or Down.");grip.disabled=bmEdit!==undefined;bmHandle(grip,x,i,row);const select=document.createElement("button");select.type="button";select.className="bm-select";select.setAttribute("aria-expanded",String(bmEdit===x));const u=safeURL(x.url);select.innerHTML=`<span class="quick-icon"><span>${esc(linkInitials(x.name))}</span></span><span class="quick-copy"><strong>${esc(x.name)}</strong><small>${esc(u?new URL(u).hostname:"")}</small></span><span aria-hidden="true">${bmEdit===x?"⌄":"›"}</span>`;if(u)loadLinkIcon(select.querySelector(".quick-icon"),new URL(u).hostname);select.onclick=()=>{bmEdit=bmEdit===x?undefined:x;drawManager();bmList.querySelector(".bm-form input")?.focus()};head.append(grip,select);row.append(head);if(bmEdit===x)row.append(bmForm(x));bmList.append(row)});if(bmEdit===null)bmList.append(bmForm(null));$("linkAdd").hidden=bmEdit===null}
$("linkManage").onclick=()=>{bmRoot=ROOT;bmEdit=undefined;bmSay("");drawManager();bm.showModal()};$("linkCancel").onclick=()=>bm.close();$("linkAdd").onclick=()=>{bmEdit=null;drawManager();bmList.querySelector(".bm-form input")?.focus()};bm.addEventListener("close",()=>{bmEdit=undefined;bmDrag=null;bmRoot=null});
const menuIcons={
  tracker:UI_ICONS.all,
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  add:'<path d="M12 5v14M5 12h14"/>',
  entry:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
  character:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  appearance:'<path d="M20 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12Z"/>',
  next:'<path d="m9 6 6 6-6 6"/>'
};
for(const [name,id] of Object.entries({notes:"notesNav",links:"quickNav",vacation:"vacationNav",settings:"theme",backup:"io"})){
  menuIcons[name]=$(id).querySelector("svg").innerHTML;
}
for(const [action,icon] of Object.entries({search:"search",notes:"notes",add:"add",wiki:"search",links:"links"})){
  $("actionMenu").querySelector(`[data-action="${action}"] .action-icon`).innerHTML=ICO(menuIcons[icon]);
}
const searchShortcut=/Mac|iPhone|iPad/.test(navigator.platform)?"⌘ K":"Ctrl K";
$("quickSearchShortcut").textContent=searchShortcut;
$("paletteOpen").querySelector("kbd").textContent=searchShortcut;
function actionClose(){ $("actionMenu").hidden=true;$("actionToggle").setAttribute("aria-expanded","false") }
const visualViewport=window.visualViewport;
function syncKeyboardViewport(){
  const keyboardOpen=Math.abs(visualViewport.scale-1)<0.01&&innerHeight-visualViewport.height>100;
  document.body.classList.toggle("keyboard-open",keyboardOpen);
  if(keyboardOpen){
    document.body.style.setProperty("--keyboard-viewport-height",`${visualViewport.height}px`);
    document.body.style.setProperty("--keyboard-viewport-top",`${visualViewport.offsetTop}px`);
    actionClose();
  }
}
visualViewport?.addEventListener("resize",syncKeyboardViewport);
visualViewport?.addEventListener("scroll",syncKeyboardViewport);
function syncQuickActions(){
  const show=ROOT.showQuickActions!==false;
  $("showQuickActions").checked=show;
  $("quickActions").hidden=!show;
  if(!show)actionClose();
}
$("actionToggle").onclick=()=>{const open=$("actionMenu").hidden;$("actionMenu").hidden=!open;$("actionToggle").setAttribute("aria-expanded",String(open))};document.addEventListener("click",e=>{if(!$("quickActions").contains(e.target))actionClose()});document.addEventListener("keydown",e=>{if(e.key==="Escape")actionClose()});$("actionMenu").onclick=e=>{const a=e.target.closest("[data-action]")?.dataset.action;if(!a)return;actionClose();if(a==="notes"){newNote()}else if(a==="links"){$("quickNav").click();closeDrawer()}else if(a==="add"){document.querySelector('[data-view="all"]').click();openNewEntry("daily")}else{$("paletteOpen").click();if(a==="wiki"){$("palQuery").value="wiki ";$("palQuery").dispatchEvent(new Event("input"))}}};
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
 const nav=()=>{document.querySelector('[data-view="all"]').click();closeDrawer()};
 const jump=(k,t,sub)=>{nav();Q=t.name;render();const row=[...document.querySelectorAll(`#app section[data-k="${k}"] li[data-task-id]`)].find(el=>el.dataset.taskId===String(t.id));if(row){row.scrollIntoView({block:"center"});const target=sub?[...row.querySelectorAll(".subitem")][subs(t).indexOf(sub)]:row.querySelector(".dc");if(target&&!target.disabled)target.focus({preventScroll:true});row.classList.add("pal-highlight");setTimeout(()=>row.classList.remove("pal-highlight"),1800)}};
 function commands(){const out=[];const add=(id,name,group,run,extra="",icon="next")=>out.push({id,name,group,run,extra,icon});
 add("nav:all","Tracker","Navigation",nav,"all checklist","tracker");
 add("notes","Notes","My Vault",()=>{activeNote=null;openPersonal("notes")},"notes personal","notes");
 add("newnote","New note","Actions",newNote,"create quick note","add");
 for(const n of noteItems())add("note:"+n.id,n.title||"Untitled note","Notes",()=>showNote(n.id),noteText(n.html),"notes");

 add("links","Quick Links","Navigation",()=>{$("quickNav").click();closeDrawer()},"bookmarks websites","links");
 for(const x of links()){const u=safeURL(x.url);if(u)add("link:"+x.id,x.name,"Quick Links",()=>{if(quickLinkTarget()==="_self")window.location.assign(u);else window.open(u,"_blank","noopener,noreferrer");},u,"links")}
 for(const k of Object.keys(CYCLES)){
 if(!vacationActive())add("new:"+k,"Add entry · "+CYCLES[k].title,"Actions",()=>{nav();openNewEntry(k)},"new task create","add");
 for(const t of S.tasks[k]){const group=CYCLES[k].title+(S.done[k][t.id]?" · Completed":"")+(t.hidden?" · Hidden":"");add("task:"+k+":"+t.id,t.name,group,()=>jump(k,t),t.note||"","entry");for(const sub of subs(t))add("sub:"+k+":"+t.id+":"+sub.id,sub.name,group+" · "+t.name,()=>jump(k,t,sub),sub.note||"","entry");}}
 for(const [id,p] of Object.entries(ROOT.profiles))add("char:"+id,p.name,"Switch character"+(id===ROOT.current?" · Current":""),()=>{nav();switchProf(id)},"profile account","character");
 add("newchar","Add character","Actions",()=>openProf("new"),"profile","add");
 if(!vacationActive())add("manage","Manage entries","Actions",()=>{nav();if(!document.body.classList.contains("edit"))$("edit").click()},"edit tasks","entry");
 add("vacation","Vacation mode","Navigation",()=>$("vacationNav").click(),"pause protect streak","vacation");
 add("theme","Site settings","Settings",()=>$("theme").click(),"theme accent colour appearance celebrations quick actions reset countdowns streak summary task notes inline","settings");
 for(const theme of ["dark","light","auto"])add("theme:"+theme,theme==="auto"?"Use system theme":"Use "+theme+" mode","Appearance",()=>{ROOT.theme=theme;save();applyTheme()},"theme","appearance");
 add("backup","Backup & Restore","Settings",()=>$("io").click(),"export import settings","backup");
 return out;}
 function score(c,q){const name=c.name.toLowerCase(),hay=(name+" "+c.group+" "+c.extra).toLowerCase();if(!q)return 0;if(name===q)return 100;if(name.startsWith(q))return 80;if(name.includes(q))return 65;if(q.split(/\s+/).every(w=>hay.includes(w)))return 45;if(q.length<3)return -1;let i=0;for(const ch of name)if(ch===q[i])i++;return i===q.length?10:-1;}
 function draw(){const raw=input.value.trim(),q=raw.toLowerCase();const all=commands();items=q?all.map(c=>({c,s:score(c,q)})).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s).map(x=>x.c):[...recent.map(id=>all.find(c=>c.id===id)).filter(Boolean),...all.filter(c=>!recent.includes(c.id))];if(/^wiki\s+\S/i.test(raw)){const term=raw.replace(/^wiki\s+/i,"");items.unshift({id:"wiki-search",name:"Search Wiki: "+term,group:"RuneScape Wiki",icon:"search",run:()=>window.open("https://runescape.wiki/w/Special:Search?search="+encodeURIComponent(term),"_blank","noopener,noreferrer")})}drawResults(items.slice(0,60));}
 const resultCategories={task:"Entries",sub:"Entries",nav:"Pages",notes:"Pages",links:"Pages",vacation:"Pages",note:"Notes",link:"Quick Links",char:"Characters",theme:"Settings",backup:"Settings","wiki-search":"RuneScape Wiki"};
 function drawResults(matches){
   const groups=new Map();
   for(const command of matches){
     const label=resultCategories[command.id.split(":")[0]]||"Actions";
     if(!groups.has(label))groups.set(label,[]);
     groups.get(label).push(command);
   }
   items=[];
   active=0;
   results.replaceChildren();
   for(const [label,commands] of groups){
     let group=results;
     if(groups.size>1){
       group=document.createElement("div");
       const heading=document.createElement("div");
       heading.id="pal-group-"+items.length;
       heading.className="pal-group-title";
       heading.textContent=label;
       group.className="pal-group";
       group.setAttribute("role","group");
       group.setAttribute("aria-labelledby",heading.id);
       group.append(heading);
       results.append(group);
     }
     for(const command of commands){
       const index=items.push(command)-1;
       const option=document.createElement("div");
       option.id="pal-option-"+index;
       option.className="pal-option";
       option.setAttribute("role","option");
       const icon=document.createElement("span"),copy=document.createElement("span"),name=document.createElement("strong"),detail=document.createElement("small");
       icon.className="pal-icon";
       icon.setAttribute("aria-hidden","true");
       icon.innerHTML=ICO(menuIcons[command.icon]||menuIcons.next);
       name.textContent=command.name;
       detail.textContent=command.group;
       copy.append(name,detail);
       option.append(icon,copy);
       option.onpointerdown=e=>{if(e.pointerType==="mouse")e.preventDefault()};
       option.onclick=()=>run(index);
       group.append(option);
     }
   }
   if(!items.length){
     const empty=document.createElement("p");
     empty.textContent="No matching commands";
     results.append(empty);
   }
   $("palCount").textContent=items.length+(items.length===1?" result":" results");
   select(0);
 }
 function select(i){
   if(!items.length){input.removeAttribute("aria-activedescendant");return}
   active=(i+items.length)%items.length;
   const options=results.querySelectorAll(".pal-option");
   options.forEach((option,index)=>option.setAttribute("aria-selected",String(index===active)));
   input.setAttribute("aria-activedescendant",options[active].id);
   options[active].scrollIntoView({block:"nearest"});
 }
 function run(i){const c=items[i];if(!c)return;recent=[c.id,...recent.filter(id=>id!==c.id)].slice(0,8);try{localStorage.setItem("ozvault-palette-recent",JSON.stringify(recent))}catch(e){}dlg.close();c.run()}
 function open(){if(dlg.open){dlg.close();return}if(document.querySelector("dialog[open]"))return;previous=document.activeElement;closeMenu();closeDrawer();input.value="";dlg.showModal();draw();input.focus()}
 $("paletteOpen").onclick=open;$("palClose").onclick=()=>dlg.close();input.oninput=draw;
 dlg.addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();select(active+(e.key==="ArrowDown"?1:-1))}else if(e.key==="Enter"&&e.target===input){e.preventDefault();run(active)}});
 document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==="k"){if(!dlg.open&&document.querySelector("dialog[open]"))return;e.preventDefault();open()}});
 dlg.addEventListener("cancel",()=>{if(previous?.isConnected)requestAnimationFrame(()=>previous.focus())});
})();
