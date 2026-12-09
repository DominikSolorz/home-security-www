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

## Struktura katalogów — 3 platformy

```text
.
├── index.html                  # strona-hub z linkami do 3 platform
├── strona-www/                 # publiczna strona www (przeglądarka)
│   ├── index.html              # strona główna
│   ├── kamery.html, kontakt.html, konto.html, logowanie.html, ...
│   ├── rodo*.html, regulamin.html, cookies.html
│   └── assets/
│       ├── css/                # style.css, konto-form.css
│       ├── js/                 # konto-form.js
│       └── img/                # logo-dyzur-55.svg, favicon-dyzur-55.svg
├── aplikacja-komputerowa/      # aplikacja na komputer (Windows)
│   ├── panel.html              # opis panelu
│   ├── pulpit-podglad.html     # podgląd panelu
│   ├── assets/
│   │   ├── css/                # panel-projekt.css
│   │   ├── js/                 # panel-projekt.mjs
│   │   └── img/                # panel-przyklad.webp
│   └── windows/
│       └── releases/           # instalator Windows + plik aktualizacji
└── aplikacja-mobilna/          # aplikacja mobilna (telefon)
    ├── index.html              # mobilna strona główna (oparta na strona-www/index.html)
    ├── kamery.html             # mobilny podgląd kamer (oparty na strona-www/kamery.html)
    ├── panel.html              # mobilny panel (oparty na panel.html)
    └── assets/
        ├── css/                # style.css (sekcje mobilne do 600px)
        └── js/                 # app.js (walidacja formularzy + przełączanie kamer)
├── CNAME
├── .nojekyll
├── ads.txt
└── README.md
```

Każda platforma ma własne pliki HTML, CSS i JS w swoim folderze.
Wspólne grafiki (logo, favicon) leżą tylko w `strona-www/assets/img/`
— pozostałe platformy odwołują się do nich ścieżką względną
(`../strona-www/assets/img/...`), bez duplikatów.

## ⚠️ Uwaga — adresy stron się zmieniły

Po tym porządku strony nie leżą już w głównym katalogu, tylko w folderach
platform. Nowe adresy (po zmergowaniu do `main`):

- strona główna: `monitoring.linktalk.cloud/strona-www/`
- kamery: `monitoring.linktalk.cloud/strona-www/kamery.html`
- panel (komputer): `monitoring.linktalk.cloud/aplikacja-komputerowa/panel.html`
- podgląd panelu: `monitoring.linktalk.cloud/aplikacja-komputerowa/pulpit-podglad.html`
- wersja mobilna: `monitoring.linktalk.cloud/aplikacja-mobilna/`

Stare adresy (`monitoring.linktalk.cloud/kamery.html` itd.) przestaną działać.
Strona główna domeny (`monitoring.linktalk.cloud/`) pokazuje teraz hub
z linkami do trzech platform.

## Aktualizacja Windows

Instalator Windows i mechanizm aktualizacji znajdują się
w `aplikacja-komputerowa/windows/releases/`:

- `HOME-SECURITY-Setup-2.0.12.exe` — aktualny instalator (wersja 2.0.12)
- `monitor-2-update.json` — plik aktualizacji wskazujący na aktualny instalator
  (wersja, link, rozmiar w bajtach, SHA-256 i data ważności)

W katalogu trzymany jest wyłącznie najnowszy instalator. Starsze wersje
(2.0.3, 2.0.4) zostały usunięte z bieżącej wersji repozytorium — nadal są
dostępne w historii gita, gdyby potrzebny był powrót do starszej wersji.

Uwaga: `monitor-2-update.json` jest plikiem podpisanym — adres instalatora
w jego środku wskazuje na `.../windows/releases/HOME-SECURITY-Setup-2.0.12.exe`.
Przy wydaniu nowej wersji należy podmienić instalator, wystawić od nowa
podpisany `monitor-2-update.json` (nowa wersja, link, rozmiar i SHA-256)
i usunąć poprzedni instalator z katalogu.

## Wygląd responsywny

- telefon do 600 px: jedna kolumna, duże przyciski dotykowe
- tablet 601–1024 px: dwie kolumny
- komputer od 1025 px: pełny układ, duży ekran od 1440 px
