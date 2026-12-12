# Home Security WWW

Publiczna strona informacyjna Home Security. Prywatne konta, nagrania i poświadczenia nie należą do tego repozytorium.

## Adresy

- `https://monitoring.linktalk.cloud/` prowadzi od razu do właściwej strony `/strona-www/`. Ta sama strona działa na komputerze, tablecie i telefonie.
- `https://monitoring.linktalk.cloud/aplikacja-komputerowa/` to publiczna strona pobrania programu Windows. `panel.html` i `pulpit-podglad.html` to opis, a nie zalogowany program.
- `https://konto.linktalk.cloud/logowanie` to rzeczywiste logowanie. Profil i dane są w serwisie kont, nie na GitHub Pages.
- Folder `aplikacja-mobilna/` zachowuje wcześniejsze przykładowe widoki. Nie jest instalatorem ani prywatnym podglądem.

## Stałe ścieżki

- `strona-www/` – publiczne podstrony, pomoc, dokumenty i wspólne zasoby.
- `aplikacja-komputerowa/` – publiczna strona programu i przykładowe widoki, bez kodu zainstalowanego programu.
- `windows/releases/` – publiczny instalator 2.0.12 i manifest aktualizatora. Nie zmieniaj ścieżki, pliku manifestu ani podpisu podczas porządkowania witryny.
- Adresy starszych podstron, np. `/rodo.html`, `/nagrania.html` i `/logowanie.html`, są przekierowaniami zgodności. Nie kopiują treści i nie zbierają danych.

## Wdrożenie

GitHub Pages: gałąź `main`, katalog główny. `CNAME` i `.nojekyll` pozostają na miejscu. Witryna nie wpływa na instalację programu Windows ani serwis kont.

### Pakiety CSS strony

Edytuj źródła w katalogach `assets/css`, a potem uruchom
`python3 scripts/build-site-css.py`. Dołącz zaktualizowane pakiety CSS i odnośniki
HTML do tej samej zmiany. Sprawdzenie aktualności:
`python3 scripts/build-site-css.py --check`. Starsze adresy przekierowujące nie są pakowane.
