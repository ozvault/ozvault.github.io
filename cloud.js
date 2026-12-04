import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, TABLE } from "./config.js";
const btn = document.getElementById("cloudAuthBtn");
const statusEl = document.getElementById("cloudStatus");
const configured = SUPABASE_URL.includes("YOUR_PROJECT_REF") === false &&
  SUPABASE_PUBLISHABLE_KEY !== "YOUR_SUPABASE_PUBLISHABLE_KEY";
let supabase = null, activeUser = null, saveTimer = null, loadedUser = null, syncing = false, syncReady = false;

let remoteVersion = null, refreshing = false, revision = 0;
let lastSync = null, retryTimer = null, pending = false, uploading = false;
const ownerKey="rschecklist-v2.cloud-owner", dirtyKey="rschecklist-v2.cloud-dirty";
const readKey=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const writeKey=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
function retry(){clearTimeout(retryTimer);if(activeUser&&navigator.onLine)retryTimer=setTimeout(()=>{retryTimer=null;if(!activeUser)return;if(syncReady)flush();else handleSession({user:activeUser})},15000)}
async function flush(){if(!activeUser||!syncReady||uploading||!pending)return;if(!navigator.onLine){status("Offline · changes saved locally");return}const id=activeUser.id;uploading=true;pending=false;try{await uploadCurrent(id);if(activeUser?.id===id&&!pending)writeKey(dirtyKey,"")}catch(e){if(activeUser?.id===id){pending=true;status("Sync failed · changes saved locally");retry()}console.error(e)}finally{uploading=false;if(pending&&activeUser?.id===id&&navigator.onLine&&!retryTimer)saveTimer=setTimeout(flush,650)}}
const card = document.getElementById("accountCard"), menuBtn = document.getElementById("cloudMenuBtn"), signOut = document.getElementById("cloudSignOut");
function status(message) {
  const ok=/synced|loaded|backed up/i.test(message), error=/failed|error|offline|could not/i.test(message);
  if(ok) lastSync=new Date();
  statusEl.textContent=ok?"All changes synced":message.replace(/^☁ /, "");
  statusEl.dataset.state=/offline/i.test(message)?"offline":error?"error":ok?"ok":"pending";
  statusEl.title=message+(lastSync?" · Last successful sync: "+lastSync.toLocaleString():"");
  card.dataset.state=statusEl.dataset.state;
}
function localSnapshot() { return window.RSChecklist.getRoot(); }
function showAccount(user) {
  activeUser = user || null;
  const name=user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email || "Discord user";
  const greeting=document.getElementById("dashGreeting");
  const displayName=user?.user_metadata?.full_name || user?.user_metadata?.name || user?.user_metadata?.preferred_username;
  if(greeting) greeting.textContent=displayName?`Welcome back, ${displayName}!`:"Welcome back!";
  card.classList.toggle("connected",!!user); menuBtn.hidden=!user; if(!user){lastSync=null;document.getElementById("cloudMenu").hidden=true;menuBtn.setAttribute("aria-expanded","false");}
  if (!user) syncReady = false;
  const label = user ? "Discord connected" : "Connect Discord";
  document.getElementById("cloudAuthLabel").textContent = label;
  btn.setAttribute("aria-label", label);
  btn.title = user ? `Signed in as ${user.user_metadata?.full_name || user.email || "Discord user"}` : "Sign in with Discord and sync this checklist";
}

async function uploadCurrent(userId) {
  const payload = localSnapshot();
  const version = new Date().toISOString();
  const { error } = await supabase.from(TABLE).upsert({
    user_id: userId, data: payload, updated_at: version
  }, { onConflict: "user_id" });
  if (error) throw error;
  if(activeUser?.id===userId){remoteVersion=version;status("☁ Synced just now");}
}

async function loadOrMigrate(user) {
  if (loadedUser === user.id) return;
  loadedUser = user.id;
  status("☁ Checking cloud data…");
  const { data, error } = await supabase.from(TABLE)
    .select("data, updated_at").eq("user_id", user.id).maybeSingle();
  if (error) { loadedUser = null; status("Cloud error — local data safe"); console.error(error); retry(); window.rsNotice("Could not load your cloud checklist: " + error.message); return; }
  if(activeUser?.id!==user.id)return;
  const sameOwner=readKey(ownerKey)===user.id;
  if(data?.data && sameOwner && readKey(dirtyKey)===user.id){
    const localTime=Number(readKey("rschecklist-v2.modified"))||0;
    if(localTime>=Date.parse(data.updated_at||0)){syncReady=true;pending=true;await flush();return;}
    // Both copies may contain edits. Keep a recoverable local snapshot and require a choice.
    const keep=await window.rsConfirm("Both your local and cloud checklists may have changed. Keep this device’s checklist and replace the cloud copy? Cancel loads the cloud copy. A local backup is retained.");
    if(activeUser?.id!==user.id)return;
    try{localStorage.setItem("rschecklist-v2.pre-cloud-backup",JSON.stringify(localSnapshot()))}catch(_){}
    if(keep){syncReady=true;pending=true;await flush();return;}
  }
  if (data?.data) {
    // Preserve the browser's copy 
    try { localStorage.setItem("rschecklist-v2.pre-cloud-backup", JSON.stringify(localSnapshot())); } catch (_) {}
    syncing = true;
    try { window.RSChecklist.setRoot(data.data); }
    finally { syncing = false; }
    remoteVersion=data.updated_at;
    syncReady = true;
    writeKey(ownerKey,user.id);writeKey(dirtyKey,"");pending=false;
    status("☁ Cloud checklist loaded");
  } else {
    // First sign-in: move the existing local checklist into this Discord account.
    if(readKey(ownerKey)&&!sameOwner&&!(await window.rsConfirm("Copy this device’s checklist into the new Discord account? Cancel leaves cloud sync disconnected."))){loadedUser=null;status("Sync paused · local data safe");return;}
    if(activeUser?.id!==user.id)return;
    await uploadCurrent(user.id);
    writeKey(ownerKey,user.id);writeKey(dirtyKey,"");pending=false;syncReady = true;
    status("☁ Local checklist backed up to cloud");
  }
}

