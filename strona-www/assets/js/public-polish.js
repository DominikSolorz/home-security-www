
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
