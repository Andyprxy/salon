const S=Studio, panel=document.querySelector("#panel"), header=document.querySelector("#heading");
const labels=["Service","Visit","Specialist & Time","Details","Review"];
const fresh=()=>({step:1,cat:"",path:"",item:"",extra:false,staff:"Any",date:"",start:null,name:"",email:"",phone:"",id:crypto.randomUUID()});
let d=S.read("draft",null,true)||fresh(), revision=0;
const requested=new URLSearchParams(location.search).get("service");
if(Object.hasOwn(S.menu,requested)){d={...fresh(),cat:requested};history.replaceState(null,"",location.pathname)}
const save=()=>S.write("draft",d,true);
const category=()=>S.menu[d.cat], treatment=()=>category()?.paths[d.path]?.find(x=>x[0]===d.item);
const price=()=>treatment()[1]+(d.extra?category().extra[1]:0);
const duration=()=>treatment()[2]+(d.extra?category().extra[2]:0);
const summary=()=>'<aside class="card"><h3>Your visit</h3><div class="row"><span>'+S.esc(d.item)+'</span><strong>R'+treatment()[1]+'</strong></div>'+(d.extra?'<div class="row"><span>'+category().extra[0]+'</span><strong>R'+category().extra[1]+'</strong></div>':'')+'<div class="row total"><span>'+duration()+' minutes</span><strong>R'+price()+'</strong></div></aside>';
const button=(name,value,label,desc="")=>'<button class="choice" data-'+name+'="'+S.esc(value)+'">'+S.esc(label)+(desc?'<small>'+S.esc(desc)+'</small>':'')+'</button>';
const back=()=>'<button class="back" id="back">← Back</button>';
const nextBtn=(label="Continue",disabled=false)=>'<button class="primary" id="next" '+(disabled?"disabled":"")+'>'+label+' →</button>';
function progress(n){document.querySelector("#progress").innerHTML=labels.map((x,i)=>'<li class="'+(i+1<n?"done":i+1===n?"current":"")+'" '+(i+1===n?'aria-current="step"':'')+'><span class="bubble">'+(i+1<n?"✓":"0"+(i+1))+'</span>'+x+'</li>').join("")}
function go(step){d.step=step;render();header.focus();header.scrollIntoView({block:"center",behavior:"instant"})}
function resetTime(){d.start=null;d.id=crypto.randomUUID()}
function render(){
  revision++;save();progress(d.step);
  header.textContent=["Choose your ritual.","Shape your visit.","Find your moment.","Your details.","Review your visit."][d.step-1];
  if(d.step===1){
    if(!d.cat)panel.innerHTML='<h2>What brings you in?</h2><div class="categories">'+S.cards("")+'</div>';
    else if(!d.path)panel.innerHTML=back()+'<h2>'+category().question+'</h2><div class="grid">'+Object.keys(category().paths).map(p=>button("path",p,p,category().paths[p].map(x=>x[0]).join(" · "))).join("")+'</div>';
    else panel.innerHTML=back()+'<h2>'+S.esc(d.path)+'</h2><div class="grid">'+category().paths[d.path].map(x=>button("item",x[0],x[0],'R'+x[1]+' · '+x[2]+' minutes')).join("")+'</div>';
  }
  if(d.step===2){
    const x=category().extra;
    panel.innerHTML=back()+'<div class="layout"><div><h2>A finishing touch?</h2><p class="muted">Choose an extra or keep your treatment as it is.</p><div class="grid"><button class="choice" data-extra="no" aria-pressed="'+!d.extra+'">Treatment only<small>Included</small></button><button class="choice" data-extra="yes" aria-pressed="'+d.extra+'">'+x[0]+'<small>+ R'+x[1]+' · '+x[2]+' min</small></button></div>'+nextBtn()+'</div>'+summary()+'</div>';
  }
  if(d.step===3){
    if(d.date<S.day()||d.date>S.day(60)){d.date=S.day();resetTime()}
    panel.innerHTML=back()+'<div class="layout"><div><h2>Choose a specialist</h2><p class="muted">Choose Any for the first available specialist.</p><div class="chips">'+["Any",...category().team].map(n=>'<button class="chip" data-staff="'+n+'" aria-pressed="'+(n===d.staff)+'">'+(n==="Any"?'<span class="any-icon" aria-hidden="true">✧</span>':'<img src="'+S.photo("specialists",n)+'" alt="">')+n+'</button>').join("")+'</div><label>Visit date<input type="date" id="date" min="'+S.day()+'" max="'+S.day(60)+'" value="'+d.date+'"></label><strong>Available times</strong><small> · Johannesburg</small><div class="chips" id="slots" aria-live="polite">Checking times…</div>'+nextBtn("Continue",true)+'</div>'+summary()+'</div>';
    document.querySelector("#date").onchange=e=>{if(e.target.value&&e.target.validity.valid){d.date=e.target.value;resetTime();render()}else{resetTime();document.querySelector("#next").disabled=true;document.querySelector("#slots").textContent="Choose a date within the booking window."}};
    loadTimes();
  }
  if(d.step===4){
    const u=S.user();
    panel.innerHTML=back()+'<div class="layout"><div><h2>'+(u?'Contact details':'Book as a guest')+'</h2>'+(u?'':'<p>Have an account? <a class="back" href="../account/?return=booking">Sign in or register</a></p>')+'<p class="notice">Studio demo · use sample contact details.</p>'+'<form id="details"><label>Full name<input name="name" value="'+S.esc(d.name||u?.name)+'" required maxlength="80" autocomplete="name"></label><label>Email address<input type="email" name="email" value="'+S.esc(d.email||u?.email)+'" required maxlength="254" autocomplete="email"></label><label>Contact number<input type="tel" name="phone" value="'+S.esc(d.phone)+'" required minlength="8" maxlength="22" autocomplete="tel"></label><button class="primary">Review visit →</button></form></div>'+summary()+'</div>';
    const form=document.querySelector("#details");
    form.oninput=()=>{Object.assign(d,Object.fromEntries(new FormData(form)));save()};
    form.onsubmit=e=>{e.preventDefault();Object.assign(d,Object.fromEntries(new FormData(form)));go(5)};
  }
  if(d.step===5){
    panel.innerHTML=back()+'<div class="layout"><div class="surface"><h2>Appointment request</h2><p>'+S.pretty(d.date)+' · '+S.fmtTime(d.start)+' SAST</p><p>Specialist · '+S.esc(d.staff==='Any'?'First available':d.staff)+'</p><p class="total">'+S.esc(d.name)+'<br>'+S.esc(d.email)+'<br>'+S.esc(d.phone)+'</p><div class="actions">'+nextBtn("Request appointment")+'<button class="linkbtn" data-edit="3">Edit time</button></div><p class="notice">'+"Your request will appear in the demo staff portal on this browser."+'</p><p id="error" class="error" role="alert"></p></div>'+summary()+'</div>';
  }
}
async function getBusy(){
  return S.read("visits",[]).filter(v=>v.visit_date===d.date);
}
function options(busy){
  const team=d.staff==="Any"?category().team:[d.staff], result=new Map();
  for(let start=540;start+duration()<=1020;start+=30){
    if(Date.parse(d.date+"T"+S.fmtTime(start)+":00+02:00")<=Date.now())continue;
    const free=team.filter(name=>!busy.some(v=>v.staff===name&&start<v.start_min+v.minutes&&start+duration()>v.start_min));
    if(free.length)result.set(start,free);
  }return result;
}
async function loadTimes(){
  const seq=revision;
  try{
    const busy=await getBusy();if(seq!==revision)return;
    const available=options(busy);if(!available.has(d.start))d.start=null;save();
    document.querySelector("#slots").innerHTML=[...available.keys()].map(t=>'<button class="chip" data-time="'+t+'" aria-pressed="'+(t===d.start)+'">'+S.fmtTime(t)+'</button>').join("")||"No appointments left that day. Try another date or specialist.";
    document.querySelector("#next").disabled=d.start===null;
  }catch(err){if(seq===revision)document.querySelector("#slots").textContent="Could not load availability. Choose a date to retry."}
}
async function submit(){
  const btn=document.querySelector("#next");btn.disabled=true;panel.inert=true;
  try{
      const commit=()=>{
        const all=S.read("visits",[]);let v=all.find(x=>x.id===d.id);if(v)return v;
        const specialist=options(all.filter(x=>x.visit_date===d.date)).get(d.start)?.[0];
        if(!specialist)throw Error("That time has filled. Choose Edit time to pick another.");
        v={id:d.id,name:d.name.trim(),email:d.email.trim(),phone:d.phone.trim(),category:d.cat,path:d.path,preference:d.staff,status:"Pending",createdAt:new Date().toISOString(),reference:"MR-"+d.id.slice(0,8).toUpperCase(),owner:S.user()?.id||null,treatment:d.item,extra:d.extra?category().extra[0]:null,staff:specialist,visit_date:d.date,start_min:d.start,minutes:duration(),price:price()};
        all.push(v);S.write("visits",all);return v;
      };
    const visit=await S.withVisitsLock(commit);
    S.write("draft",null,true);progress(6);header.textContent="Request received.";
    panel.innerHTML='<div class="surface receipt"><h2>'+S.esc(d.item)+'</h2><p>'+S.pretty(d.date)+' · '+S.fmtTime(d.start)+' SAST with '+S.esc(visit.staff)+'</p><p>'+duration()+' minutes · R'+price()+'</p><p>Reference <strong>'+S.esc(visit.reference)+'</strong></p><p class="notice">'+"Pending in the demo staff portal on this browser."+'</p><div class="actions"><a class="primary" href="./">Book another visit</a><a class="linkbtn" href="../">Studio home</a></div></div>';header.focus();
  }catch(err){document.querySelector("#error").textContent=err.message;btn.disabled=false}
  finally{panel.inert=false}
}
panel.onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  const a=b.dataset;
  if(a.cat){d.cat=a.cat;d.path="";go(1)}
  else if(a.path){d.path=a.path;go(1)}
  else if(a.item){if(a.item!==d.item){d.item=a.item;d.extra=false;d.staff="Any";resetTime()}go(2)}
  else if(a.extra){d.extra=a.extra==="yes";resetTime();render()}
  else if(a.staff){d.staff=a.staff;resetTime();render()}
  else if(a.time){d.start=Number(a.time);save();panel.querySelectorAll("[data-time]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));document.querySelector("#next").disabled=false}
  else if(a.edit)go(Number(a.edit));
  else if(b.id==="back"){if(d.step>1)go(d.step-1);else{if(d.path)d.path="";else d.cat="";go(1)}}
  else if(b.id==="next"){if(d.step===5)submit();else go(d.step+1)}
};
render();
