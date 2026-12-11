
(() => {
  const anchors=new Map([
    ['o-systemie','./o-home-security.html'],['uklad','#funkcje'],['kamery','./kamery.html'],['nagrania','./nagrania.html'],
    ['dostep','./konto.html'],['kontakt','./kontakt.html'],['faq','./pytania.html'],['logowanie','./logowanie.html'],
    ['rejestracja','./rejestracja.html'],['regulamin','./regulamin.html'],['prywatnosc','./rodo.html'],
    ['rodo-klient','./rodo-klient.html'],['rodo-zaproszenie','./rodo-zaproszenie.html'],['rodo-obsluga','./rodo-obsluga.html']
  ]);
  const restore=()=>{
    const target=anchors.get(location.hash.slice(1));
    if(target)location.replace(target);
  };
  addEventListener('hashchange',restore);
  restore();
})();

(() => {
  const panel=document.querySelector('.camera-demo');
  if(!panel)return;
  const frame=panel.querySelector('.demo-image'), label=document.getElementById('demo-camera-name');
  const index=frame?.querySelector('span'), group=panel.querySelector('.demo-views');
  if(!frame||!label||!index||!group)return;
  const buttons=[...group.querySelectorAll('button[data-demo-view]')];
  const sample=new Map([
    ['wejscie',['Wejście główne','wejście do domu','01']],
    ['ogrod',['Ogród','ogród','02']],
    ['garaz',['Garaż','podjazd przed garażem','03']],
    ['salon',['Salon','salon','04']]
  ]);
  let flash=0;
  group.hidden=false;
  for(const button of buttons)button.addEventListener('click',()=>{
    const chosen=button.dataset.demoView;
    if(chosen===frame.dataset.view||!sample.has(chosen))return;
    const [name,subject,num]=sample.get(chosen);
    frame.dataset.view=chosen;
    frame.dataset.flash=(++flash%2===0?'a':'b');
    label.textContent=name;
    index.textContent='KAMERA '+num;
    frame.setAttribute('aria-label','Przykładowy kadr: '+subject);
    for(const entry of buttons)entry.setAttribute('aria-pressed',String(entry===button));
  });
})();
