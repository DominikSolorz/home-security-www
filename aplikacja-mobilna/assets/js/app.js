/* Aplikacja mobilna — app.js
   Oparty na: strona-www/assets/js/konto-form.js (walidacja formularzy, bez zmian)
   oraz na logice przelaczania kamer/widokow z panel-projekt.mjs
   (zaadaptowana z modulu ES na zwykly skrypt: przelaczanie kamer i pelny ekran).
   Nawigacja dotykowa: duze przyciski, pasek "Wersja mobilna" na gorze. */
'use strict';
for(const form of document.querySelectorAll('form[data-hs-public-example]')){
  form.addEventListener('submit',e=>e.preventDefault());
  const inputs=[...form.querySelectorAll('[data-hs-field]')];
  const status=form.querySelector('[data-hs-status]');
  const check=form.querySelector('[data-hs-check]');
  const setError=(el,message)=>{
    const target=form.querySelector('#'+el.id+'-error');
    target.hidden=!message;
    target.querySelector('[data-hs-message]').textContent=message;
    if(message) el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');
  };
  const error=el=>{
    if(el.required&&!(el.type==='checkbox'?el.checked:el.value.trim()))return el.type==='checkbox'?'Zaznacz, że przeczytałeś informację o danych.':'Wypełnij to pole.';
    if(el.dataset.hsField==='email'&&el.value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()))return 'Wpisz poprawny adres e-mail, np. nazwa@domena.pl.';
    if(el.dataset.hsField==='phone'&&el.value.trim()&&!/^\+?[0-9]{7,15}$/.test(el.value.replace(/[\s().-]/g,'')))return 'Wpisz poprawny numer telefonu lub pozostaw to pole puste.';
    if(el.dataset.hsField==='password'&&el.minLength===15&&el.value.length<15)return 'Hasło musi mieć co najmniej 15 znaków.';
    if(el.dataset.hsField==='repeat'&&el.value!==form.querySelector('[data-hs-field=password]').value)return 'Oba hasła muszą być takie same.';
    return '';
  };
  for(const el of inputs){
    el.addEventListener('blur',()=>{if(el.value&&el.type!=='checkbox')setError(el,error(el));});
    el.addEventListener('input',()=>{
      if(el.hasAttribute('aria-invalid'))setError(el,error(el));
      const repeat=form.querySelector('[data-hs-field=repeat]');
      if(el.dataset.hsField==='password'&&repeat?.value)setError(repeat,error(repeat));
    });
  }
  const pass=form.querySelector('[data-hs-field="password"]');
  const again=form.querySelector('[data-hs-field="repeat"]');
  function updatePasswordMeters(){
    if(!pass||!again)return;
    const length=pass.value.length>=15,nonblank=Boolean(pass.value.trim()),limit=pass.value.length<=128;
    const valid=length&&nonblank&&limit;
    const match=Boolean(again.value)&&again.value===pass.value;
    for(const [input,key,label,ok,checks] of [[pass,'password','Hasło',valid,{length,nonblank,limit}],[again,'repeat','Powtórz hasło',valid&&match,{match,strong:valid}]]){
      const summary=form.querySelector('[data-hs-password-meter="'+key+'"]');
      const state=input.value?(ok?'valid':'invalid'):'idle';
      const desc=state==='valid'?', wszystkie warunki spełnione':state==='invalid'?', nie wszystkie warunki spełnione':'';
      if(summary.dataset.state!==state){
        summary.dataset.state=state;
        summary.textContent=state==='idle'?'?':ok?'✓':'×';
        summary.setAttribute('aria-label','Pomoc dla pola: '+label+desc);
      }
      for(const rule of summary.parentElement.querySelectorAll('[data-hs-meter-rule]')){
        const met=checks[rule.dataset.hsMeterRule];
        const current=input.value?(met?'valid':'invalid'):'idle';
        rule.dataset.state=current;
        rule.querySelector('[data-hs-rule-symbol]').textContent=current==='idle'?'–':met?'✓':'×';
        rule.querySelector('[data-hs-rule-status]').textContent=current==='idle'?', jeszcze niesprawdzony':met?', warunek spełniony':', warunek niespełniony';
      }
    }
  }
  for(const field of [pass,again])if(field){
    field.addEventListener('input',updatePasswordMeters);
    field.addEventListener('change',updatePasswordMeters);
    field.addEventListener('focus',updatePasswordMeters);
  }
  for(const toggle of form.querySelectorAll('[data-hs-password-meter]')){
    const rules=toggle.parentElement.querySelector('[data-hs-rules-pop]');
    toggle.addEventListener('click',()=>{
      rules.hidden=!rules.hidden;
      toggle.setAttribute('aria-expanded',String(!rules.hidden));
    });
    toggle.parentElement.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!rules.hidden){rules.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus();}
    });
  }
  window.addEventListener('pageshow',updatePasswordMeters);
  updatePasswordMeters();
  check.disabled=false;
  check.addEventListener('click',()=>{
    let first=null;
    for(const el of inputs){const msg=error(el);setError(el,msg);if(msg&&!first)first=el;}
    status.textContent=first?'Sprawdź zaznaczone pola.':(form.dataset.hsPublicExample==='register'?'Dane są poprawne. Rejestracja nie jest jeszcze aktywna; nic nie zostało wysłane.':form.dataset.hsPublicExample==='login'?'Dane są poprawne. Logowanie nie jest jeszcze aktywne; nic nie zostało wysłane.':'Pola są poprawne. Nic nie zostało wysłane.');
    if(first)first.focus();
  });
}
/* --- Aplikacja mobilna: menu profilu (Wyloguj się / Strona główna) --- */
const profileBtn = document.querySelector('[data-profile-btn]');
const profileMenu = document.querySelector('[data-profile-menu]');
if (profileBtn && profileMenu) {
  profileBtn.addEventListener('click', () => {
    const open = profileMenu.hidden;
    profileMenu.hidden = !open;
    profileBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    if (!profileMenu.hidden && !e.target.closest('[data-profile-menu]') && !e.target.closest('[data-profile-btn]')) {
      profileMenu.hidden = true;
      profileBtn.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !profileMenu.hidden) {
      profileMenu.hidden = true;
      profileBtn.setAttribute('aria-expanded', 'false');
      profileBtn.focus();
    }
  });
}

