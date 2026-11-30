const FALLBACK={tenantId:"example-business",businessName:"Example Business (template)",layers:[
{id:"owner",kind:"owner",name:"Business Owner",human:"{{OWNER}}",approvalRequiredFor:["send","purchase","delete","publish"]},
{id:"coordinator",kind:"coordinator",name:"Coordinator",coordinatorId:"owner",tools:["tasks","approvals","reporting"],approver:"{{OWNER}}"},
{id:"intake",kind:"role-agent",name:"Intake Agent",coordinatorId:"coordinator",tools:["crm.read","calendar.read"],approver:"{{MANAGER}}",approvalRequiredFor:["send","delete"]},
{id:"followup",kind:"role-agent",name:"Follow-up Agent",coordinatorId:"coordinator",tools:["crm.read","messaging.draft"],approver:"{{MANAGER}}",approvalRequiredFor:["send"]},
{id:"contractor-example",kind:"contractor-lane",name:"Contractor Lane",coordinatorId:"coordinator",tools:["tasks.assigned"],approver:"{{MANAGER}}",expires:"2027-01-31"}],
flowRules:[{topic:"private-chats",visibility:"employee-only",shownToEmployees:true},{topic:"approvals",visibility:"owner-visible",shownToEmployees:true},{topic:"usage-totals",visibility:"owner-aggregate",shownToEmployees:true}],onboarding:{phase:"consult"}};
// Per-business storage: every business owns its hierarchy. The legacy
// single-hierarchy key migrates in as the first business, untouched.
function loadBizStore(){
 try{const raw=JSON.parse(localStorage.getItem("unitedcore-businesses")||"null");if(raw&&raw.byId&&raw.byId[raw.activeId])return raw;}catch{}
 const legacy=JSON.parse(localStorage.getItem("unitedcore-hierarchy")||"null")||structuredClone(FALLBACK);
 const id=legacy.tenantId||"example-business";
 return {activeId:id,byId:{[id]:legacy}};
}
let BIZ=loadBizStore();
let H=BIZ.byId[BIZ.activeId];
const $=id=>document.getElementById(id);
async function api(path){const b=$("apiBase").value.replace(/\/$/,"");const h={};const t=$("apiToken").value;if(t)h.Authorization="Bearer "+t;
 const r=await fetch(b+path,{headers:h});if(!r.ok)throw new Error(r.status);return r.json();}
