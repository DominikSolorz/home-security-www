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
  check.disabled=false;
  check.addEventListener('click',()=>{
    let first=null;
    for(const el of inputs){const msg=error(el);setError(el,msg);if(msg&&!first)first=el;}
    status.textContent=first?'Sprawdź zaznaczone pola.':'Pola są poprawne. Nic nie zostało wysłane.';
    if(first)first.focus();
  });
}