# Ultimátní kvíz: Harry Potter

20 otázek ze všech sedmi dílů. Po dohrání se výsledek anonymně uloží do Google tabulky
a hráč uvidí, kolik procent ostatních porazil, rozložení skóre a úspěšnost u každé otázky.

Ukládá se jen datum (bez času), skóre a správně/špatně u každé otázky. Do statistik se
počítá jen první dohraný kvíz z jednoho prohlížeče.

## Nastavení (jednorázově)

### 1. Google tabulka + skript
1. Založ novou Google tabulku (třeba „HP kvíz – výsledky“).
2. V tabulce otevři **Rozšíření → Apps Script**.
3. Smaž obsah souboru `Kód.gs` / `Code.gs` a vlož tam celý obsah souboru [`apps-script/Code.gs`](apps-script/Code.gs). Ulož (Ctrl+S).
4. Vpravo nahoře **Implementovat → Nová implementace** → ozubené kolečko → **Webová aplikace**.
   - Provést jako: **Já**
   - Kdo má přístup: **Kdokoli**
5. **Implementovat** → povol přístup svému účtu (Google ukáže varování „aplikace není ověřená“ → Rozšířené → Přejít na projekt).
6. Zkopíruj **URL webové aplikace** (končí na `/exec`).

### 2. Doplnění adresy do kvízu
V `index.html` je adresa v řádku `const API='…';` (už vyplněno).

### 3. GitHub Pages
Repozitář → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, složka `/ (root)` → Save.
Kvíz pak běží na `https://vrgas.github.io/hp-kviz/`.

## Změny skriptu
Po úpravě `Code.gs` je potřeba **Implementovat → Spravovat implementace → upravit (tužka) → Verze: Nová verze**,
jinak zůstane běžet stará verze (adresa `/exec` se nezmění).
