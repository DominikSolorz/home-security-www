export const valueLists={repeat:new Set(['once','daily']),zone:new Set(['Europe/Warsaw','UTC']),camera:new Set(['wejscie','lokalna'])};
export function validDate(value){ if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false; const stamp=new Date(value+'T00:00:00Z'); return Number.isFinite(stamp.getTime())&&stamp.toISOString().slice(0,10)===value; }
export function verifyRule(rule){
 if(!rule||!valueLists.camera.has(rule.camera)||!valueLists.repeat.has(rule.repeat)||!valueLists.zone.has(rule.zone))return 'Wybierz kamerę, powtarzanie i strefę czasową.';
 if(!validDate(rule.startDate)||!validDate(rule.endDate))return 'Wpisz poprawną datę rozpoczęcia i zakończenia.';
 if(![rule.startTime,rule.endTime].every(v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v)))return 'Wpisz obie godziny w formacie 24-godzinnym.';
 if(rule.startDate+'T'+rule.startTime>=rule.endDate+'T'+rule.endTime)return 'Zakończenie musi wypadać później niż rozpoczęcie.';
 return null;
}
export function localDay(offset=0,now=new Date()){
 const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset);
 return [String(date.getFullYear()).padStart(4,'0'),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
if(typeof document!=='undefined')init();
function init(){
 const $=id=>document.getElementById(id);
 const app=$('app'),stage=$('camera-stage'),video=$('local-video'),sample=$('sample');
 const buttons={start:$('start'),stop:$('stop'),restart:$('restart')};
 const views=['pulpit','narzedzia','harmonogram'];
 const keys={'camera':'schedule-camera','repeat':'repeat','startDate':'start-date','startTime':'start-time','endDate':'end-date','endTime':'end-time','zone':'zone'};
 const key='hs.public-panel.schedule.v1';let stream=null,busy=false,active='pulpit',saved=null,theater=false,enteredFullscreen=false;
 function route(name,update=true,focus=true){
   const next=views.includes(name)?name:'pulpit'; active=next;
   if(next!=='pulpit')setTheater(false);
   for(const v of views)$('view-'+v).hidden=v!==next;
   if(next==='narzedzia')$('tool-feedback').textContent='';
   if(update && location.hash!=='#'+next)history.pushState(null,'','#'+next);
   if(focus){$('heading-'+next).focus({preventScroll:true});window.scrollTo(0,0);}
 }
 window.addEventListener('hashchange',()=>route(location.hash.slice(1),false));
 window.addEventListener('popstate',()=>{if((location.hash.slice(1)||'pulpit')!==active)route(location.hash.slice(1),false);});
 for(const node of document.querySelectorAll('[data-view-target]'))node.addEventListener('click',()=>route(node.dataset.viewTarget));
 for(const node of document.querySelectorAll('[data-inactive-tool]'))node.addEventListener('click',()=>{$('tool-feedback').textContent=node.dataset.inactiveTool+': ten widok nie jest jeszcze dostępny w podglądzie panelu.'; $('tool-feedback').scrollIntoView({block:'nearest'});});
 stage.addEventListener('contextmenu',e=>{e.preventDefault();route('narzedzia');});
 stage.addEventListener('keydown',e=>{if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){e.preventDefault();route('narzedzia');}});
 const camNotice=message=>{$('camera-note').textContent=message;};
 function sync(){
  const local=Boolean(stream);
  buttons.start.disabled=busy||local;buttons.stop.disabled=busy||!local;buttons.restart.disabled=busy||!local;
  video.hidden=!local;sample.hidden=local;
  $('camera-badge').textContent=local?'Kamera tego urządzenia · tylko lokalnie':'Przykładowy kadr';
  $('camera-label').textContent=local?'Kamera lokalna':'Wejście';
 }
 function stopStream(){
  if(!stream)return;
  const previous=stream;stream=null;
  for(const track of previous.getTracks())track.stop();
  video.srcObject=null;sync();
 }
 async function startStream(restart=false){
  if(busy||(!restart&&stream))return;
  if(!navigator.mediaDevices?.getUserMedia){camNotice('Przeglądarka nie udostępnia lokalnego podglądu kamery.');return;}
  if(restart)stopStream();
  busy=true;sync();
  let obtained=null;
  try{
    obtained=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
    for(const track of obtained.getVideoTracks())track.addEventListener('ended',()=>{if(stream===obtained){stopStream();camNotice('Kamera się odłączyła. Kliknij Start, aby spróbować ponownie.');}});
    video.srcObject=obtained;await video.play();stream=obtained;
    $('schedule-camera').querySelector('[value="lokalna"]').disabled=false;
    camNotice('Kamera tego urządzenia. Obraz jest lokalny: nie jest przesyłany ani nagrywany.');
  }catch(e){
   if(obtained)for(const track of obtained.getTracks())track.stop();
   video.srcObject=null;stream=null;
   camNotice(e?.name==='NotAllowedError'?'Brak zgody na kamerę. Przykładowy obraz zostaje na ekranie.':'Nie udało się otworzyć tej kamery. Przykładowy obraz zostaje na ekranie.');
  }finally{busy=false;sync();}
 }
 buttons.start.addEventListener('click',()=>startStream());buttons.stop.addEventListener('click',()=>{stopStream();camNotice('Lokalna kamera zatrzymana. Na ekranie jest przykładowy kadr.');});buttons.restart.addEventListener('click',()=>startStream(true));
 window.addEventListener('pagehide',stopStream);window.addEventListener('beforeunload',stopStream);
 function setTheater(state){theater=state;app.toggleAttribute('data-theater',state);$('exit-theater').hidden=!state;}
 async function fullscreen(){
  if(document.fullscreenElement)return true;
  try{await app.requestFullscreen();return true;}catch{return false;}
 }
 $('full-app').addEventListener('click',async()=>{if(document.fullscreenElement){await document.exitFullscreen();return;}if(!await fullscreen())camNotice('Przeglądarka nie pozwala teraz włączyć pełnego ekranu programu.');});
 $('full-camera').addEventListener('click',async()=>{setTheater(true);enteredFullscreen=!document.fullscreenElement&&await fullscreen();});
 $('exit-theater').addEventListener('click',async()=>{setTheater(false);if(enteredFullscreen&&document.fullscreenElement)await document.exitFullscreen();enteredFullscreen=false;stage.focus();});
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){setTheater(false);enteredFullscreen=false;}$('full-app').textContent=document.fullscreenElement?'⛶ Tryb okna':'⛶ Pełny ekran programu';});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(active==='harmonogram')route('narzedzia');else if(active==='narzedzia')route('pulpit');else if(theater)setTheater(false);}});
 const values=()=>Object.fromEntries(Object.entries(keys).map(([name,id])=>[name,$(id).value]));
 const fmt=d=>d.split('-').reverse().join('.');
 const labelCamera=v=>v==='lokalna'?'Kamera lokalna':'Wejście';
 const labelZone=v=>v==='UTC'?'UTC':'Europa / Warszawa';
 function summary(){
   const v=values();
   $('summary-camera').textContent=labelCamera(v.camera);$('summary-repeat').textContent=v.repeat==='daily'?'Codziennie':'Jednorazowo';$('summary-zone').textContent=labelZone(v.zone);
   $('summary-range').textContent=verifyRule(v)?'Ustaw poprawną datę i godziny.':fmt(v.startDate)+' '+v.startTime+' → '+fmt(v.endDate)+' '+v.endTime;
 }
 try{saved=JSON.parse(localStorage.getItem(key));}catch{}
 if(saved&&!verifyRule(saved)){
   if(saved.camera==='lokalna')$('schedule-camera').querySelector('[value="lokalna"]').disabled=false;
   for(const [name,id] of Object.entries(keys))$(id).value=saved[name];
 }else{$('start-date').value=localDay();$('end-date').value=localDay(1);}
 for(const id of Object.values(keys))$(id).addEventListener('input',summary);
 $('schedule-form').addEventListener('submit',e=>{
   e.preventDefault();const rule=values(),error=verifyRule(rule),status=$('save-status');
   status.toggleAttribute('data-error',Boolean(error));
   if(error){status.textContent=error;return;}
   try{localStorage.setItem(key,JSON.stringify(rule));status.textContent='Plan zapisany w tej przeglądarce. Nagrywanie nie zostało uruchomione.';}
   catch{status.setAttribute('data-error','');status.textContent='Przeglądarka nie pozwala zapisać planu. Zmiany nie zapisano.';}
 });summary();route(location.hash.slice(1),false,false);sync();
}