function save(){BIZ.byId[BIZ.activeId]=H;localStorage.setItem("unitedcore-businesses",JSON.stringify(BIZ));localStorage.setItem("unitedcore-hierarchy",JSON.stringify(H));renderBizSwitch();render();}
function renderBizSwitch(){
 const sel=$("bizSwitch");if(!sel)return;
 sel.innerHTML=Object.values(BIZ.byId).map(b=>`<option value="${b.tenantId}" ${b.tenantId===BIZ.activeId?"selected":""}>${b.businessName}</option>`).join("");
}
function depth(l){let d=0,c=l;while(c&&c.coordinatorId){d++;c=H.layers.find(x=>x.id===c.coordinatorId);}return d;}
function render(){
 $("bizName").textContent=H.businessName+" — Owner Dashboard";
 $("tree").innerHTML=H.layers.map((l,i)=>`<div class="layer" style="--d:${depth(l)}"><b>${l.name}</b> <small>${l.kind}${l.expires?" · expires "+l.expires:""}</small><br>
 <small>tools: ${(l.tools||[]).join(", ")||"—"} · memory: ${l.memoryScope||"—"} · approvals: ${(l.approvalRequiredFor||[]).join(", ")||"—"}</small><br>
 <label>Approver <input data-i="${i}" data-k="approver" value="${l.approver||l.human||""}"></label>
 <label>Tools <input data-i="${i}" data-k="tools" value="${(l.tools||[]).join(", ")}"></label>
 ${l.kind!=="owner"?`<button data-del="${i}">Remove</button>`:""}</div>`).join("");
 document.querySelectorAll("[data-i]").forEach(e=>e.onchange=()=>{const l=H.layers[+e.dataset.i];l[e.dataset.k]=e.dataset.k==="tools"?e.value.split(",").map(s=>s.trim()).filter(Boolean):e.value;save();});
 document.querySelectorAll("[data-del]").forEach(e=>e.onclick=()=>{H.layers.splice(+e.dataset.del,1);save();});
 $("cards").innerHTML=[["Layers",H.layers.length],["Role agents",H.layers.filter(l=>l.kind==="role-agent").length],["Contractor lanes",H.layers.filter(l=>l.kind==="contractor-lane").length],["Onboarding phase",H.onboarding?.phase||"consult"]].map(([k,v])=>`<div class="card"><small>${k}</small><h3>${v}</h3></div>`).join("");
 const steps=[["Day 0 Consult","Map org chart → hierarchy layers, named approvers, acceptance test"],["Days 1–7 Setup","Provision IronBeat tenant per layer: scoped MCP tools, memory scope, prompt overlays"],["Days 8–12 Shadow Week","Every external action approved; tune gates per role daily"],["Days 13–14 Live","Narrow gates to irreversible actions; owner acceptance sign-off"]];
 const done=JSON.parse(localStorage.getItem("unitedcore-onboarding")||"[]");
 $("onboardingSteps").innerHTML=steps.map(([t,d],i)=>`<div class="card"><label><input type="checkbox" data-step="${i}" ${done.includes(i)?"checked":""} title="Mark this onboarding phase complete for this tenant; stored in your browser and reflected in the exported hierarchy phase"> <b>${i+1}. ${t}</b></label><p>${d}</p></div>`).join("")+`<p class="note">${done.length}/4 phases complete — progress is per-browser; the authoritative record is the signed acceptance test in the runbook.</p>`;
 document.querySelectorAll("[data-step]").forEach(c=>c.onchange=()=>{const s=new Set(JSON.parse(localStorage.getItem("unitedcore-onboarding")||"[]"));c.checked?s.add(+c.dataset.step):s.delete(+c.dataset.step);localStorage.setItem("unitedcore-onboarding",JSON.stringify([...s]));H.onboarding=H.onboarding||{};H.onboarding.phase=["consult","setup","shadow","live"][Math.min(Math.max(...s, -1)+1,3)]||"consult";render();});
 $("flowRules").innerHTML=(H.flowRules||[]).map(r=>`<div class="layer" style="--d:0"><b>${r.topic}</b> → ${r.visibility} <small>shown to employees: ${r.shownToEmployees}</small></div>`).join("");
}
async function connect(){
 try{const [a,t,m,ag,fr,agg,aud,sp,mb]=await Promise.all([api("/api/approvals"),api("/api/tenant"),api("/api/meter"),api("/api/agents"),api("/api/flow-rules"),api("/api/aggregates").catch(()=>null),api("/api/audit?limit=20").catch(()=>null),api("/api/spaces").catch(()=>null),api("/api/memory/backend").catch(()=>null)]);
  $("connStatus").textContent="live: IronBeat";$("connStatus").className="badge ok";
  $("approvals").innerHTML=(a||[]).map(x=>`<div class="layer" style="--d:0"><b>${x.kind||"action"}</b> ${x.summary||x.id} <small>status: ${x.status||"pending"} · role: ${x.role||"-"}</small> ${x.status==="pending"?`<button data-appr="${x.id}" data-d="approved" title="Approve: the agent executes this exact action; tool-loop turns resume from their checkpoint">Approve</button> <button data-appr="${x.id}" data-d="denied" title="Deny: the refusal is fed back to the agent and the action never runs">Deny</button>`:""}</div>`).join("")||"No pending approvals";
  document.querySelectorAll("[data-appr]").forEach(b=>b.onclick=async()=>{const base=$("apiBase").value.replace(/\/$/,"");const h={"content-type":"application/json"};const t=$("apiToken").value;if(t)h.Authorization="Bearer "+t;
   try{const r=await fetch(`${base}/api/approvals/${b.dataset.appr}/decide`,{method:"POST",headers:h,body:JSON.stringify({decision:b.dataset.d,by:"owner-dashboard"})});if(!r.ok)throw new Error(r.status);b.parentElement.querySelector("small").textContent="status: "+b.dataset.d+" (by owner-dashboard)";b.parentElement.querySelectorAll("button").forEach(x=>x.remove());}
   catch(e){alert("Decision failed: "+e.message);}});
  $("audit").innerHTML=aud&&aud.length?aud.map(x=>`<div class="layer" style="--d:0"><b>${x.action}</b> <small>${x.role||""} ${x.detail||""} ${x.ts?("· "+new Date(x.ts).toLocaleString()):""}</small></div>`).join(""):"No audit entries yet (actions appear here as agents work).";
  $("meter").textContent=(mb?`Memory backend: ${mb.backend||mb.store||"unknown"}${mb.healthy!=null?" · healthy: "+mb.healthy:""}${mb.facts!=null?" · facts: "+mb.facts:""}\n\n`:"")+(agg?`Aggregates (IronBeat /api/aggregates): sessions ${agg.sessions} (${agg.sideChats} side chats) · approvals ${agg.approvals.pending} pending/${agg.approvals.approved} approved/${agg.approvals.denied} denied · tasks ${agg.tasks.total} (${agg.tasks.objectives} objectives) · usage ${agg.usage.calls} calls, ${agg.usage.inputTokens} in/${agg.usage.outputTokens} out tokens, ${agg.usage.errors} errors · agents ${agg.agents} · push subs ${agg.pushSubscriptions}\n\n`:"")+JSON.stringify(m,null,1).slice(0,1500);
  $("agents").innerHTML=(ag.agents||ag||[]).map(x=>`<div class="layer" style="--d:0"><b>${x.id}</b> ${x.role||""} · ${x.platform||""}/${x.machine||""} · stale: ${!!x.stale}</div>`).join("")||"—";
  $("spaces").innerHTML=sp&&sp.length?sp.map(s=>`<div class="layer" style="--d:0"><a href="${$("apiBase").value.replace(/\/$/,"")}/spaces/${s.id}" target="_blank" rel="noopener">${s.name||s.id}</a> <small>${s.bytes||0} bytes · by ${s.agentId||s.createdBy||"agent"}</small></div>`).join(""):"No Spaces published yet (agents publish via IronBeat).";
  if(fr.rules||fr.flowRules)H.flowRules=fr.rules||fr.flowRules; if(t.name)H.businessName=t.name; save();
 }catch(e){$("connStatus").textContent="demo data ("+e.message+")";$("approvals").textContent="Connect IronBeat (npm --prefix ../ironbeat/backend start) to see the live approval queue. If this port answers 'not found', an unrelated listener holds it — start IronBeat with PORT=4180 and set IronBeat API to http://localhost:4180.";$("agents").textContent="Offline: register agents via POST /api/agents/register when IronBeat is running.";}
}
$("connectBtn").onclick=connect;
$("aicrmBase").onchange=()=>{$("aicrmOpen").href=$("aicrmBase").value;};
$("aicrmLoad").onclick=async()=>{const b=$("aicrmBase").value.replace(/\/$/,"");$("aicrmOpen").href=b;
 try{const r=await fetch(b+"/api/pipelines/board");if(!r.ok)throw new Error(r.status);const j=await r.json();
  $("crmBoard").innerHTML=`<pre>${JSON.stringify(j,null,1).slice(0,3000)}</pre>`;}
 catch(e){$("crmBoard").innerHTML=`aicrm not reachable or login required (${e.message}). Start it: <code>npm --prefix aicrm install &amp;&amp; npm --prefix aicrm run dev</code> (port 3007, login via aicrm), then retry. Pipeline data is login-gated in aicrm by design.`;}};
