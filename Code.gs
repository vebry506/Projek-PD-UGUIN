/**
 * ROUTER BACKEND - SISTEM PT UGIN
 * Cara pasang: Google Sheet > Ekstensi > Apps Script > buat 3 file (Schema, Util, Code)
 * lalu isi sesuai folder backend/ > Deploy > Web app (Execute as: Me, Access: Anyone)
 * > salin URL ke API_URL di js/config.js
 */

// BACA data: ?sheet=Transaksi
function doGet(e) {
  const v = sheet_(e.parameter.sheet).getDataRange().getValues();
  const h = v.shift();
  return json_(v.filter(r => r[0] !== "").map(r => {
    const o = {};
    h.forEach((k, i) => {
      o[k] = r[i] instanceof Date ? Utilities.formatDate(r[i], "Asia/Jakarta", "yyyy-MM-dd") : r[i];
    });
    return o;
  }));
}

// TULIS data: {sheet, action: add|update|delete, row}
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const b = JSON.parse(e.postData.contents);
    const s = sheet_(b.sheet), h = HEAD[b.sheet];
    const ids = s.getRange(1, 1, s.getLastRow(), 1).getValues().flat();
    const at = ids.indexOf(b.row.ID) + 1;
    if (b.action === "add") s.appendRow(h.map(k => b.row[k] ?? ""));
    else if (b.action === "update" && at > 1) s.getRange(at, 1, 1, h.length).setValues([h.map(k => b.row[k] ?? "")]);
    else if (b.action === "delete" && at > 1) s.deleteRow(at);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