/* --- Aplikacja mobilna: lista kamer ze stanami --- */
const frame = document.querySelector('#app-camera-frame');
const camName = document.querySelector('[data-camera-name]');
const camNote = document.querySelector('[data-camera-status-note]');
const camButtons = [...document.querySelectorAll('.cam-item[data-camera]')];
function statusText(status) {
  if (status === 'online') return 'Kamera online. Obraz to przykład — ta strona nie pokazuje transmisji z kamer ani prywatnych nagrań.';
  if (status === 'offline') return 'Kamera offline — podgląd niedostępny. Sprawdź, czy komputer z aplikacją Windows jest włączony.';
  return 'Brak dostępu do tej kamery. Poproś właściciela o udostępnienie podglądu.';
}
for (const btn of camButtons) {
  btn.addEventListener('click', () => {
    const status = btn.dataset.cameraStatus;
    for (const b of camButtons) b.setAttribute('aria-pressed', String(b === btn));
    if (camName) camName.textContent = btn.dataset.cameraLabel;
    if (camNote) camNote.textContent = statusText(status);
    if (frame && status === 'online') {
      frame.dataset.cameraView = btn.dataset.camera;
      frame.setAttribute('aria-label', 'Przykładowy kadr: ' + btn.dataset.cameraLabel);
    }
  });
}

/* --- Aplikacja mobilna: odsłuch (przykład, bez prawdziwego dźwięku) --- */
const listenBtn = document.querySelector('[data-listen]');
if (listenBtn) listenBtn.addEventListener('click', () => {
  const on = listenBtn.getAttribute('aria-pressed') === 'true';
  listenBtn.setAttribute('aria-pressed', String(!on));
  listenBtn.textContent = on ? 'Włącz odsłuch' : 'Wyłącz odsłuch';
  if (camNote) camNote.textContent = on
    ? 'Odsłuch wyłączony.'
    : 'Odsłuch (przykład) włączony. Dźwięk z tej kamery nie jest dostępny w podglądzie WWW — mikrofon ustawia właściciel w Windows.';
});

/* --- Aplikacja mobilna: pełny ekran podglądu --- */
const fsBtn = document.querySelector('[data-fullscreen]');
if (fsBtn) fsBtn.addEventListener('click', () => {
  const stage = document.querySelector('[data-camera-stage]') || document.documentElement;
  if (document.fullscreenElement) document.exitFullscreen();
  else if (stage.requestFullscreen) stage.requestFullscreen();
});

/* --- Aplikacja mobilna: opcje osi czasu --- */
const axisCheck = document.querySelector('[data-axis-check]');
if (axisCheck) axisCheck.addEventListener('click', () => {
  const range = document.querySelector('[data-axis-range]');
  const status = document.querySelector('[data-axis-status]');
  const minutes = range ? range.value : '15';
  if (status) status.textContent = 'Przykładowy zakres: ostatnie ' + minutes + ' minut. To tylko przykład — bez prawdziwych nagrań.';
});
