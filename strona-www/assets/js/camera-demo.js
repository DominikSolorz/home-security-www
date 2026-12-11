(() => {
  const panel = document.querySelector('.camera-demo');
  const controls = panel.querySelector('#camera-demo-controls');
  const camera = panel.querySelector('#camera-demo-channel');
  const slider = panel.querySelector('#camera-demo-time');
  const frame = panel.querySelector('#camera-demo-frame');
  const caption = panel.querySelector('#camera-demo-caption');
  const hour = panel.querySelector('#camera-demo-hour');
  const hours = ['22:00','22:15','22:30','22:45'];
  const descriptions = [
    ['Puste wejście','Osoba podchodzi do drzwi','Osoba zatrzymuje się przy drzwiach','Osoba odchodzi od wejścia'],
    ['Pusta ścieżka w ogrodzie','Osoba przechodzi przez ogród','Osoba na oświetlonej ścieżce','Oświetlona ścieżka jest pusta'],
    ['Pusty podjazd','Samochód i osoba przy garażu','Światła samochodu padają na bramę','Osoba odchodzi wzdłuż garażu'],
    ['Pusty salon','Osoba przechodzi przez salon','Zapalona lampa, osoba przy oknie','Salon jest pusty, a lampa świeci']
  ];
  function update() {
    const row = camera.selectedIndex;
    const column = slider.valueAsNumber;
    const time = hours[column], detail = descriptions[row][column];
    const label = camera.options[row].textContent;
    frame.style.backgroundPosition = (column * 100 / 3) + '% ' + (row * 100 / 3) + '%';
    frame.setAttribute('aria-label', label + ', ' + time + ': ' + detail + '. Ilustracja.');
    caption.textContent = label + ' · ' + time + ' · ' + detail;
    hour.value = time;
    slider.setAttribute('aria-valuetext', time + ', ' + detail);
  }
  slider.addEventListener('input', update);
  camera.addEventListener('change', update);
  update();
  controls.hidden = false;
})();