import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://yttjghsdllyvyrisosya.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_uyAhpzUF2RKGviTisA8hUA_r8jfjMrp";
const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
});

const style = document.createElement("style");
style.textContent = `
body.gardenFullscreen #gardenGuestbook,
body:has(#device.fs) #gardenGuestbook { display:none!important; }
#gardenGuestbook[hidden] { display:none!important; }
#gardenGuestbook { position:fixed; left:14px; bottom:14px; z-index:99998; color:#e8f5eb;
  font:13px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace; }
#gardenGuestbook * { box-sizing:border-box; }
#gardenGuestbook[hidden], #gardenGuestbook .gbPanel[hidden] { display:none!important; }
#gardenGuestbook .gbTab { border:1px solid #5b956a; border-radius:9px; padding:9px 12px;
  color:#effff2; background:rgba(7,20,12,.96); box-shadow:0 3px 14px #0008;
  font:700 12px ui-monospace,monospace; letter-spacing:.4px; cursor:pointer; }
#gardenGuestbook .gbPanel { position:absolute; left:0; bottom:44px; width:min(340px,calc(100vw - 28px));
  max-height:min(58vh,500px); display:flex; flex-direction:column; gap:10px; overflow:hidden;
  padding:12px; border:1px solid #477451; border-radius:12px; background:rgba(7,20,12,.98);
  box-shadow:0 8px 30px #000b; }
#gardenGuestbook .gbHead { display:flex; align-items:center; justify-content:space-between; gap:8px; }
#gardenGuestbook .gbTitle { color:#b9f0c8; font-weight:800; letter-spacing:.5px; }
#gardenGuestbook .gbActions { display:flex; gap:6px; }
#gardenGuestbook button { cursor:pointer; }
#gardenGuestbook .gbSmall { border:1px solid #45684d; border-radius:6px; padding:5px 8px;
  background:#173d25; color:#eaffef; font:11px ui-monospace,monospace; }
#gardenGuestbook .gbIntro,#gardenGuestbook .gbStatus { color:#b6cdbb; font-size:10px; }
#gardenGuestbook .gbStatus { min-height:15px; }
#gardenGuestbook .gbForm { display:grid; gap:7px; }
#gardenGuestbook input,#gardenGuestbook textarea { width:100%; min-width:0; border:1px solid #45684d;
  border-radius:6px; padding:8px; background:#101f15; color:#effff2; font:12px ui-monospace,monospace; }
#gardenGuestbook textarea { min-height:68px; max-height:120px; resize:vertical; }
#gardenGuestbook .gbSubmit { justify-self:start; border:1px solid #5b956a; border-radius:7px;
  padding:8px 12px; background:#205a34; color:#eaffef; font:700 11px ui-monospace,monospace; }
#gardenGuestbook button:disabled { opacity:.55; cursor:wait; }
#gardenGuestbook .gbEntries { display:flex; flex-direction:column; gap:7px; overflow-y:auto; min-height:50px; }
#gardenGuestbook .gbEntry { border:1px solid #294a33; border-radius:7px; padding:8px; background:#09160e; }
#gardenGuestbook .gbEntryHead { display:flex; justify-content:space-between; gap:8px; margin-bottom:4px; }
#gardenGuestbook .gbEntryName { color:#9de8b0; font-weight:700; overflow-wrap:anywhere; }
#gardenGuestbook .gbDate { color:#89a991; font-size:10px; white-space:nowrap; }
#gardenGuestbook .gbMessage { color:#e8f5eb; overflow-wrap:anywhere; white-space:pre-wrap; font-size:12px; }
#gardenGuestbook .gbCount { color:#89a991; font-size:10px; }
#gardenGuestbook .gbHoney { position:absolute!important; left:-10000px!important; width:1px!important; height:1px!important; opacity:0!important; }
@media(max-width:520px) {
 #gardenGuestbook { left:8px; bottom:8px; }
 #gardenGuestbook .gbPanel { width:min(340px,calc(100vw - 16px)); max-height:65vh; }
}
`;
document.head.append(style);

const root = document.createElement("aside");
root.id = "gardenGuestbook";
root.innerHTML = `
 <button class="gbTab" id="gbOpen" type="button" aria-expanded="false">GROWERS’ GUESTBOOK</button>
 <section class="gbPanel" id="gbPanel" hidden aria-label="Growers' Guestbook">
  <div class="gbHead">
   <div class="gbTitle">GROWERS’ GUESTBOOK</div>
   <div class="gbActions">
    <button class="gbSmall" id="gbRefresh" type="button">REFRESH</button>
    <button class="gbSmall" id="gbClose" type="button" aria-label="Close guestbook">CLOSE</button>
   </div>
  </div>
  <div class="gbIntro">You made it to the garden. Leave a note for the next grower.</div>
  <form class="gbForm" id="gbForm">
   <input id="gbName" maxlength="24" minlength="2" autocomplete="nickname" placeholder="Your name" required>
   <textarea id="gbMessage" maxlength="280" minlength="2" placeholder="Leave a message (280 characters max)" required></textarea>
   <input class="gbHoney" id="gbWebsite" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
   <button class="gbSubmit" id="gbSubmit" type="submit">SIGN THE GUESTBOOK</button>
  </form>
  <div class="gbStatus" id="gbStatus" role="status" aria-live="polite">Loading messages…</div>
  <div class="gbCount" id="gbCount">LATEST 30 ENTRIES</div>
  <div class="gbEntries" id="gbEntries"></div>
 </section>`;
