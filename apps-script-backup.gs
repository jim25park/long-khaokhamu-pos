/**
 * 롱카오카무 POS · Google Sheets 자동 백업 (Google Apps Script)
 * 사용법
 *  1) 구글 스프레드시트를 새로 만들고 [확장 프로그램 > Apps Script]를 엽니다.
 *  2) 이 코드를 모두 붙여넣고 저장합니다.
 *  3) [배포 > 새 배포] → 유형 "웹 앱" → 실행 계정 "나" → 액세스 권한 "모든 사용자" → 배포.
 *  4) 웹 앱 URL(https://script.google.com/macros/s/.../exec)을 복사해
 *     롱카오카무 POS [메뉴 · 설정]의 웹훅 URL에 붙여넣고 저장합니다.
 */
var SHEET_NAME = "POS매출";
var HEADERS = ["주문ID","주문번호","주문시각","결제시각","구분","대상","메뉴요약","결제수단","결제금액","받은현금","거스름돈","상태","환불시각","백업시각"];

function doGet() {
  return json_({ ok: true, service: "kaokhamu-pos-backup" });
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
      if (sh.getLastRow() === 0) {
        sh.appendRow(HEADERS);
        sh.setFrozenRows(1);
        sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#F6E3CF");
      }
      var lastRow = sh.getLastRow();
      var index = {};
      if (lastRow > 1) {
        var ids = sh.getRange(2, 1, lastRow - 1, 1).getValues();
        for (var i = 0; i < ids.length; i++) index[String(ids[i][0])] = i + 2;
      }
      var orders = body.orders || [];
      var added = 0, updated = 0;
      for (var k = 0; k < orders.length; k++) {
        var o = orders[k];
        var row = [o.id, o.no, o.createdAt || "", o.paidAt || "", o.typeLabel || o.type || "", o.target || "", o.itemsSummary || "", o.method || "", o.total || 0, o.cashReceived || 0, o.change || 0, o.status || "완료", o.refundedAt || "", body.sentAt || new Date().toISOString()];
        if (index[o.id]) { sh.getRange(index[o.id], 1, 1, row.length).setValues([row]); updated++; }
        else { sh.appendRow(row); index[o.id] = sh.getLastRow(); added++; }
      }
      return json_({ ok: true, added: added, updated: updated });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
