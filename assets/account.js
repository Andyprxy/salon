const A=Studio, box=document.querySelector("#account");
const next=new URLSearchParams(location.search).get("return")==="booking"?"../booking/":"";
let signup=false;
async function proof(password,salt){
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);
  const digest=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:210000,hash:"SHA-256"},key,256);
  return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,"0")).join("");
}
function form(message=""){
  box.innerHTML='<button class="back" id="roles">← Choose account type</button><h1>'+(signup?"Create your account":"Welcome back.")+'</h1><div class="surface"><p>'+(signup?"Save your details for your next visit.":"Sign in to view your visits.")+'</p>'+'<p class="notice">Use sample details for this browser demo.</p>'+'<form>'+(signup?'<label>Your name<input name="name" required maxlength="80" autocomplete="name"></label>':'')+'<label>Email<input type="email" name="email" required autocomplete="email"></label><label>Password<input type="password" required name="password" autocomplete="'+(signup?"new":"current")+'-password" '+(signup?'minlength="8"':'')+'></label><p role="status">'+A.esc(message)+'</p><button class="primary">'+(signup?"Create account":"Sign in")+'</button></form><div class="actions"><button class="linkbtn" id="switch">'+(signup?"Already registered? Sign in":"New here? Create an account")+'</button><a class="textlink" href="../booking/">Book as a guest</a></div></div>';
  box.querySelector("#roles").onclick=roles;
  document.querySelector("#switch").onclick=()=>{signup=!signup;form()};
  box.querySelector("form").onsubmit=async e=>{
    e.preventDefault();const f=e.target, btn=f.querySelector("button");btn.disabled=true;
    const data=new FormData(f), email=data.get("email").trim().toLowerCase(),password=data.get("password"),name=(data.get("name")||"").trim();
    try{
        const profiles=A.read("profiles",[]);let profile=profiles.find(p=>p.email===email);
        if(signup){
          if(profile)throw Error("An account already uses that email on this browser.");
          const salt=crypto.randomUUID();profile={name,email,id:crypto.randomUUID(),salt,hash:await proof(password,salt)};
          profiles.push(profile);A.write("profiles",profiles);
        }else if(!profile||await proof(password,profile.salt)!==profile.hash)throw Error("Check your email and password.");
        A.setUser({id:profile.id,email,name:profile.name});
      if(next)location.href=next;else await dashboard();
    }catch(err){f.querySelector("[role=status]").textContent=err.message;btn.disabled=false}
  };
}
async function dashboard(){
  const u=A.user();document.querySelector("#loginlink").textContent="My account";
  box.innerHTML='<button class="back" id="roles">← Choose account type</button><h1>Your visits.</h1><p>Welcome back, '+A.esc(u.name||u.email)+'.</p><div class="surface"><h2>Appointment requests</h2><div id="visits" aria-live="polite">Loading…</div><div class="actions"><a class="primary" href="../booking/">Book a visit ↗</a><button id="logout" class="linkbtn">Sign out</button></div></div>';
  box.querySelector("#roles").onclick=roles;
  document.querySelector("#logout").onclick=()=>{A.setUser(null);location.reload()};
  const v=document.querySelector("#visits");
  try{
    const list=A.read("visits",[]).filter(x=>x.owner===u.id).reverse();
    v.innerHTML=list.map(x=>'<div class="total"><strong>'+A.esc(x.treatment)+'</strong><br>'+A.pretty(x.visit_date)+' · '+A.fmtTime(x.start_min)+' · '+A.esc(x.staff)+'<br><small>'+A.esc(x.reference)+' · '+A.esc(x.status||'Pending')+'</small></div>').join("")||'<p>Your first visit starts here.</p>';
  }catch(err){v.textContent=err.message}
}
function roles(){
  box.innerHTML='<h1>Welcome to Roselle.</h1><div class="role-grid"><button class="choice" id="customer"><span>Customer ↗</span><small>Book a treatment or view your visits</small></button><button class="choice" id="staff"><span>Staff ↗</span><small>Open the appointment desk</small></button></div><a class="textlink" href="../booking/">Continue as a guest</a>';
  box.querySelector("#customer").onclick=()=>A.user()?dashboard():form();
  box.querySelector("#staff").onclick=()=>A.read("staffSession",false,true)?location.assign("../staff/"):staffForm();
}
function staffForm(){
  box.innerHTML='<button class="back" id="roles">← Choose account type</button><h1>Staff sign-in.</h1><form class="surface"><label>Demo password<input name="password" type="password" required autocomplete="off"></label><p class="notice">Enter any password to try the appointment desk.</p><button class="primary">Open staff portal →</button></form>';
  box.querySelector("#roles").onclick=roles;
  box.querySelector("form").onsubmit=e=>{e.preventDefault();if(!e.target.elements.password.value.length)return;A.write("staffSession",true,true);location.assign("../staff/")};
}
if(new URLSearchParams(location.search).get("role")==="staff")staffForm();else roles();
