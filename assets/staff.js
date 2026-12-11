/* A browser-local appointment desk with a few fictional visits for the walkthrough. */
const desk = Studio;
const byId = id => document.getElementById(id);
const safe = desk.esc;
let statusFilter = "Pending";
let selectedId = null;

async function addSampleVisits() {
  await desk.withVisitsLock(() => {
    if (desk.read("deskSeeded", false)) return;
    const visits = desk.read("visits", []);
    const samples = [
      ["Ayanda Mokoena", "Manicure", "Natural nails", "Gel overlay", "Lerato", 1, 600, false],
      ["Emma Daniels", "Hair", "Blow-dry", "Medium blow-dry", "Aisha", 2, 780, true],
      ["Refilwe Dube", "Beauty", "Brows", "Shape & tint", "Zola", -1, 570, false],
      ["Lindiwe Khumalo", "Pedicure", "Deep care", "Botanical spa pedicure", "Mia", -2, 810, true]
    ];
    samples.forEach(([name, category, path, item, staff, offset, start, extra], i) => {
      const service = desk.menu[category];
      const [, basePrice, baseMinutes] = service.paths[path].find(t => t[0] === item);
      const minutes = baseMinutes + (extra ? service.extra[2] : 0);
      let date = desk.day(offset);
      while (visits.some(v => v.staff === staff && v.visit_date === date &&
        start < v.start_min + v.minutes && start + minutes > v.start_min)) {
        date = desk.day(++offset);
      }
      const id = 'sample-' + i;
      if (visits.some(v => v.id === id)) return;
      visits.push({id, reference:'MR-SAMPLE0'+(i+1), sample:true, name,
        email:name.split(' ')[0].toLowerCase()+'@example.test', phone:'000 000 000'+i,
        category, path, treatment:item, extra:extra ? service.extra[0] : null,
        price:basePrice+(extra ? service.extra[1] : 0), minutes, staff, preference:staff,
        visit_date:date, start_min:start, status:i<2?'Pending':'Completed',
        createdAt:new Date(Date.now()-(i+1)*86400000).toISOString()});
    });
    desk.write("visits", visits);
    desk.write("deskSeeded", true);
  });
}
function getVisits() {
  const profiles = desk.read("profiles", []);
  return desk.read("visits", []).map(v => {
    const profile = v.owner && profiles.find(p => p.id === v.owner);
    return {...v, name:v.name || profile?.name || 'Previous demo customer',
      email:v.email || profile?.email || '', status:v.status || 'Pending'};
  }).sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
function detail(v) {
  if (!v) return '<h2>Booking details</h2><p>Select a booking to see its details.</p>';
  const contact = (value,scheme) => value ?
    '<a class="contact" href="'+scheme+safe(encodeURI(value))+'">'+safe(value)+'</a>' : 'Unavailable in earlier demo';
  const line = (key, value) => '<div><dt>'+key+'</dt><dd>'+value+'</dd></div>';
  const text = x => safe(x || '—');
  return '<div class="detail-top"><small>'+safe(v.reference)+'</small><span class="status '+(v.status==='Completed'?'finished':'')+'">'+safe(v.status)+'</span></div>'+
    '<h2>'+safe(v.name)+'</h2><p class="muted">'+(v.sample?'Sample booking':v.owner?'Customer account':'Guest booking')+'</p>'+
    '<dl>'+line('Contact number',contact(v.phone,'tel:'))+line('Email',contact(v.email,'mailto:'))+
    line('Visit date',safe(desk.pretty(v.visit_date))+' '+v.visit_date.slice(0,4))+
    line('Time · SAST',desk.fmtTime(v.start_min)+' – '+desk.fmtTime(v.start_min+v.minutes))+
    line('Service',text(v.category))+line('Treatment',text(v.treatment))+line('Treatment path',text(v.path))+
    line('Extra',text(v.extra || 'None'))+
    line('Specialist',text(v.staff)+(v.preference==='Any'?' · first available':''))+
    line('Duration',v.minutes+' min')+line('Total','R'+v.price)+'</dl>'+
    '<button class="'+(v.status==='Pending'?'primary':'chip')+'" id="change-status">'+
    (v.status==='Pending'?'Mark completed ✓':'Move back to pending')+'</button>';
}
function refresh() {
  const visits = getVisits();
  byId("tabs").innerHTML = ['Pending','Completed'].map(s =>
    '<button class="tab" data-status="'+s+'" aria-pressed="'+(statusFilter===s)+'">'+s+
    ' <span>'+visits.filter(v=>v.status===s).length+'</span></button>').join('');
  const query = byId("search").value.trim().toLowerCase();
  const date = byId("filter-date").value;
  const filtered = visits.filter(v => v.status===statusFilter && (!date || v.visit_date===date) &&
    [v.name,v.email,v.phone,v.category,v.treatment,v.reference,v.staff].join(' ').toLowerCase().includes(query));
  const selected = filtered.find(v => v.id===selectedId) || filtered[0];
  selectedId = selected?.id;
  byId("queue").innerHTML = filtered.map(v => '<button class="visit-row" data-visit="'+safe(v.id)+
    '" aria-pressed="'+(v.id===selectedId)+'"><span class="when">'+safe(desk.pretty(v.visit_date))+
    '<strong>'+desk.fmtTime(v.start_min)+'</strong></span><span class="who"><strong>'+safe(v.name)+
    '</strong><small>'+safe(v.treatment)+' · '+safe(v.staff)+'</small></span><span aria-hidden="true">›</span></button>').join('') ||
    '<div class="empty"><h3>No matching bookings</h3><p>Try another date, name or status.</p></div>';
  byId("detail").innerHTML = detail(selected);
  const action = byId("change-status");
  if (action) action.onclick = async () => {
    action.disabled=true;
    const target = selected.status==='Pending'?'Completed':'Pending';
    try {
      await desk.withVisitsLock(() => {
        const all=desk.read('visits',[]), visit=all.find(v=>v.id===selected.id);
        if (visit) {visit.status=target;desk.write('visits',all)}
      });
      statusFilter=target;selectedId=selected.id;refresh();
      byId('feedback').textContent=selected.name+' moved to '+target.toLowerCase()+'.';
    } catch {action.disabled=false;byId('feedback').textContent='Could not save the status. Try again.'}
  };
}
async function openDesk(){
  if(!desk.read("staffSession",false,true)){location.replace("../account/?role=staff");return}
  await addSampleVisits();
  byId("desk-content").hidden=false;
  refresh();
  byId("signout").onclick=()=>{desk.write('staffSession',false,true);location.assign('../account/')};
  byId("tabs").onclick=e=>{const b=e.target.closest('[data-status]');if(b){statusFilter=b.dataset.status;refresh()}};
  byId("queue").onclick=e=>{const b=e.target.closest('[data-visit]');if(b){selectedId=b.dataset.visit;refresh();
    if(matchMedia('(max-width:760px)').matches)byId("detail").scrollIntoView({block:"start"});}};
  byId("search").oninput=refresh;
  byId("filter-date").onchange=refresh;
  byId("clear").onclick=()=>{byId("search").value='';byId("filter-date").value='';refresh()};
  addEventListener('storage',refresh);
  addEventListener('pageshow',()=>{if(!desk.read("staffSession",false,true))location.replace("../account/?role=staff");else refresh()});
}
openDesk().catch(()=>{byId("desk-content").hidden=false;byId("feedback").textContent='Please enable browser storage to open the appointment desk.'});
