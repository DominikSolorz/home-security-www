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
 const views=['pulpit','narzedzia','harmonogram','ustawienia-kamery','profil'];
 const keys={'camera':'schedule-camera','repeat':'repeat','startDate':'start-date','startTime':'start-time','endDate':'end-date','endTime':'end-time','zone':'zone'};
 const key='hs.public-panel.schedule.v1';let stream=null,busy=false,active='pulpit',saved=null,theater=false,enteredFullscreen=false,settingsReturn='pulpit';
 function route(name,update=true,focus=true){
   const next=views.includes(name)?name:'pulpit';
   if(next==='ustawienia-kamery'){settingsReturn=active==='ustawienia-kamery'?'pulpit':active;try{camApply(camSaved||camDefaults);camSelectTile('obraz');}catch{}}
   active=next; syncDragExit();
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
 const ctxMenu=$('ctx-menu');
 function closeCtx(){ctxMenu.hidden=true;}
 function openCtx(x,y){
  ctxMenu.hidden=false;
  const w=ctxMenu.offsetWidth||230,h=ctxMenu.offsetHeight||200;
  ctxMenu.style.left=Math.max(8,Math.min(x,window.innerWidth-w-8))+'px';
  ctxMenu.style.top=Math.max(8,Math.min(y,window.innerHeight-h-8))+'px';
  ctxMenu.querySelector('button').focus();
 }
 stage.addEventListener('contextmenu',e=>{e.preventDefault();openCtx(e.clientX,e.clientY);});
 stage.addEventListener('keydown',e=>{if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){e.preventDefault();const r=stage.getBoundingClientRect();openCtx(r.left+r.width/2,r.top+r.height/2);}});
 document.addEventListener('click',e=>{if(!ctxMenu.hidden&&!ctxMenu.contains(e.target))closeCtx();});
 $('stage-settings').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();openCtx(Math.max(8,r.left),r.bottom+8);});
 for(const item of ctxMenu.querySelectorAll('[data-ctx]'))item.addEventListener('click',()=>{
  const action=item.dataset.ctx;closeCtx();
  if(action==='fullscreen'){$('full-camera').click();}
  else if(action==='settings'){route('ustawienia-kamery');}
  else if(action==='sound'){camNotice('Dźwięk: odsłuch nie jest dostępny w tym podglądzie — to przykładowy interfejs.');}
  else if(action==='recording'){camNotice('Nagrywanie: zapis nie jest uruchomiony w tym podglądzie — to przykładowy interfejs.');}
 });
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
 function setTheater(state){theater=state;app.toggleAttribute('data-theater',state);$('exit-theater').hidden=!state;syncDragExit();}
 async function fullscreen(){
  if(document.fullscreenElement)return true;
  try{await app.requestFullscreen();return true;}catch{return false;}
 }
 $('full-app').addEventListener('click',async()=>{if(document.fullscreenElement){await document.exitFullscreen();return;}if(!await fullscreen())camNotice('Przeglądarka nie pozwala teraz włączyć pełnego ekranu programu.');});
 $('full-camera').addEventListener('click',async()=>{setTheater(true);enteredFullscreen=!document.fullscreenElement&&await fullscreen();});
 $('exit-theater').addEventListener('click',async()=>{setTheater(false);if(enteredFullscreen&&document.fullscreenElement)await document.exitFullscreen();enteredFullscreen=false;stage.focus();});
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){setTheater(false);enteredFullscreen=false;}$('full-app').textContent=document.fullscreenElement?'⛶ Tryb okna':'⛶ Pełny ekran programu';});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!ctxMenu.hidden){closeCtx();return;}if(active==='ustawienia-kamery'){camClose();return;}if(active==='harmonogram')route('narzedzia');else if(active==='narzedzia')route('pulpit');else if(active==='profil')route('pulpit');else if(theater)setTheater(false);}});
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
 });
 /* --- Ustawienia kamery (przykładowy interfejs) --- */
 const camDefaults={brightness:50,contrast:50,resolution:'1080p',volume:70,noise:'on',mic:'muted',recmode:'ciagly',recquality:'wysoka',sensitivity:60,zone:'caly',alerts:'on',push:'on',email:'off',sms:'off',dhcp:'on',port:'554'};
 const camKey='hs.public-panel.camsettings.v1';
 const camFields={brightness:'set-brightness',contrast:'set-contrast',resolution:'set-resolution',volume:'set-volume',noise:'set-noise',mic:'set-mic',recmode:'set-recmode',recquality:'set-recquality',sensitivity:'set-sensitivity',zone:'set-zone',alerts:'set-alerts',push:'set-push',email:'set-email',sms:'set-sms',dhcp:'set-dhcp',port:'set-port'};
 let camSaved=null;
 try{camSaved=JSON.parse(localStorage.getItem(camKey));}catch{}
 if(!camSaved||typeof camSaved!=='object')camSaved=null;
 function camValues(){const v={};for(const [k,id] of Object.entries(camFields))v[k]=$(id).value;return v;}
 function camApply(v){for(const [k,id] of Object.entries(camFields)){const el=$(id);if(el)el.value=v[k]??camDefaults[k];}for(const id of ['set-brightness','set-contrast','set-volume','set-sensitivity']){const o=$(id+'-v');if(o)o.textContent=$(id).value;}}
 const camTiles={obraz:['Obraz','Jakość, rozdzielczość, ekspozycja i balans bieli.'],dzwiek:['Dźwięk','Mikrofon, głośność, wykrywanie audio i filtr szumu.'],nagrywanie:['Nagrywanie','Zapis ciągły, harmonogram i przepustowość nagrania.'],ruch:['Wykrywanie ruchu','Strefy detekcji, czułość i alerty ruchu w obrazie.'],powiadomienia:['Powiadomienia','Push, e-mail, SMS oraz powiadomienia systemowe.'],siec:['Sieć','Połączenie, DHCP, porty i diagnostyka sieci.']};
 function camSelectTile(name){
  for(const btn of document.querySelectorAll('[data-cam-tile]'))btn.setAttribute('aria-pressed',String(btn.dataset.camTile===name));
  for(const pane of document.querySelectorAll('.cam-pane'))pane.hidden=pane.dataset.pane!==name;
  $('cam-detail-title').textContent=camTiles[name][0];
  $('cam-detail-desc').textContent=camTiles[name][1];
 }
 for(const btn of document.querySelectorAll('[data-cam-tile]'))btn.addEventListener('click',()=>camSelectTile(btn.dataset.camTile));
 for(const id of ['set-brightness','set-contrast','set-volume','set-sensitivity'])$(id).addEventListener('input',()=>{$(id+'-v').textContent=$(id).value;});
 function camClose(){route(settingsReturn);}
 $('cam-settings-back').addEventListener('click',camClose);
 $('cam-settings-close').addEventListener('click',camClose);
 const camStatus=$('cam-save-status');
 $('cam-save').addEventListener('click',()=>{try{localStorage.setItem(camKey,JSON.stringify(camValues()));camSaved=camValues();camStatus.textContent='Zmiany zapisane w tej przeglądarce. Prawdziwa kamera się nie zmieniła.';}catch{camStatus.textContent='Przeglądarka nie pozwala zapisać zmian.';}});
 $('cam-undo').addEventListener('click',()=>{camApply(camSaved||camDefaults);camStatus.textContent='Cofnięto zmiany — przywrócono ostatnio zapisane ustawienia.';});
 $('cam-reset').addEventListener('click',()=>{camApply(camDefaults);camStatus.textContent='Przywrócono ustawienia domyślne. Kliknij „Zapisz zmiany”, aby je zatwierdzić.';});
 $('cam-diag').addEventListener('click',()=>{$('cam-net-status').textContent='Diagnostyka: połączenie przykładowe — brak prawdziwej kamery. Sprawdź aplikację Windows.';});
 camApply(camSaved||camDefaults);camSelectTile('obraz');
 /* --- Przeciągany przycisk wyjścia --- */
 const dragExit=$('drag-exit');
 const dragKey='hs.public-panel.exitbtn.v1';
 let dragPos=null;
 try{dragPos=JSON.parse(localStorage.getItem(dragKey));}catch{}
 function dragPlace(){
  const w=dragExit.offsetWidth||200,h=dragExit.offsetHeight||44;
  const left=dragPos&&Number.isFinite(dragPos.left)?Math.max(8,Math.min(dragPos.left,window.innerWidth-w-8)):window.innerWidth-w-16;
  const top=dragPos&&Number.isFinite(dragPos.top)?Math.max(8,Math.min(dragPos.top,window.innerHeight-h-8)):16;
  dragExit.style.left=left+'px';dragExit.style.top=top+'px';
 }
 function dragLabel(){return active==='ustawienia-kamery'?'← Powrót do kamer':'Wyjdź z pełnego ekranu';}
 function syncDragExit(){
  const show=theater||active==='ustawienia-kamery';
  dragExit.hidden=!show;
  if(show){dragExit.querySelector('span').textContent=dragLabel();dragPlace();}
 }
 function exitCurrent(){
  if(active==='ustawienia-kamery')camClose();
  else if(theater){setTheater(false);if(enteredFullscreen&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});enteredFullscreen=false;stage.focus();}
 }
 let drag=null;
 dragExit.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,left:dragExit.offsetLeft,top:dragExit.offsetTop,moved:false};dragExit.setPointerCapture(e.pointerId);});
 dragExit.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;
  dragExit.style.left=Math.max(8,Math.min(drag.left+dx,window.innerWidth-dragExit.offsetWidth-8))+'px';
  dragExit.style.top=Math.max(8,Math.min(drag.top+dy,window.innerHeight-dragExit.offsetHeight-8))+'px';
 });
 dragExit.addEventListener('pointerup',()=>{
  if(!drag)return;
  const wasDrag=drag.moved;drag=null;
  try{localStorage.setItem(dragKey,JSON.stringify({left:dragExit.offsetLeft,top:dragExit.offsetTop}));}catch{}
  if(!wasDrag)exitCurrent();
 });
 window.addEventListener('resize',()=>{if(!dragExit.hidden)dragPlace();});
 /* --- Mój profil: zdjęcie w kole awatara --- */
 /* Imię i nazwisko nie są wpisane na sztywno: biorą się z konta użytkownika
    (tu: z tej przeglądarki), a inicjały w kole z wpisanego imienia i nazwiska.
    Bez imienia pokazywany jest neutralny znak „?”. Zdjęcie w kole wypełnia
    całe koło (przycięte do koła); podgląd nowego zdjęcia jest powyżej koła.
    Wszystko zapisuje się tylko lokalnie — wymaga osobnej integracji z kontem. */
 const pcAvatarKey='hs-profil-avatar', pcNameKey='hs-profil-name';
 const pcAvatarBtn=$('pcAvatarBtn'), pcAvatarImg=$('pcAvatarImg'), pcAvatarInitials=$('pcAvatarInitials'),
  pcAvatarPreview=$('pcAvatarPreview'), pcAvatarPreviewImg=$('pcAvatarPreviewImg'),
  pcAvatarInput=$('pcAvatarInput'), pcAvatarChangeBtn=$('pcAvatarChangeBtn'),
  pcAvatarRemoveBtn=$('pcAvatarRemoveBtn'), pcAvatarSaveBtn=$('pcAvatarSaveBtn'),
  pcAvatarStatus=$('pcAvatarStatus'), pcAvatarNote=$('pcAvatarPlaceholderNote'),
  pcNameInput=$('pcProfileName'), pcNameHeading=$('pcProfileNameHeading');
 let pcPending=null, pcHasPending=false, pcHasPendingName=false;
 function pcInitialsFromName(name){const parts=String(name||'').trim().split(/\s+/).filter(Boolean);if(!parts.length)return '?';return (parts[0].charAt(0)+(parts[1]?parts[1].charAt(0):'')).toUpperCase();}
 function pcUpdateNameUI(){const name=pcNameInput?pcNameInput.value.trim():'';if(pcNameHeading)pcNameHeading.textContent=name||'Użytkownik';if(pcAvatarInitials)pcAvatarInitials.textContent=pcInitialsFromName(name);}
 function pcShowPhoto(url){pcAvatarImg.src=url;pcAvatarImg.hidden=false;pcAvatarInitials.hidden=true;if(pcAvatarNote)pcAvatarNote.hidden=true;}
 function pcShowInitials(){pcAvatarImg.removeAttribute('src');pcAvatarImg.hidden=true;pcAvatarInitials.hidden=false;if(pcAvatarNote)pcAvatarNote.hidden=false;}
 function pcShowPreview(url){if(!pcAvatarPreview||!pcAvatarPreviewImg)return;pcAvatarPreviewImg.src=url;pcAvatarPreview.hidden=false;}
 function pcHidePreview(){if(!pcAvatarPreview||!pcAvatarPreviewImg)return;pcAvatarPreviewImg.removeAttribute('src');pcAvatarPreview.hidden=true;}
 function pcSetStatus(text){if(pcAvatarStatus)pcAvatarStatus.textContent=text;}
 function pcCropSquare(img){const side=Math.min(img.naturalWidth,img.naturalHeight);const sx=Math.floor((img.naturalWidth-side)/2);const sy=Math.floor((img.naturalHeight-side)/2);const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');x.drawImage(img,sx,sy,side,side,0,0,256,256);return c.toDataURL('image/jpeg',0.9);}
 if(pcAvatarBtn){
  pcAvatarImg.addEventListener('error',()=>pcShowInitials());
  const pcOpenPicker=()=>pcAvatarInput.click();
  pcAvatarBtn.addEventListener('click',pcOpenPicker);
  if(pcAvatarChangeBtn)pcAvatarChangeBtn.addEventListener('click',pcOpenPicker);
  pcAvatarInput.addEventListener('change',()=>{
   const file=pcAvatarInput.files&&pcAvatarInput.files[0];pcAvatarInput.value='';
   if(!file)return;
   if(!file.type||file.type.indexOf('image/')!==0){pcSetStatus('Wybierz plik ze zdjęciem (np. JPG albo PNG).');return;}
   if(file.size>5*1024*1024){pcSetStatus('Zdjęcie jest za duże — wybierz plik do 5 MB.');return;}
   const reader=new FileReader();
   reader.onload=()=>{const img=new Image();img.onload=()=>{pcPending=pcCropSquare(img);pcHasPending=true;pcShowPreview(pcPending);if(pcAvatarSaveBtn)pcAvatarSaveBtn.disabled=false;pcSetStatus('Podgląd nowego zdjęcia jest powyżej — kliknij „Zapisz zmiany”, aby je zachować.');};img.onerror=()=>pcSetStatus('Nie udało się wczytać tego zdjęcia — wybierz inny plik.');img.src=reader.result;};
   reader.onerror=()=>pcSetStatus('Nie udało się wczytać tego zdjęcia — wybierz inny plik.');
   reader.readAsDataURL(file);
  });
  if(pcAvatarRemoveBtn)pcAvatarRemoveBtn.addEventListener('click',()=>{pcPending=null;pcHasPending=true;pcHidePreview();if(pcAvatarSaveBtn)pcAvatarSaveBtn.disabled=false;pcSetStatus('Zdjęcie zostanie usunięte — wrócą inicjały. Kliknij „Zapisz zmiany”.');});
  if(pcNameInput)pcNameInput.addEventListener('input',()=>{pcUpdateNameUI();pcHasPendingName=true;if(pcAvatarSaveBtn)pcAvatarSaveBtn.disabled=false;});
  if(pcAvatarSaveBtn)pcAvatarSaveBtn.addEventListener('click',()=>{
   if(!pcHasPending&&!pcHasPendingName)return;
   try{
    if(pcHasPending){if(pcPending){localStorage.setItem(pcAvatarKey,pcPending);pcShowPhoto(pcPending);}else{localStorage.setItem(pcAvatarKey,'');pcShowInitials();}}
    if(pcHasPendingName&&pcNameInput)localStorage.setItem(pcNameKey,pcNameInput.value.trim());
    pcSetStatus('Zapisano — zmiany są zapisane tylko w tej przeglądarce. Zapis na koncie wymaga osobnej integracji.');
   }catch{pcSetStatus('Nie udało się zapisać zmian w tej przeglądarce — spróbuj mniejszy plik.');return;}
   pcHidePreview();pcHasPending=false;pcHasPendingName=false;pcAvatarSaveBtn.disabled=true;
  });
  try{const n=localStorage.getItem(pcNameKey);if(n&&pcNameInput)pcNameInput.value=n;}catch{}
  pcUpdateNameUI();
  try{
   const a=localStorage.getItem(pcAvatarKey);
   if(a)pcShowPhoto(a);
   else if(a==='')pcShowInitials();
   else{pcAvatarInitials.hidden=true;if(pcAvatarNote)pcAvatarNote.hidden=true;}
  }catch{pcAvatarInitials.hidden=true;if(pcAvatarNote)pcAvatarNote.hidden=true;}
 }
summary();route(location.hash.slice(1),false,false);sync();
}