$("addRole").onsubmit=e=>{e.preventDefault();H.layers.push({id:$("roleName").value.toLowerCase().replace(/[^a-z0-9]+/g,"-"),kind:$("roleKind").value,name:$("roleName").value,coordinatorId:"coordinator",tools:$("roleTools").value.split(",").map(s=>s.trim()).filter(Boolean),approver:$("roleApprover").value,approvalRequiredFor:["send","delete"]});save();};
$("exportBtn").onclick=()=>{// Mirror of scripts/validate-hierarchy.mjs: never export a config IronBeat provisioning would reject.
 const bad=H.layers.filter(l=>l.kind!=="owner"&&(!l.approver||/^\{\{/.test(l.approver)||!(l.tools||[]).length)).map(l=>l.id);
 const noExp=H.layers.filter(l=>l.kind==="contractor-lane"&&!l.expires).map(l=>l.id);
 if(bad.length||noExp.length){alert("Fix before export — unnamed/placeholder approver or empty tools: "+bad.join(", ")+(noExp.length?"; contractor lane without expiry: "+noExp.join(", "):""));return;}
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(H,null,2)],{type:"application/json"}));a.download=H.tenantId+"-hierarchy.json";a.click();};
$("provisionBtn").onclick=async()=>{const base=$("apiBase").value.replace(/\/$/,"");const h={"content-type":"application/json"};const t=$("apiToken").value;if(t)h.Authorization="Bearer "+t;
 try{const r=await fetch(base+"/api/tenants/provision",{method:"POST",headers:h,body:JSON.stringify(H)});const j=await r.json();if(!r.ok)throw new Error(j.error||r.status);
  $("provisionOut").textContent="Provisioned tenant "+(j.id||H.tenantId)+". Per-layer messaging identities registered. If private keys were returned, move them to the vault now — they are shown exactly once.\n"+JSON.stringify(j,null,1).slice(0,1500);}
 catch(e){$("provisionOut").textContent="Provision failed: "+e.message+" (fill every approver with a real name, give contractor lanes an expiry, and Connect first)."}};
$("resetBtn").onclick=()=>{H=structuredClone(FALLBACK);save();};
$("bizSwitch").onchange=e=>{BIZ.activeId=e.target.value;H=BIZ.byId[BIZ.activeId];save();};
$("bizNew").onclick=()=>{
 const name=prompt("New business name:");if(!name)return;
 const id=name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||("biz-"+Date.now());
 if(BIZ.byId[id]){alert("A business with that id already exists");return;}
 const fresh=structuredClone(FALLBACK);fresh.tenantId=id;fresh.businessName=name;
 BIZ.byId[id]=fresh;BIZ.activeId=id;H=fresh;save();
};
$("bizDelete").onclick=()=>{
 if(Object.keys(BIZ.byId).length<=1){alert("Keep at least one business");return;}
 if(!confirm("Delete business \""+H.businessName+"\" and its hierarchy?"))return;
 delete BIZ.byId[BIZ.activeId];BIZ.activeId=Object.keys(BIZ.byId)[0];H=BIZ.byId[BIZ.activeId];save();
};
renderBizSwitch();
fetch("../hierarchy/example-business.json").then(r=>r.ok?r.json():null).then(j=>{if(j&&!localStorage.getItem("unitedcore-hierarchy")){H=j;save();}}).catch(()=>{});
render();