document.body.append(root);
const $ = id => root.querySelector("#" + id);

// Keep this page-level control out of the way whenever the game itself is
// fullscreen, including iOS pseudo-fullscreen and native Fullscreen API.
const gameDevice = document.getElementById("device");
function syncGuestbookFullscreen() {
  const active = !!(document.fullscreenElement === gameDevice ||
    gameDevice?.classList.contains("fs") ||
    document.body.classList.contains("gardenFullscreen"));
  root.hidden = active;
  if (active) {
    $("gbPanel")?.setAttribute("hidden", "");
    $("gbOpen")?.setAttribute("aria-expanded", "false");
  }
}
document.addEventListener("fullscreenchange", syncGuestbookFullscreen);
window.addEventListener("pageshow", syncGuestbookFullscreen);
if (gameDevice) {
  new MutationObserver(syncGuestbookFullscreen).observe(gameDevice, {
    attributes: true, attributeFilter: ["class"]
  });
}
syncGuestbookFullscreen();

const setStatus = (message, error = false) => {
  $("gbStatus").textContent = message;
  $("gbStatus").style.color = error ? "#ffb0a8" : "#b6cdbb";
};
const safeDate = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString([], {month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit"});
};
function renderEntries(rows) {
  const list = $("gbEntries");
  list.replaceChildren();
  if (!rows.length) {
    const empty = document.createElement("div");
    empty.className = "gbEntry";
    empty.textContent = "No signatures yet. Be the first grower to leave a note!";
    list.append(empty);
    $("gbCount").textContent = "0 ENTRIES";
    return;
  }
  for (const row of rows) {
    const card = document.createElement("article");
    card.className = "gbEntry";
    const head = document.createElement("div");
    head.className = "gbEntryHead";
    const name = document.createElement("span");
    name.className = "gbEntryName";
    name.textContent = row.display_name;
    const date = document.createElement("time");
    date.className = "gbDate";
    date.dateTime = row.created_at;
    date.textContent = safeDate(row.created_at);
    head.append(name, date);
    const message = document.createElement("div");
    message.className = "gbMessage";
    message.textContent = row.message;
    card.append(head, message);
    list.append(card);
  }
  $("gbCount").textContent = rows.length + " LATEST ENTRIES";
}
async function loadEntries() {
  $("gbRefresh").disabled = true;
  try {
    const { data, error } = await client.from("garden_guestbook_entries")
      .select("id,display_name,message,created_at")
      .eq("is_visible", true)
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw error;
    renderEntries(data || []);
    setStatus("Messages from growers around the garden.");
  } catch (error) {
    setStatus("Guestbook setup is not finished yet. " + (error?.message || "Please try again later."), true);
  } finally {
    $("gbRefresh").disabled = false;
  }
}
async function ensureGuestIdentity() {
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  if (data?.session?.user?.id) return data.session.user.id;
  const { data: auth, error: authError } = await client.auth.signInAnonymously();
  if (authError) throw authError;
  if (!auth?.user?.id) throw new Error("Could not create a guest identity.");
  return auth.user.id;
}
$("gbOpen").addEventListener("click", () => {
  $("gbPanel").hidden = false;
  $("gbOpen").setAttribute("aria-expanded", "true");
  loadEntries();
});
$("gbClose").addEventListener("click", () => {
  $("gbPanel").hidden = true;
  $("gbOpen").setAttribute("aria-expanded", "false");
});
$("gbRefresh").addEventListener("click", loadEntries);
$("gbForm").addEventListener("submit", async event => {
  event.preventDefault();
  const displayName = $("gbName").value.trim();
  const message = $("gbMessage").value.trim();
  const website = $("gbWebsite").value.trim();
  if (website) return;
  if (displayName.length < 2 || message.length < 2) {
    setStatus("Please enter a name and a message.", true);
    return;
  }
  $("gbSubmit").disabled = true;
  setStatus("Signing the guestbook…");
  try {
    await ensureGuestIdentity();
    const { error } = await client.rpc("garden_guestbook_sign", {
      p_display_name: displayName,
      p_message: message,
      p_website: website
    });
    if (error) throw error;
    $("gbMessage").value = "";
    setStatus("You're in the book. Thanks for stopping by!");
    await loadEntries();
  } catch (error) {
    setStatus(error?.message || "Could not save your message. Please try again.", true);
  } finally {
    $("gbSubmit").disabled = false;
  }
});
loadEntries();
