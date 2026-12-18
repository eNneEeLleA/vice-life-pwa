(()=>{'use strict';
const $=id=>document.getElementById(id), KEY='viceLifeEmiliaRomagna_v1';
let missions=[],completed=0,filter='all',placing=false,chosen=null,map,markers=[];
let cloud=null,user=null;
const cfg=window.VICE_LIFE_CONFIG||{};
const cloudEnabled=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&window.supabase);
if(cloudEnabled){cloud=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY)}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function persistLocal(){localStorage.setItem(KEY,JSON.stringify(missions));localStorage.setItem(KEY+'_done',String(completed))}
async function syncCloud(){if(!cloud||!user)return;const {error}=await cloud.from('missions').upsert(missions.map(m=>({...m,user_id:user.id})));if(error)toast('Sync cloud non riuscita');}
async function load(){try{missions=JSON.parse(localStorage.getItem(KEY)||'[]');completed=Number(localStorage.getItem(KEY+'_done')||0)}catch{missions=[]}
 if(cloud){const {data:{session}}=await cloud.auth.getSession();user=session?.user||null;if(user){const {data,error}=await cloud.from('missions').select('*').eq('user_id',user.id);if(!error&&data){missions=data.map(({user_id,...m})=>m);persistLocal()}}}
 render();}
function save(){persistLocal();syncCloud();render()}
function render(){
 $('active-count').textContent=missions.length;$('done-count').textContent=completed;$('count-label').textContent=missions.length+' IN CORSO';
 const visible=missions.filter(m=>filter==='all'||m.priority==='high');
 $('mission-list').innerHTML=visible.map(m=>`<article class="mission ${m.priority==='high'?'high':''}" data-id="${esc(m.id)}"><h3>${esc(m.name)}</h3><p>${esc(m.desc||'Nessuna descrizione')}</p><div class="meta">${esc(m.category)} · ${esc(m.location||'POSIZIONE SALVATA')}</div><div class="mission-actions"><button class="primary" data-complete="${esc(m.id)}">✓ COMPLETATA</button><button data-delete="${esc(m.id)}" aria-label="Elimina missione">✕</button></div></article>`).join('')||'<div class="empty">NESSUNA MISSIONE ATTIVA.<br>Il prossimo obiettivo ti aspetta.</div>';
 markers.forEach(x=>map.removeLayer(x));markers=[];
 missions.forEach(m=>{if(m.lat==null||m.lng==null)return;const icon=L.divIcon({className:'',html:'<div class="pin"></div>',iconSize:[19,19],iconAnchor:[9,9]});const marker=L.marker([m.lat,m.lng],{icon}).addTo(map);marker.bindPopup(`<b style="color:#ff65aa">${esc(m.name)}</b><br>${esc(m.desc)}<br><button data-popup-complete="${esc(m.id)}">✓ Completa missione</button>`);marker.on('popupopen',ev=>{const b=ev.popup.getElement().querySelector('[data-popup-complete]');b?.addEventListener('click',()=>complete(m.id))});markers.push(marker)});
}
function complete(id){missions=missions.filter(m=>m.id!==id);completed++;save();toast('MISSIONE COMPLETATA · +1');}
function openModal(coords){chosen=coords||null;$('location-hint').textContent=coords?`Coordinate: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`:'Puoi cliccare sulla mappa per scegliere le coordinate.';$('modal').classList.add('show');$('name').focus()}
function closeModal(){$('modal').classList.remove('show')}
$('add').onclick=()=>{placing=false;openModal(null)};
$('place').onclick=()=>{placing=true;closeModal();$('place').textContent='⌖ CLICCA SULLA MAPPA';$('place').classList.add('active');toast('Scegli un punto sulla mappa')};
$('cancel').onclick=closeModal;
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});
$('mission-form').addEventListener('submit',e=>{e.preventDefault();const name=$('name').value.trim();if(!name)return;missions.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name,desc:$('desc').value.trim(),category:$('category').value,priority:$('priority').value,location:$('location').value.trim(),lat:chosen?.lat??null,lng:chosen?.lng??null});save();closeModal();e.target.reset();chosen=null;toast('NUOVA MISSIONE AGGIUNTA')});
$('mission-list').addEventListener('click',e=>{const c=e.target.closest('[data-complete]'),d=e.target.closest('[data-delete]');if(c){complete(c.dataset.complete);return}if(d){missions=missions.filter(m=>m.id!==d.dataset.delete);save();toast('Missione eliminata');return}const item=e.target.closest('.mission');if(item){const m=missions.find(x=>x.id===item.dataset.id);if(m?.lat!=null)map.flyTo([m.lat,m.lng],13)}});
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));render()});
map=L.map('map',{zoomControl:true,preferCanvas:true}).setView([44.55,10.95],8);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{attribution:'Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics',maxZoom:19}).addTo(map);
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png',{attribution:'© OpenStreetMap © CARTO',maxZoom:19,subdomains:'abcd'}).addTo(map);
L.control.scale({imperial:false}).addTo(map);
map.on('click',e=>{$('coords').textContent=e.latlng.lat.toFixed(3)+', '+e.latlng.lng.toFixed(3);if(placing){placing=false;$('place').textContent='⌖ POSIZIONA SULLA MAPPA';$('place').classList.remove('active');openModal(e.latlng)}});
if('serviceWorker'in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
load();setTimeout(()=>map.invalidateSize(),250);
})();