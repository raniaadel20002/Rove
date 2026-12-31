const $ = s => document.querySelector(s);
const tripData = [
 {id:'orange',types:['boat'],name:'Orange Bay Island Escape',loc:'Hurghada',cat:'sea',img:'island',duration:'7 hours',price:45,tag:'Island favorite',desc:'A full day of turquoise waters, white sand and snorkeling stops.',details:'Cruise across the Red Sea, discover colorful reef life and relax on a sandy island. The proposed itinerary includes beach time and a boat excursion.'},
 {id:'quad',types:['safari'],name:'Sunset Quad Bike Safari',loc:'Hurghada',cat:'desert',img:'desert',duration:'3 hours',price:28,tag:'Adventure',desc:'Race across desert trails as the mountains turn golden.',details:'Explore desert landscapes on a guided quad bike route and enjoy mountain views in the late-afternoon light. Safety briefing and route details depend on the operator.'},
 {id:'dive',types:['boat'],name:'Red Sea Discovery Dive',loc:'Hurghada',cat:'diving',img:'diving',duration:'6 hours',price:59,tag:'Underwater',desc:'Meet a world of coral gardens and brilliant marine life.',details:'Discover the Red Sea underwater with a qualified dive team. Dive sites, equipment and eligibility depend on experience, weather and the operator.'},
 {id:'pyramids',types:['culture'],name:'Cairo & the Great Pyramids',loc:'Cairo',cat:'culture',img:'cairo',duration:'Full day',price:89,tag:'Culture & history',desc:'A journey into the extraordinary world of ancient Egypt.',details:'Spend a day exploring the Giza plateau and the stories behind Egypt’s most iconic monuments, with an itinerary that can be tailored to your interests.'},
 {id:'luxor',types:['culture'],name:'Luxor — Temples & Treasures',loc:'Luxor',cat:'culture',img:'luxor',duration:'Full day',price:79,tag:'History lovers',desc:'Walk among the towering columns of ancient Thebes.',details:'Explore Luxor’s remarkable temple architecture, ancient carvings and the history of the Nile valley with a local guide.'},
 {id:'yacht',types:['boat'],name:'Your Own Red Sea Yacht',loc:'Hurghada',cat:'private',img:'yacht',duration:'8 hours',price:299,tag:'Private experience',desc:'The sea, the sunshine and a boat just for your group.',details:'A private day on the Red Sea, with swimming and relaxing in beautiful coastal waters. The route, boat and group capacity are tailored to the request.',unit:'per group'},
 {id:'gouna',types:['boat', 'city'],name:'El Gouna Lagoon Discovery',loc:'El Gouna',cat:'sea',img:'gouna',duration:'4 hours',price:39,tag:'Coastal escape',desc:'Explore scenic lagoons and enjoy the coastal atmosphere.',details:'Discover El Gouna’s coastal landscape, lagoons and marina on an adaptable half-day outing.'},
 {id:'marsa',types:['boat'],name:'Marsa Alam Reef Escape',loc:'Marsa Alam',cat:'diving',img:'marsa',duration:'Full day',price:65,tag:'Nature escape',desc:'Explore pristine reefs and peaceful Red Sea shores.',details:'A proposed reef and snorkeling excursion in the Marsa Alam area. The final site depends on sea conditions and operator confirmation.'},
 {id:'city',types:['city', 'culture'],name:'A Local’s Egypt',loc:'Cairo',cat:'private',img:'oldtown',duration:'5 hours',price:75,tag:'Private guide',desc:'Wander old streets, discover local stories and make it your own.',details:'A private walking and sightseeing experience, focusing on culture, local neighborhoods and your personal interests.'},
 {id:'round',types:['round','culture'],name:'Nile Valley Discovery',loc:'Luxor',cat:'culture',img:'type-round',duration:'4 days',price:390,tag:'Multi-day journey',desc:'Explore Luxor, Aswan and the Nile Valley on a multi-day itinerary.',details:'A sample multi-day itinerary taking in the Nile Valley and its cultural sites. Transport, accommodation, meals and exact route would be confirmed by the operator.'},
 {id:'hurghada-city',types:['city'],name:'Hurghada City Highlights',loc:'Hurghada',cat:'private',img:'type-city',duration:'3 hours',price:25,tag:'City discovery',desc:'Explore the marina, old town and the city beyond the resort.',details:'A sample guided sightseeing tour taking in Hurghada’s local streets, coastal sights and traditional markets. Stops, pickup and guide language can be arranged with the operator.'},
 {id:'airport',types:['transfer'],name:'Hurghada Airport Transfer',loc:'Hurghada',cat:'transfer',img:'type-transfer',duration:'One way',price:25,tag:'Private transfer',desc:'A comfortable private ride between the airport and your hotel.',details:'A proposed door-to-door private airport transfer. Confirm pickup location, flight details, luggage, vehicle capacity and final price before travel.',unit:'per vehicle'}

];
const typeLabels={boat:'Boat tours',culture:'Cultural tours',round:'Round trips',safari:'Safari tours',city:'City tours',transfer:'Transfers'};
let category='all',tourType='all',destination='all',expanded=false,toastTimer;
let saved;
try { saved=new Set(JSON.parse(localStorage.getItem('rove-saved')||'[]')); } catch { saved=new Set(); }
const img = t => 'assets/'+t.img+'.webp';
const cardImg = t => ['island','desert','diving','cairo','luxor','yacht'].includes(t.img)?'assets/'+t.img+'-card.webp':img(t);
const euro=n=>'€'+n.toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = new Date();
const localDate = (date) => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
$('#when').min=localDate(today);
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}
function updateSaved(){try{localStorage.setItem('rove-saved',JSON.stringify([...saved]))}catch{};$('#savedCount').textContent=saved.size;$('#savedCount').hidden=!saved.size}
function render(){
  const matching=tripData.filter(t=>(category==='all'||t.cat===category)&&(tourType==='all'||t.types?.includes(tourType))&&(destination==='all'||t.loc===destination));
  const visible=expanded?matching:matching.slice(0,6);
  $('#trips').innerHTML=visible.length?visible.map((t,i)=>`<article class="trip-card"><div class="trip-photo"><img src="${cardImg(t)}" loading="lazy" alt="${esc(t.name)}"><div class="trip-shade"></div><div class="trip-top"><span class="trip-label"><span class="clock-icon" aria-hidden="true"></span>${t.duration}</span><button class="heart ${saved.has(t.id)?'saved':''}" data-save="${t.id}" aria-label="${saved.has(t.id)?'Remove from':'Add to'} saved trips: ${esc(t.name)}" aria-pressed="${saved.has(t.id)}">${saved.has(t.id)?'♥':'♡'}</button></div><div class="trip-body"><div class="trip-meta"><span>${t.loc}</span><i></i><span>${esc(t.tag)}</span></div><h3>${esc(t.name)}</h3><p>${esc(t.desc)}</p><div class="trip-footer"><span class="price"><small>From</small><b>${euro(t.price)}</b><small> / ${t.unit?t.unit.replace(/^per /,''):'person'}</small></span><button class="detail-btn" data-detail="${t.id}">View trip</button></div></div></div></article>`).join(''):'<div class="empty">No trips match that combination. Try another destination or type of experience. <button class="btn outline" id="reset">Reset filters</button></div>';
  document.querySelectorAll('[data-filter]').forEach(b=>{const selected=tourType==='all'&&b.dataset.filter===category;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});
  document.querySelectorAll('[data-type]').forEach(b=>{const selected=b.dataset.type===tourType;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});
  const hasFilter=category!=='all'||tourType!=='all'||destination!=='all';
  $('#filterStatus').innerHTML=hasFilter?`<span>${tourType!=='all'?'<strong>'+esc(typeLabels[tourType])+'</strong> · ':''}${matching.length} matching experience${matching.length===1?'':'s'}${destination==='all'?'':' in '+esc(destination)}</span><button id="clearFilters" class="clear-filters">Clear filters</button>`:'';

  $('#more').hidden=matching.length<=6;
  $('#more').textContent=expanded?'Show fewer experiences':'See all experiences';
  updateSaved();
}
function setFilters(cat,loc,go=true){tourType=cat.startsWith('type:')?cat.slice(5):'all';category=tourType==='all'?cat:'all';destination=loc;expanded=false;$('#what').value=cat;$('#where').value=loc;render();if(go)$('#experiences').scrollIntoView({behavior:'smooth'})}
$('#finder').addEventListener('submit',e=>{e.preventDefault();setFilters($('#what').value,$('#where').value)});
$('#more').addEventListener('click',()=>{expanded=!expanded;render();if(!expanded)$('#experiences').scrollIntoView({behavior:'smooth'})});
const dialog=$('#dialog'),content=$('#dialog-content');
function showDialog(html){content.innerHTML=html; if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
$('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
function planForm(trip){
  const date=$('#when').value;
  return `<form class="form" id="planForm"><div class="modal-grid"><label>Full name<input name="name" autocomplete="name" required placeholder="Your name"></label><label>Email<input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label></div><div class="modal-grid"><label>Preferred date<input name="date" type="date" min="${localDate(today)}" value="${esc(date)}" required></label><label>Guests<select name="guests">${Array.from({length:12},(_,i)=>`<option value="${i+1}">${i+1} guest${i===0?'':'s'}</option>`).join('')}</select></label></div>${trip?'':`<label>Destination<select name="destination"><option>Not sure yet</option><option>Hurghada</option><option>El Gouna</option><option>Marsa Alam</option><option>Cairo</option><option>Luxor</option></select></label>`}<label>Anything else?<textarea name="notes" placeholder="Hotel, interests, preferred language or special requests…"></textarea></label><button class="btn dark" type="submit">Preview booking request</button><p class="demo-note">Demo only — no message or payment will be sent.</p></form>`
}
function bindForm(trip){
 $('#planForm').addEventListener('submit',e=>{
   e.preventDefault();
   const d=new FormData(e.currentTarget);
   const summary=(trip?trip.name:'Custom Egypt trip')+'\nDate: '+d.get('date')+'\nGuests: '+d.get('guests')+(d.get('destination')?'\nDestination: '+d.get('destination'):'')+'\nName: '+d.get('name')+'\nEmail: '+d.get('email')+(d.get('notes')?'\nNotes: '+d.get('notes'):'');
   showDialog(`<div class="modal-content"><p class="eyebrow"><span></span> YOUR REQUEST</p><h2>Ready for adventure.</h2><p>Your booking request preview is ready. This is a website concept, so nothing has been sent and no availability is confirmed.</p><div class="confirmation">${esc(summary)}</div><div class="form"><button class="btn dark" id="copyRequest">Copy request</button><button class="btn outline" id="closeRequest">Continue browsing</button></div></div>`);
   $('#copyRequest').onclick=async()=>{try{await navigator.clipboard.writeText(summary);toast('Request copied')}catch{toast('Select the request text to copy manually')}};
   $('#closeRequest').onclick=()=>dialog.close();
 })
}
function openTrip(id){const t=tripData.find(x=>x.id===id);if(!t)return;showDialog(`<img class="modal-img" src="${img(t)}" alt="${esc(t.name)}"><div class="modal-content"><p class="eyebrow"><span></span> ${esc(t.tag.toUpperCase())}</p><h2>${esc(t.name)}</h2><div class="modal-meta">${t.loc} · ${t.duration} · From ${euro(t.price)} ${t.unit||'per person'} (indicative)</div><p>${esc(t.details)}</p><p>Request a preferred date and group size below. Final availability, price and inclusions are subject to operator confirmation.</p>${planForm(t)}</div>`);bindForm(t)}
function openPlan(){showDialog(`<div class="modal-content"><p class="eyebrow"><span></span> YOUR JOURNEY</p><h2>Let's plan your Egypt.</h2><p>Tell us a little about your travel plans. Build a preview request for your private itinerary or any of our experiences.</p>${planForm(null)}</div>`);bindForm(null)}
function openSaved(){const entries=tripData.filter(t=>saved.has(t.id));showDialog(`<div class="modal-content"><p class="eyebrow"><span></span> YOUR SHORTLIST</p><h2>Saved experiences</h2><p>${entries.length?'Keep your favorite adventures in one place.':'Your shortlist is empty. Tap a heart on a trip to save it.'}</p><div class="saved-list">${entries.map(t=>`<div class="saved-item"><img src="${img(t)}" alt=""><div><button class="saved-name" data-detail="${t.id}">${esc(t.name)}</button><p>${t.loc} · From ${euro(t.price)}</p></div><button data-remove="${t.id}">Remove</button></div>`).join('')}</div><button class="btn outline" id="browseTrips">Browse trips</button></div>`);$('#browseTrips').onclick=()=>{dialog.close();$('#experiences').scrollIntoView({behavior:'smooth'})}}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.matches('[data-filter]'))setFilters(button.dataset.filter,destination,false);
 else if(button.matches('[data-type]'))setFilters('type:'+button.dataset.type,'all');
 else if(button.matches('[data-destination]'))setFilters('all',button.dataset.destination);
 else if(button.matches('[data-detail]'))openTrip(button.dataset.detail);
 else if(button.matches('[data-save]')){const id=button.dataset.save;if(saved.has(id)){saved.delete(id);toast('Removed from your shortlist')}else{saved.add(id);toast('Saved to your shortlist')}render()}
 else if(button.matches('[data-remove]')){saved.delete(button.dataset.remove);render();openSaved()}
 else if(button.matches('[data-plan]'))openPlan();
 else if(button.id==='savedBtn')openSaved();
 else if(button.id==='reset'||button.id==='clearFilters')setFilters('all','all',false);
});
$('#menu').onclick=()=>{const b=$('#navlinks').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(b))};
document.querySelectorAll('#navlinks a').forEach(a=>a.addEventListener('click',()=>{$('#navlinks').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}));
document.querySelectorAll('.accordion details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.accordion details').forEach(x=>{if(x!==d)x.open=false})}));
render();