// Refresh the account snapshot when returning to this device, without replacing unsaved edits.
function canRefresh(){return activeUser&&syncReady&&!pending&&!uploading&&!syncing&&navigator.onLine&&!document.hidden&&!document.querySelector("dialog[open]")&&!document.body.classList.contains("edit")&&!document.activeElement?.closest("input,textarea,[contenteditable]")&&readKey(dirtyKey)!==activeUser.id;}
async function refreshCloud(){
  if(refreshing||!canRefresh())return;
  const id=activeUser.id, start=revision;refreshing=true;
  try{
    const {data,error}=await supabase.from(TABLE).select("data, updated_at").eq("user_id",id).maybeSingle();
    if(error)throw error;
    if(!data?.data||activeUser?.id!==id||revision!==start||!canRefresh()||data.updated_at===remoteVersion)return;
    // Older server snapshots must not replace a just-uploaded local snapshot.
    if(remoteVersion&&Date.parse(data.updated_at)<Date.parse(remoteVersion))return;
    try{localStorage.setItem("rschecklist-v2.pre-cloud-backup",JSON.stringify(localSnapshot()))}catch(_){}
    syncing=true;
    try{window.RSChecklist.setRoot(data.data);remoteVersion=data.updated_at;}finally{syncing=false;}
    status("Cloud changes loaded");
  }catch(e){console.error(e);if(activeUser?.id===id)status("Sync refresh failed · local data safe");}
  finally{refreshing=false;}
}

async function handleSession(session) {
  const user = session?.user || null;
  if(activeUser?.id!==user?.id){clearTimeout(saveTimer);clearTimeout(retryTimer);retryTimer=null;syncReady=false;pending=false;remoteVersion=null;revision++;}
  showAccount(user);
  if (!user) { loadedUser = null; status("Local only · not signed in"); return; }
  if (loadedUser === user.id) return;
  try { await loadOrMigrate(user); }
  catch (e) { loadedUser = null; status("Sync failed — local data safe"); console.error(e); retry(); window.rsNotice("Cloud sync failed: " + e.message); }
}

if (!configured) {
  btn.addEventListener("click", () => window.rsNotice("Database not synced."));
  status("Set up cloud to enable sync");
} else {
  supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  async function authAction() {
    btn.disabled = true;
    try {
      if (activeUser) {
        clearTimeout(saveTimer);if(pending&&!uploading)await flush();
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "discord",
          options: { redirectTo: window.location.origin + window.location.pathname }
        });
        if (error) throw error;
      }
    } catch (e) { status("Sign-in error"); window.rsNotice("Discord sign-in failed: " + e.message); }
    finally { btn.disabled = false; signOut.disabled=false; }
  }
  btn.addEventListener("click",()=>{if(activeUser){menuBtn.click();return;}authAction();});
  signOut.addEventListener("click",()=>{document.getElementById("cloudMenu").hidden=true;menuBtn.setAttribute("aria-expanded","false");signOut.disabled=true;authAction();});
  supabase.auth.onAuthStateChange((_event, session) => {
    queueMicrotask(() => handleSession(session));
  });
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) { status("Could not check sign-in"); console.error(error); }
    else handleSession(data.session);
  });
  window.addEventListener("rschecklist:save", () => {
    if(syncing)return;
    revision++;
    const owner=activeUser?.id||readKey(ownerKey);if(owner)writeKey(dirtyKey,owner);
    if (!activeUser || !syncReady) return;
    pending=true;clearTimeout(saveTimer);clearTimeout(retryTimer);retryTimer=null;
    status(navigator.onLine?"Saving changes…":"Offline · changes saved locally");
    saveTimer=setTimeout(flush,650);
  });
  window.addEventListener("focus",refreshCloud);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshCloud()});
  setInterval(refreshCloud,30000);
  window.addEventListener("offline",()=>{if(activeUser)status("Offline · changes saved locally")});
  window.addEventListener("online",()=>{if(!activeUser)return;clearTimeout(retryTimer);retryTimer=null;if(syncReady){if(pending)flush();else refreshCloud()}else handleSession({user:activeUser})});
}
