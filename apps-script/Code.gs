/**
 * Úložiště výsledků pro kvíz Harry Potter.
 * Vlož do Google tabulky přes Rozšíření → Apps Script a zveřejni jako webovou aplikaci
 * (Spustit jako: já, Přístup: kdokoli). Podrobný návod je v README.md.
 *
 * Ukládá se jen: datum (bez času), skóre a 20 znaků 0/1 = správně/špatně u každé otázky.
 * Žádné jméno, e-mail ani IP adresa.
 */

var SHEET_NAME = 'Výsledky';
var QUESTIONS = 20;

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Datum', 'Skóre', 'Odpovědi (1 = správně)']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Uložení jednoho dokončeného kvízu. Tělo: {"a":"10110..."} (20 znaků). */
function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var a = String(body.a || '');
    if (!new RegExp('^[01]{' + QUESTIONS + '}$').test(a)) return json_({ ok: false, error: 'bad input' });
    var score = a.split('').filter(function (c) { return c === '1'; }).length;
    var day = Utilities.formatDate(new Date(), 'Europe/Prague', 'yyyy-MM-dd');
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      // "'" na začátku, aby tabulka nebrala řetězec jako číslo a nezahodila úvodní nuly
      sheet_().appendRow([day, score, "'" + a]);
    } finally {
      lock.releaseLock();
    }
    CacheService.getScriptCache().remove('stats');
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server' });
  }
}

/** Souhrnná statistika: počet hráčů, rozložení skóre, úspěšnost každé otázky. */
function doGet() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('stats');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);

  var sh = sheet_();
  var rows = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 2).getValues() : [];
  var hist = [], per = [];
  for (var i = 0; i <= QUESTIONS; i++) hist.push(0);
  for (var j = 0; j < QUESTIONS; j++) per.push(0);
  var n = 0;
  rows.forEach(function (r) {
    var a = String(r[1]).replace(/^'/, '');
    if (!/^[01]+$/.test(a) || a.length !== QUESTIONS) return;
    n++;
    var s = 0;
    for (var k = 0; k < QUESTIONS; k++) if (a.charAt(k) === '1') { per[k]++; s++; }
    hist[s]++;
  });
  var out = JSON.stringify({ ok: true, n: n, hist: hist, per: per });
  cache.put('stats', out, 60);
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}
