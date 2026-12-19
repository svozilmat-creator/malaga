# Málaga pro dva

Statický webový průvodce pěti dny v Málaze pro dva: program Po–Pá, mapy tras, podniky s hodnocením a ceny. Čisté HTML/CSS/JS bez build kroku, obrázky jako optimalizované WebP v responzivních velikostech. Funguje i bez JavaScriptu (záložky map jsou čistě CSS), JS přidává interaktivní mapy jednotlivých dnů s klikacími body a seznamem míst, zvýraznění aktivní sekce, animace při scrollu a lightbox na fotky. Bez JS zůstává seznam zastávek u každé mapy.

## Struktura

- `index.html` – celá stránka
- `assets/css/style.css` – styly (švýcarský minimalismus: bílá, černá, ultramarínová)
- `assets/js/main.js` – interaktivní mapy, aktivní navigace, animace, lightbox (progressive enhancement)
- `assets/leaflet/` – lokálně přibalená knihovna Leaflet (BSD licence) pro interaktivní mapy; mapové dlaždice se načítají z OpenStreetMap, bez klíče.
- `assets/img/` – fotky a mapy (WebP, více velikostí pro `srcset`, lazy loading)
- `assets/favicon.svg`, `.nojekyll`

## Zveřejnění přes GitHub Pages

1. Vytvoř na GitHubu nové veřejné repozitář, například `malaga-pro-dva`.
2. Nahraj do něj celý obsah této složky (`index.html`, `assets/`, `.nojekyll`, případně tento README) do kořene větve `main`.
3. V repozitáři otevři **Settings → Pages**, u **Build and deployment** zvol **Deploy from a branch**, větev `main` a složku `/ (root)`, ulož.
4. Za chvíli bude průvodce na adrese `https://<tvoje-uživatelské-jméno>.github.io/malaga-pro-dva/`.

Žádný build ani závislosti nejsou potřeba; GitHub Pages soubory naservíruje přímo.
