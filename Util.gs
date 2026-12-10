/** UTIL: ambil/buat tab, format respons JSON */
function sheet_(name) {
  if (!HEAD[name]) throw new Error("Sheet tidak dikenal: " + name);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(name);
  if (!s) {
    s = ss.insertSheet(name);
    s.appendRow(HEAD[name]);
    s.getRange(1, 1, 1, HEAD[name].length).setFontWeight("bold").setBackground("#0e2a47").setFontColor("#ffffff");
    s.setFrozenRows(1);
  }
  return s;
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
