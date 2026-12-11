/* Each treatment has a display name, price in rand and duration in minutes. */
const Studio = (() => {
  const menu = {
    Manicure: { question: "How are your nails today?", paths: {
      "Natural nails": [["Classic manicure",220,45],["Gel overlay",320,60]],
      "Existing set": [["Gel refresh",360,75],["Soak-off & tidy",180,45]]},
      extra:["Fine-line nail art",65,15], team:["Lerato","Mia"] },
    Pedicure: { question:"What do your feet need?", paths:{
      "Polish & shape":[["Classic pedicure",280,45],["Gel pedicure",360,60]],
      "Deep care":[["Heel renewal",390,60],["Botanical spa pedicure",450,75]]},
      extra:["Foot massage",80,15],team:["Mia","Zola"] },
    Beauty: { question:"Which feature are we framing?",paths:{
      "Brows":[["Brow shaping",150,30],["Shape & tint",240,45]],
      "Lashes":[["Lash tint",190,30],["Lash lift",420,60]]},
      extra:["Under-eye mask",55,15],team:["Zola","Aisha"] },
    Hair: { question:"What kind of hair day is it?",paths:{
      "Blow-dry":[["Short blow-dry",250,45],["Medium blow-dry",300,75],["Long blow-dry",380,90]],
      "Care & styling":[["Hydration ritual",350,60],["Silk press",550,120]]},
      extra:["Scalp massage",90,15],team:["Aisha","Naledi"] },
    Kiddies: { question:"Choose their little ritual",paths:{
      "Little hands":[["Mini manicure",120,30],["Mini colour",90,15]],
      "Little curls":[["Gentle detangle",160,30],["Kids wash & style",230,45]]},
      extra:["Finishing sparkle",35,15],team:["Naledi","Lerato"] },
    Packages: { question:"How much time is yours?",paths:{
      "A little escape":[["Mani & pedi duo",490,90],["Brow & lash duo",390,60]],
      "A slow afternoon":[["Roselle signature ritual",850,150],["Head-to-toe reset",990,180]]},
      extra:["Hand massage",80,15],team:["Lerato","Zola"] }
  };
  const esc = x => String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const assets=new URL("./",document.currentScript.src);
  const photo=(folder,name)=>new URL(folder+"/"+name.toLowerCase()+".webp",assets).href;
  const cards = base => Object.keys(menu).map(name=>{
    const content='<img src="'+photo("services",name)+'" alt="" width="506" height="506"><span>'+name+'</span>';
    return base ? '<a class="tile" href="'+base+'?service='+name+'">'+content+'</a>' : '<button class="tile" data-cat="'+name+'">'+content+'</button>';
  }).join("");
  const prefix="roselle:"+new URL("../",document.currentScript.src).pathname+":";
  function read(key, fallback=null, session=false){return JSON.parse((session?sessionStorage:localStorage).getItem(prefix+key)||"null")??fallback}
  function write(key,value,session=false){(session?sessionStorage:localStorage).setItem(prefix+key,JSON.stringify(value))}
  const user=()=>read("demoUser",null,true);
  const setUser=value=>write("demoUser",value,true);
  const withVisitsLock=action=>navigator.locks?navigator.locks.request(prefix+"visits",action):action();
  const fmtTime=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
  const day=(offset=0)=>new Date(Date.now()+offset*86400000+7200000).toISOString().slice(0,10);
  const pretty=d=>new Intl.DateTimeFormat("en-ZA",{weekday:"short",month:"short",day:"numeric",timeZone:"UTC"}).format(new Date(d+"T12:00:00Z"));
  const accountLink=document.querySelector("#loginlink");if(user())accountLink.textContent="My account";
  return {menu,esc,cards,read,write,photo,user,setUser,withVisitsLock,fmtTime,day,pretty};
})();
