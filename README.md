# Home Security WWW

Publiczna strona projektu Home Security — monitoring pomieszczeń: podgląd kamer,
nagrania i zdarzenia oraz zarządzanie dostępem w jednym panelu.

Repozytorium zawiera wyłącznie statyczne pliki WWW, bez zaplecza, poświadczeń
i nagrań. Zmiany w źródłowym projekcie nie publikują się automatycznie.

## Publikowanie

Strona jest publikowana przez GitHub Pages z brancha `main`.

- Domena: `monitoring.linktalk.cloud` (plik `CNAME` w głównym katalogu)
- Plik `.nojekyll` wyłącza przetwarzanie Jekyll na GitHub Pages
- `ads.txt` to rekord sprzedawcy Google AdSense dla tej witryny

## Struktura katalogów

```text
.
├── index.html            # strona główna
├── *.html                # pozostałe strony (kamery, konto, logowanie,
│                         # rejestracja, panel, dokumenty RODO, cookies, …)
├── assets/
│   ├── css/              # style.css, konto-form.css, panel-projekt.css
│   ├── js/               # konto-form.js, panel-projekt.mjs
│   └── img/              # logo-dyzur-55.svg, favicon-dyzur-55.svg,
│                         # panel-przyklad.webp
├── windows/
│   └── releases/         # instalator Windows + plik aktualizacji
├── CNAME
├── .nojekyll
├── ads.txt
└── README.md
```

Strony HTML leżą w głównym katalogu, żeby ich adresy URL się nie zmieniały
(np. `monitoring.linktalk.cloud/kamery.html`).

## Aktualizacja Windows

Instalator Windows i mechanizm aktualizacji znajdują się w `windows/releases/`:

- `HOME-SECURITY-Setup-2.0.12.exe` — aktualny instalator (wersja 2.0.12)
- `monitor-2-update.json` — plik aktualizacji wskazujący na aktualny instalator
  (wersja, link, rozmiar w bajtach, SHA-256 i data ważności)

W katalogu trzymany jest wyłącznie najnowszy instalator. Starsze wersje
(2.0.3, 2.0.4) zostały usunięte z bieżącej wersji repozytorium — nadal są
dostępne w historii gita, gdyby potrzebny był powrót do starszej wersji.

Przy wydaniu nowej wersji należy podmienić instalator, zaktualizować
`monitor-2-update.json` (nowa wersja, link, rozmiar i SHA-256) i usunąć
poprzedni instalator z katalogu.
