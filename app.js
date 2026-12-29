/* ==========================================================================
   롱카오카무 POS — 오프라인 독립형 POS 앱 (PWA)
   · 모든 데이터: 브라우저 localStorage(주) + IndexedDB(보조 미러)
   · 외부 CDN/네트워크 요청 없음 (웹훅 백업 URL을 설정했을 때만 전송)
   ========================================================================== */
'use strict';
const SINGLE_FILE = false; // build_single.py가 단일 파일 빌드에서 true로 바꿈

/* ------------------------------ 아이콘 ------------------------------ */
const ICONS = {
  table: '<rect x="3" y="3.5" width="18" height="17" rx="3"/><path d="M3 10h18M10 10v10.5"/>',
  delivery: '<path d="M5.5 8.5h13l1.2 11.5a1 1 0 0 1-1 1.1H5.3a1 1 0 0 1-1-1.1L5.5 8.5Z"/><path d="M8.8 8.5V6.8a3.2 3.2 0 0 1 6.4 0v1.7"/><path d="M9.5 13h5"/>',
  bag: '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  group: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.5-3.2 2.7-5 5.5-5s5 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.3c2.6.1 4.4 1.7 4.9 4.7"/>',
  orders: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9 4.5V3.6A1.1 1.1 0 0 1 10.1 2.5h3.8A1.1 1.1 0 0 1 15 3.6v.9"/><path d="M8.7 10h6.6M8.7 13.6h6.6M8.7 17.2h4"/>',
  sales: '<path d="M4 20h16"/><path d="M7 20v-6.5M12 20V6M17 20v-9.5"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l1.7-1.3-1.9-3.3-2 .8a7.5 7.5 0 0 0-2.6-1.5L14.2 3h-4.4l-.4 2.2a7.5 7.5 0 0 0-2.6 1.5l-2-.8L2.9 9.2l1.7 1.3a7.6 7.6 0 0 0 0 3l-1.7 1.3 1.9 3.3 2-.8a7.5 7.5 0 0 0 2.6 1.5l.4 2.2h4.4l.4-2.2a7.5 7.5 0 0 0 2.6-1.5l2 .8 1.9-3.3-1.7-1.3Z"/>',
  move: '<path d="M12 3v18M3 12h18"/><path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  upload: '<path d="M12 16V4.5"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4.5 15.5v3a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-3"/>',
  download: '<path d="M12 4v11.5"/><path d="m7.5 11.5 4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/>',
  door: '<path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3H16a1.5 1.5 0 0 1 1.5 1.5V21"/><path d="M3.5 21h17"/><path d="M13.6 12.5h.01"/><path d="M19.5 9.5h2.2m0 0-1.7-1.7m1.7 1.7-1.7 1.7"/>',
  flame: '<path d="M12 21c3.6 0 6.2-2.4 6.2-5.9 0-4.4-4.9-6-4.1-11.1-2.8 1.6-4.5 4.1-4.5 6.4 0 1.3.4 2.2.4 2.2s-1.5-.7-2.1-2.1c-1.4 1.7-2.1 3.4-2.1 5.1C6.2 18.7 8.7 21 12 21Z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sheet: '<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M4 9.2h16M4 14.7h16M10 9.2v11.3"/>',
  sync: '<path d="M20 11.5A8 8 0 0 0 6.3 6.8L4 9"/><path d="M4 4.5V9h4.5"/><path d="M4 12.5a8 8 0 0 0 13.7 4.7L20 15"/><path d="M20 19.5V15h-4.5"/>',
  cash: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5h.01M17.5 14.5h.01"/>',
  qrcode: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><path d="M13.5 13.5h2.5v2.5h-2.5zM17.5 17.5h2.5v2.5h-2.5zM13.5 18.5h1.5M19 13.5h1"/>',
  store: '<path d="M4 10 5.4 4.5h13.2L20 10"/><path d="M4 10a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 10"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M10 20v-4.5h4V20"/>',
  note: '<path d="M5 4.5h14v15H5z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
  edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m13.5 7.5 3 3"/>',
  trash: '<path d="M4.5 7h15"/><path d="M9 7V4.8h6V7"/><path d="M6.5 7 7.5 20h9l1-13"/><path d="M10 11v5M14 11v5"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 16V5.5A1.5 1.5 0 0 1 6.5 4H16"/>',
  backspace: '<path d="M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9L3 12l6-7Z"/><path d="m11.5 9.5 5 5M16.5 9.5l-5 5"/>',
  wifi: '<path d="M3.5 9.5a12.5 12.5 0 0 1 17 0"/><path d="M6.8 13a7.7 7.7 0 0 1 10.4 0"/><path d="M10 16.3a3 3 0 0 1 4 0"/><circle cx="12" cy="19.2" r=".6"/>',
  wifiOff: '<path d="M4 4l16 16"/><path d="M8.5 10.5a12 12 0 0 1 3.5-1"/><path d="M3.5 9.5a12.5 12.5 0 0 1 5-3.1"/><path d="M13 6.9a12.5 12.5 0 0 1 7.5 2.6"/><path d="M6.8 13a7.7 7.7 0 0 1 3-1.8"/><path d="M14.6 12.2a7.7 7.7 0 0 1 2.6 2.1"/><circle cx="12" cy="19.2" r=".6"/>'
};

function ic(name, cls, sw) {
  return '<svg class="ico ' + (cls || '') + '" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}

/* ------------------------------ Apps Script 백업 코드 ------------------------------ */
const GAS_CODE = [
'/**',
' * 롱카오카무 POS · Google Sheets 자동 백업 (Google Apps Script)',
' * 사용법',
' *  1) 구글 스프레드시트를 새로 만들고 [확장 프로그램 > Apps Script]를 엽니다.',
' *  2) 이 코드를 모두 붙여넣고 저장합니다.',
' *  3) [배포 > 새 배포] → 유형 "웹 앱" → 실행 계정 "나" → 액세스 권한 "모든 사용자" → 배포.',
' *  4) 웹 앱 URL(https://script.google.com/macros/s/.../exec)을 복사해',
' *     롱카오카무 POS [메뉴 · 설정]의 웹훅 URL에 붙여넣고 저장합니다.',
' */',
'var SHEET_NAME = "POS매출";',
'var HEADERS = ["주문ID","주문번호","주문시각","결제시각","구분","대상","메뉴요약","결제수단","결제금액","받은현금","거스름돈","상태","환불시각","백업시각"];',
'',
'function doGet() {',
'  return json_({ ok: true, service: "kaokhamu-pos-backup" });',
'}',
'',
'function doPost(e) {',
'  try {',
'    var body = JSON.parse(e.postData.contents);',
'    var lock = LockService.getScriptLock();',
'    lock.waitLock(20000);',
'    try {',
'      var ss = SpreadsheetApp.getActiveSpreadsheet();',
'      var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);',
'      if (sh.getLastRow() === 0) {',
'        sh.appendRow(HEADERS);',
'        sh.setFrozenRows(1);',
'        sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#F6E3CF");',
'      }',
'      var lastRow = sh.getLastRow();',
'      var index = {};',
'      if (lastRow > 1) {',
'        var ids = sh.getRange(2, 1, lastRow - 1, 1).getValues();',
'        for (var i = 0; i < ids.length; i++) index[String(ids[i][0])] = i + 2;',
'      }',
'      var orders = body.orders || [];',
'      var added = 0, updated = 0;',
'      for (var k = 0; k < orders.length; k++) {',
'        var o = orders[k];',
'        var row = [o.id, o.no, o.createdAt || "", o.paidAt || "", o.typeLabel || o.type || "", o.target || "", o.itemsSummary || "", o.method || "", o.total || 0, o.cashReceived || 0, o.change || 0, o.status || "완료", o.refundedAt || "", body.sentAt || new Date().toISOString()];',
'        if (index[o.id]) { sh.getRange(index[o.id], 1, 1, row.length).setValues([row]); updated++; }',
'        else { sh.appendRow(row); index[o.id] = sh.getLastRow(); added++; }',
'      }',
'      return json_({ ok: true, added: added, updated: updated });',
'    } finally {',
'      lock.releaseLock();',
'    }',
'  } catch (err) {',
'    return json_({ ok: false, error: String(err) });',
'  }',
'}',
'',
'function json_(obj) {',
'  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);',
'}'
].join('\n');


/* ------------------------------ 음식 일러스트 SVG ------------------------------ */
const ART = {
  khaokhamu: "<svg viewBox=\"0 0 240 170\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"xMidYMid slice\">\n  <defs>\n    <radialGradient id=\"kkBg\" cx=\"50%\" cy=\"32%\" r=\"85%\">\n      <stop offset=\"0\" stop-color=\"#FFEBCE\"/><stop offset=\"1\" stop-color=\"#F5D3A4\"/>\n    </radialGradient>\n    <radialGradient id=\"kkBowl\" cx=\"42%\" cy=\"32%\" r=\"80%\">\n      <stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#F4E9D6\"/>\n    </radialGradient>\n    <linearGradient id=\"kkPork\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n      <stop offset=\"0\" stop-color=\"#B96A2E\"/><stop offset=\".55\" stop-color=\"#8E4519\"/><stop offset=\"1\" stop-color=\"#69300E\"/>\n    </linearGradient>\n    <radialGradient id=\"kkYolk\" cx=\"40%\" cy=\"35%\" r=\"70%\">\n      <stop offset=\"0\" stop-color=\"#FFD25E\"/><stop offset=\"1\" stop-color=\"#EDA121\"/>\n    </radialGradient>\n  </defs>\n  <rect width=\"240\" height=\"170\" fill=\"url(#kkBg)\"/>\n  <circle cx=\"36\" cy=\"28\" r=\"24\" fill=\"#FFFFFF\" opacity=\".22\"/>\n  <circle cx=\"214\" cy=\"142\" r=\"30\" fill=\"#FFFFFF\" opacity=\".18\"/>\n  <ellipse cx=\"120\" cy=\"152\" rx=\"72\" ry=\"10\" fill=\"#7A3E12\" opacity=\".20\"/>\n  <circle cx=\"120\" cy=\"84\" r=\"68\" fill=\"url(#kkBowl)\" stroke=\"#E3D0B4\" stroke-width=\"2.5\"/>\n  <circle cx=\"120\" cy=\"84\" r=\"58\" fill=\"#FBF4E6\"/>\n  <!-- sauce pool -->\n  <path d=\"M64 88c0-20 16-36 38-38 4 14 2 48-6 66-18-1-32-12-32-28Z\" fill=\"#5E2A10\" opacity=\".28\"/>\n  <!-- rice -->\n  <path d=\"M126 42c26-2 46 16 46 42 0 26-20 44-48 44-6-4-8-8-8-12 14-10 20-20 20-34 0-12-4-24-10-40Z\" fill=\"#FFFFFF\" stroke=\"#EDE1CC\" stroke-width=\"1.5\"/>\n  <g fill=\"#EFE6D6\">\n    <ellipse cx=\"146\" cy=\"58\" rx=\"3.4\" ry=\"1.8\" transform=\"rotate(28 146 58)\"/>\n    <ellipse cx=\"156\" cy=\"74\" rx=\"3.4\" ry=\"1.8\" transform=\"rotate(-18 156 74)\"/>\n    <ellipse cx=\"140\" cy=\"94\" rx=\"3.4\" ry=\"1.8\" transform=\"rotate(12 140 94)\"/>\n    <ellipse cx=\"150\" cy=\"108\" rx=\"3.4\" ry=\"1.8\" transform=\"rotate(-24 150 108)\"/>\n    <ellipse cx=\"140\" cy=\"118\" rx=\"3.4\" ry=\"1.8\" transform=\"rotate(18 140 118)\"/>\n  </g>\n  <!-- braised pork slices -->\n  <g>\n    <g transform=\"translate(102 62) rotate(-30)\">\n      <rect x=\"-21\" y=\"-8.5\" width=\"42\" height=\"17\" rx=\"8.5\" fill=\"url(#kkPork)\" stroke=\"#5A2509\" stroke-width=\"1.2\"/>\n      <path d=\"M-14 -1.5H14\" stroke=\"#EDC793\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\".8\"/>\n      <ellipse cx=\"-5\" cy=\"-5\" rx=\"10\" ry=\"2\" fill=\"#FFFFFF\" opacity=\".24\"/>\n    </g>\n    <g transform=\"translate(94 80) rotate(-10)\">\n      <rect x=\"-22\" y=\"-9\" width=\"44\" height=\"18\" rx=\"9\" fill=\"url(#kkPork)\" stroke=\"#5A2509\" stroke-width=\"1.2\"/>\n      <path d=\"M-15 -1.5H14\" stroke=\"#EDC793\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\".8\"/>\n      <ellipse cx=\"-5\" cy=\"-5.5\" rx=\"11\" ry=\"2\" fill=\"#FFFFFF\" opacity=\".24\"/>\n    </g>\n    <g transform=\"translate(98 98) rotate(10)\">\n      <rect x=\"-21\" y=\"-8.5\" width=\"42\" height=\"17\" rx=\"8.5\" fill=\"url(#kkPork)\" stroke=\"#5A2509\" stroke-width=\"1.2\"/>\n      <path d=\"M-14 -1.5H13\" stroke=\"#EDC793\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\".8\"/>\n      <ellipse cx=\"-5\" cy=\"-5\" rx=\"10\" ry=\"2\" fill=\"#FFFFFF\" opacity=\".24\"/>\n    </g>\n    <g transform=\"translate(110 113) rotate(28)\">\n      <rect x=\"-19\" y=\"-8\" width=\"38\" height=\"16\" rx=\"8\" fill=\"url(#kkPork)\" stroke=\"#5A2509\" stroke-width=\"1.2\"/>\n      <path d=\"M-12 -1.5H12\" stroke=\"#EDC793\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\".8\"/>\n    </g>\n  </g>\n  <!-- egg half -->\n  <g transform=\"translate(147 103) rotate(-12)\">\n    <ellipse cx=\"0\" cy=\"2\" rx=\"15\" ry=\"8\" fill=\"#5A2509\" opacity=\".25\"/>\n    <ellipse cx=\"0\" cy=\"0\" rx=\"15.5\" ry=\"12\" fill=\"#FFFDF6\" stroke=\"#E7DAC2\" stroke-width=\"1.4\"/>\n    <circle cx=\"0\" cy=\"0\" r=\"6.5\" fill=\"url(#kkYolk)\"/>\n    <ellipse cx=\"-2\" cy=\"-2.2\" rx=\"2.2\" ry=\"1.4\" fill=\"#FFF3C8\" opacity=\".8\"/>\n  </g>\n  <!-- cucumber -->\n  <g>\n    <circle cx=\"151\" cy=\"57\" r=\"9\" fill=\"#4E9B4C\"/>\n    <circle cx=\"151\" cy=\"57\" r=\"5.6\" fill=\"#C9E6A6\"/>\n    <g fill=\"#8FBF6C\"><circle cx=\"151\" cy=\"55\" r=\".9\"/><circle cx=\"149\" cy=\"58\" r=\".9\"/><circle cx=\"153\" cy=\"58\" r=\".9\"/></g>\n    <circle cx=\"162\" cy=\"73\" r=\"7.5\" fill=\"#57A454\"/>\n    <circle cx=\"162\" cy=\"73\" r=\"4.6\" fill=\"#C9E6A6\"/>\n  </g>\n  <!-- cilantro -->\n  <g fill=\"#3F8C42\">\n    <ellipse cx=\"124\" cy=\"57\" rx=\"6\" ry=\"3.6\" transform=\"rotate(-30 124 57)\"/>\n    <ellipse cx=\"131\" cy=\"52\" rx=\"5.4\" ry=\"3.2\" transform=\"rotate(20 131 52)\"/>\n    <ellipse cx=\"118\" cy=\"50\" rx=\"4.6\" ry=\"2.8\" transform=\"rotate(-60 118 50)\"/>\n  </g>\n  <path d=\"M124 60c2 4 4 8 6 12\" stroke=\"#3F8C42\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/>\n  <!-- chili slice -->\n  <circle cx=\"112\" cy=\"128\" r=\"4.2\" fill=\"#D8422C\"/>\n  <circle cx=\"112\" cy=\"128\" r=\"1.6\" fill=\"#F5C9A8\"/>\n</svg>",
  khamuphalo: "<svg viewBox=\"0 0 240 170\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"xMidYMid slice\">\n  <defs>\n    <radialGradient id=\"kpBg\" cx=\"50%\" cy=\"30%\" r=\"85%\">\n      <stop offset=\"0\" stop-color=\"#FCE4C2\"/><stop offset=\"1\" stop-color=\"#EEC28A\"/>\n    </radialGradient>\n    <radialGradient id=\"kpPot\" cx=\"40%\" cy=\"30%\" r=\"80%\">\n      <stop offset=\"0\" stop-color=\"#4A342A\"/><stop offset=\"1\" stop-color=\"#241712\"/>\n    </radialGradient>\n    <radialGradient id=\"kpSauce\" cx=\"50%\" cy=\"45%\" r=\"65%\">\n      <stop offset=\"0\" stop-color=\"#9A4E1D\"/><stop offset=\"1\" stop-color=\"#5C2A0D\"/>\n    </radialGradient>\n    <linearGradient id=\"kpMeat\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n      <stop offset=\"0\" stop-color=\"#B96A32\"/><stop offset=\".6\" stop-color=\"#8C451A\"/><stop offset=\"1\" stop-color=\"#6A2F0E\"/>\n    </linearGradient>\n    <radialGradient id=\"kpEgg\" cx=\"38%\" cy=\"32%\" r=\"75%\">\n      <stop offset=\"0\" stop-color=\"#F0C48C\"/><stop offset=\"1\" stop-color=\"#B47638\"/>\n    </radialGradient>\n  </defs>\n  <rect width=\"240\" height=\"170\" fill=\"url(#kpBg)\"/>\n  <circle cx=\"38\" cy=\"130\" r=\"28\" fill=\"#FFFFFF\" opacity=\".16\"/>\n  <circle cx=\"206\" cy=\"32\" r=\"22\" fill=\"#FFFFFF\" opacity=\".2\"/>\n  <ellipse cx=\"120\" cy=\"154\" rx=\"72\" ry=\"9\" fill=\"#6B3A12\" opacity=\".25\"/>\n  <!-- handles -->\n  <rect x=\"30\" y=\"74\" width=\"26\" height=\"22\" rx=\"8\" fill=\"#2A1B14\"/>\n  <rect x=\"184\" y=\"74\" width=\"26\" height=\"22\" rx=\"8\" fill=\"#2A1B14\"/>\n  <circle cx=\"120\" cy=\"84\" r=\"64\" fill=\"url(#kpPot)\" stroke=\"#1C110C\" stroke-width=\"2.5\"/>\n  <circle cx=\"120\" cy=\"84\" r=\"55\" fill=\"url(#kpSauce)\"/>\n  <path d=\"M76 64c10-12 24-18 40-19\" stroke=\"#FFFFFF\" stroke-width=\"2\" opacity=\".18\" fill=\"none\" stroke-linecap=\"round\"/>\n  <!-- braised pork hock chunk -->\n  <path d=\"M78 72c2-12 16-20 29-15 10-7 26 0 25 13 8 10-1 24-13 24-9 9-26 8-33-1-10-3-11-15-8-21Z\" fill=\"url(#kpMeat)\" stroke=\"#55250A\" stroke-width=\"1.5\"/>\n  <path d=\"M92 66c8 4 20 5 30 2M88 85c12 4 26 3 36-2\" stroke=\"#ECC693\" stroke-width=\"3.2\" stroke-linecap=\"round\" opacity=\".72\" fill=\"none\"/>\n  <ellipse cx=\"101\" cy=\"65\" rx=\"9\" ry=\"2.6\" fill=\"#FFFFFF\" opacity=\".22\"/>\n  <!-- second smaller chunk -->\n  <path d=\"M120 98c6-8 22-8 28 1 5 8-1 18-11 19-9 1-20-4-20-11 0-4 1-7 3-9Z\" fill=\"url(#kpMeat)\" stroke=\"#55250A\" stroke-width=\"1.3\"/>\n  <path d=\"M126 103c8 2 16 1 21-2\" stroke=\"#ECC693\" stroke-width=\"2.6\" stroke-linecap=\"round\" opacity=\".65\" fill=\"none\"/>\n  <!-- braised egg -->\n  <g transform=\"translate(145 76) rotate(18)\">\n    <ellipse cx=\"0\" cy=\"2\" rx=\"15\" ry=\"11\" fill=\"#3F1D08\" opacity=\".5\"/>\n    <ellipse cx=\"0\" cy=\"0\" rx=\"15\" ry=\"11.5\" fill=\"url(#kpEgg)\" stroke=\"#8D5724\" stroke-width=\"1.2\"/>\n    <ellipse cx=\"-4\" cy=\"-3.5\" rx=\"5\" ry=\"2.4\" fill=\"#FFFFFF\" opacity=\".35\"/>\n  </g>\n  <!-- garlic cloves -->\n  <g fill=\"#F3E2BF\" stroke=\"#D2B983\" stroke-width=\".8\">\n    <ellipse cx=\"92\" cy=\"106\" rx=\"7\" ry=\"4.2\" transform=\"rotate(-25 92 106)\"/>\n    <ellipse cx=\"103\" cy=\"114\" rx=\"6.4\" ry=\"4\" transform=\"rotate(15 103 114)\"/>\n    <ellipse cx=\"80\" cy=\"94\" rx=\"5.6\" ry=\"3.6\" transform=\"rotate(40 80 94)\"/>\n  </g>\n  <!-- star anise -->\n  <g transform=\"translate(136 124)\" fill=\"#4B2A15\">\n    <ellipse rx=\"3\" ry=\"8\" fill=\"#4B2A15\"/><ellipse rx=\"3\" ry=\"8\" fill=\"#4B2A15\" transform=\"rotate(45)\"/>\n    <ellipse rx=\"3\" ry=\"8\" fill=\"#4B2A15\" transform=\"rotate(90)\"/><ellipse rx=\"3\" ry=\"8\" fill=\"#4B2A15\" transform=\"rotate(135)\"/>\n    <circle r=\"2.6\" fill=\"#8A5527\"/>\n  </g>\n  <!-- cilantro -->\n  <g fill=\"#4C9A4E\">\n    <ellipse cx=\"104\" cy=\"49\" rx=\"6.4\" ry=\"3.4\" transform=\"rotate(-28 104 49)\"/>\n    <ellipse cx=\"112\" cy=\"44\" rx=\"5.6\" ry=\"3.2\" transform=\"rotate(16 112 44)\"/>\n    <ellipse cx=\"96\" cy=\"46\" rx=\"4.8\" ry=\"2.8\" transform=\"rotate(-58 96 46)\"/>\n  </g>\n  <!-- chili -->\n  <circle cx=\"118\" cy=\"88\" r=\"4\" fill=\"#D8422C\"/>\n  <circle cx=\"118\" cy=\"88\" r=\"1.5\" fill=\"#F5C9A8\"/>\n</svg>",
  egg: "<svg viewBox=\"0 0 240 170\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"xMidYMid slice\">\n  <defs>\n    <radialGradient id=\"egBg\" cx=\"50%\" cy=\"30%\" r=\"85%\">\n      <stop offset=\"0\" stop-color=\"#FFF3DC\"/><stop offset=\"1\" stop-color=\"#F7DFB5\"/>\n    </radialGradient>\n    <radialGradient id=\"egShell\" cx=\"36%\" cy=\"30%\" r=\"80%\">\n      <stop offset=\"0\" stop-color=\"#FFFEF8\"/><stop offset=\".7\" stop-color=\"#FBF1DD\"/><stop offset=\"1\" stop-color=\"#E9D9BC\"/>\n    </radialGradient>\n    <radialGradient id=\"egYolk\" cx=\"38%\" cy=\"32%\" r=\"72%\">\n      <stop offset=\"0\" stop-color=\"#FFD566\"/><stop offset=\"1\" stop-color=\"#EA9E20\"/>\n    </radialGradient>\n  </defs>\n  <rect width=\"240\" height=\"170\" fill=\"url(#egBg)\"/>\n  <circle cx=\"36\" cy=\"136\" r=\"28\" fill=\"#FFFFFF\" opacity=\".2\"/>\n  <circle cx=\"210\" cy=\"34\" r=\"22\" fill=\"#FFFFFF\" opacity=\".26\"/>\n  <ellipse cx=\"120\" cy=\"154\" rx=\"72\" ry=\"9\" fill=\"#7A4A16\" opacity=\".18\"/>\n  <circle cx=\"120\" cy=\"86\" r=\"66\" fill=\"#FFFFFF\" stroke=\"#E6DAC6\" stroke-width=\"2.5\"/>\n  <circle cx=\"120\" cy=\"86\" r=\"54\" fill=\"#FCF8EE\"/>\n  <!-- whole egg 1 -->\n  <g transform=\"translate(94 70) rotate(-24)\">\n    <ellipse cx=\"0\" cy=\"3\" rx=\"24\" ry=\"16\" fill=\"#7A4A16\" opacity=\".16\"/>\n    <ellipse cx=\"0\" cy=\"0\" rx=\"24\" ry=\"18\" fill=\"url(#egShell)\" stroke=\"#DFCFAF\" stroke-width=\"1.4\"/>\n    <ellipse cx=\"-7\" cy=\"-6\" rx=\"9\" ry=\"3.6\" fill=\"#FFFFFF\" opacity=\".8\"/>\n  </g>\n  <!-- whole egg 2 -->\n  <g transform=\"translate(146 68) rotate(20)\">\n    <ellipse cx=\"0\" cy=\"3\" rx=\"23\" ry=\"16\" fill=\"#7A4A16\" opacity=\".16\"/>\n    <ellipse cx=\"0\" cy=\"0\" rx=\"23\" ry=\"17.5\" fill=\"url(#egShell)\" stroke=\"#DFCFAF\" stroke-width=\"1.4\"/>\n    <ellipse cx=\"-6\" cy=\"-6\" rx=\"8.4\" ry=\"3.2\" fill=\"#FFFFFF\" opacity=\".8\"/>\n  </g>\n  <!-- halved egg -->\n  <g transform=\"translate(118 108) rotate(-6)\">\n    <ellipse cx=\"0\" cy=\"3\" rx=\"27\" ry=\"19\" fill=\"#7A4A16\" opacity=\".16\"/>\n    <ellipse cx=\"0\" cy=\"0\" rx=\"26\" ry=\"19\" fill=\"#FFFEF8\" stroke=\"#E2D5BD\" stroke-width=\"1.5\"/>\n    <circle cx=\"0\" cy=\"0\" r=\"10.5\" fill=\"url(#egYolk)\"/>\n    <ellipse cx=\"-3\" cy=\"-3.5\" rx=\"3.2\" ry=\"2\" fill=\"#FFF2BF\" opacity=\".85\"/>\n  </g>\n  <!-- salt dish -->\n  <circle cx=\"177\" cy=\"120\" r=\"14\" fill=\"#F1F8FA\" stroke=\"#C8DDE4\" stroke-width=\"1.6\"/>\n  <g fill=\"#FFFFFF\" stroke=\"#D3E4EA\" stroke-width=\".7\">\n    <circle cx=\"173\" cy=\"117\" r=\"1.8\"/><circle cx=\"179\" cy=\"119\" r=\"1.8\"/><circle cx=\"176\" cy=\"123\" r=\"1.8\"/><circle cx=\"181\" cy=\"123\" r=\"1.5\"/><circle cx=\"172\" cy=\"122\" r=\"1.4\"/>\n  </g>\n  <!-- herb -->\n  <g fill=\"#4C9A4E\">\n    <ellipse cx=\"66\" cy=\"111\" rx=\"5.6\" ry=\"3\" transform=\"rotate(-30 66 111)\"/>\n    <ellipse cx=\"73\" cy=\"116\" rx=\"5\" ry=\"2.8\" transform=\"rotate(20 73 116)\"/>\n  </g>\n</svg>",
  pakkatdong: "<svg viewBox=\"0 0 240 170\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"xMidYMid slice\">\n  <defs>\n    <radialGradient id=\"pkBg\" cx=\"50%\" cy=\"30%\" r=\"85%\">\n      <stop offset=\"0\" stop-color=\"#F3F8E1\"/><stop offset=\"1\" stop-color=\"#DDE9C2\"/>\n    </radialGradient>\n    <radialGradient id=\"pkBowl\" cx=\"40%\" cy=\"30%\" r=\"80%\">\n      <stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#F1EDDD\"/>\n    </radialGradient>\n  </defs>\n  <rect width=\"240\" height=\"170\" fill=\"url(#pkBg)\"/>\n  <circle cx=\"38\" cy=\"34\" r=\"24\" fill=\"#FFFFFF\" opacity=\".28\"/>\n  <circle cx=\"208\" cy=\"138\" r=\"28\" fill=\"#FFFFFF\" opacity=\".22\"/>\n  <ellipse cx=\"120\" cy=\"152\" rx=\"66\" ry=\"9\" fill=\"#4E5F1E\" opacity=\".18\"/>\n  <circle cx=\"120\" cy=\"86\" r=\"64\" fill=\"url(#pkBowl)\" stroke=\"#DAD4BE\" stroke-width=\"2.5\"/>\n  <circle cx=\"120\" cy=\"86\" r=\"53\" fill=\"#FBFBF2\"/>\n  <!-- heap of pickled greens -->\n  <g stroke-width=\".8\">\n    <g transform=\"translate(96 74) rotate(-18)\"><rect x=\"-18\" y=\"-4.5\" width=\"36\" height=\"9\" rx=\"4.5\" fill=\"#8FA43B\" stroke=\"#738526\"/></g>\n    <g transform=\"translate(122 66) rotate(12)\"><rect x=\"-17\" y=\"-4.5\" width=\"34\" height=\"9\" rx=\"4.5\" fill=\"#A7B84C\" stroke=\"#8A9B33\"/></g>\n    <g transform=\"translate(144 78) rotate(32)\"><rect x=\"-16\" y=\"-4\" width=\"32\" height=\"8\" rx=\"4\" fill=\"#C2C85E\" stroke=\"#A3A944\"/></g>\n    <g transform=\"translate(88 90) rotate(24)\"><rect x=\"-17\" y=\"-4.5\" width=\"34\" height=\"9\" rx=\"4.5\" fill=\"#78912E\" stroke=\"#5F7420\"/></g>\n    <g transform=\"translate(110 90) rotate(-6)\"><rect x=\"-19\" y=\"-4.8\" width=\"38\" height=\"9.6\" rx=\"4.8\" fill=\"#9CAF3F\" stroke=\"#7F9130\"/></g>\n    <g transform=\"translate(136 95) rotate(-24)\"><rect x=\"-17\" y=\"-4.4\" width=\"34\" height=\"8.8\" rx=\"4.4\" fill=\"#8FA43B\" stroke=\"#738526\"/></g>\n    <g transform=\"translate(96 106) rotate(-32)\"><rect x=\"-16\" y=\"-4.2\" width=\"32\" height=\"8.4\" rx=\"4.2\" fill=\"#C2C85E\" stroke=\"#A3A944\"/></g>\n    <g transform=\"translate(120 110) rotate(14)\"><rect x=\"-18\" y=\"-4.6\" width=\"36\" height=\"9.2\" rx=\"4.6\" fill=\"#A7B84C\" stroke=\"#8A9B33\"/></g>\n    <g transform=\"translate(143 110) rotate(-10)\"><rect x=\"-15\" y=\"-4\" width=\"30\" height=\"8\" rx=\"4\" fill=\"#78912E\" stroke=\"#5F7420\"/></g>\n    <g transform=\"translate(110 76) rotate(46)\"><rect x=\"-14\" y=\"-4\" width=\"28\" height=\"8\" rx=\"4\" fill=\"#D4D279\" stroke=\"#B6B45C\"/></g>\n    <g transform=\"translate(128 84) rotate(-42)\"><rect x=\"-14\" y=\"-3.8\" width=\"28\" height=\"7.6\" rx=\"3.8\" fill=\"#D4D279\" stroke=\"#B6B45C\"/></g>\n  </g>\n  <g opacity=\".35\" fill=\"#FFFFFF\">\n    <ellipse cx=\"104\" cy=\"85\" rx=\"12\" ry=\"2.6\" transform=\"rotate(-8 104 85)\"/>\n    <ellipse cx=\"134\" cy=\"101\" rx=\"10\" ry=\"2.2\" transform=\"rotate(14 134 101)\"/>\n  </g>\n  <!-- chili strips -->\n  <g transform=\"translate(112 99) rotate(20)\"><rect x=\"-11\" y=\"-2.6\" width=\"22\" height=\"5.2\" rx=\"2.6\" fill=\"#D8422C\"/></g>\n  <g transform=\"translate(132 74) rotate(-30)\"><rect x=\"-9\" y=\"-2.4\" width=\"18\" height=\"4.8\" rx=\"2.4\" fill=\"#E0553A\"/></g>\n  <!-- garlic bits -->\n  <g fill=\"#F5E8C8\" stroke=\"#DCC999\" stroke-width=\".7\">\n    <ellipse cx=\"100\" cy=\"99\" rx=\"5\" ry=\"3\" transform=\"rotate(20 100 99)\"/>\n    <ellipse cx=\"138\" cy=\"88\" rx=\"4.6\" ry=\"2.8\" transform=\"rotate(-30 138 88)\"/>\n    <ellipse cx=\"121\" cy=\"100\" rx=\"4.4\" ry=\"2.6\" transform=\"rotate(10 121 100)\"/>\n  </g>\n</svg>",
  rice: "<svg viewBox=\"0 0 240 170\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"xMidYMid slice\">\n  <defs>\n    <radialGradient id=\"rcBg\" cx=\"50%\" cy=\"30%\" r=\"85%\">\n      <stop offset=\"0\" stop-color=\"#FFFAF0\"/><stop offset=\"1\" stop-color=\"#F1E2C6\"/>\n    </radialGradient>\n    <radialGradient id=\"rcBowl\" cx=\"40%\" cy=\"30%\" r=\"80%\">\n      <stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#EFE3CC\"/>\n    </radialGradient>\n    <radialGradient id=\"rcRice\" cx=\"42%\" cy=\"30%\" r=\"75%\">\n      <stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#F3EAD8\"/>\n    </radialGradient>\n  </defs>\n  <rect width=\"240\" height=\"170\" fill=\"url(#rcBg)\"/>\n  <circle cx=\"36\" cy=\"32\" r=\"24\" fill=\"#FFFFFF\" opacity=\".35\"/>\n  <circle cx=\"208\" cy=\"138\" r=\"28\" fill=\"#FFFFFF\" opacity=\".28\"/>\n  <ellipse cx=\"120\" cy=\"152\" rx=\"66\" ry=\"9\" fill=\"#7A4A16\" opacity=\".18\"/>\n  <path d=\"M52 88h136c0 30-24 52-68 52S52 118 52 88Z\" fill=\"url(#rcBowl)\" stroke=\"#E0D2B8\" stroke-width=\"2.5\"/>\n  <path d=\"M44 88h152\" stroke=\"#E6D8C0\" stroke-width=\"6\" stroke-linecap=\"round\"/>\n  <path d=\"M66 88c2-24 22-44 54-44s52 20 54 44Z\" fill=\"url(#rcRice)\" stroke=\"#E6DBC6\" stroke-width=\"2\"/>\n  <g fill=\"#EFE4D0\">\n    <ellipse cx=\"92\" cy=\"70\" rx=\"4\" ry=\"2\" transform=\"rotate(-24 92 70)\"/>\n    <ellipse cx=\"112\" cy=\"58\" rx=\"4\" ry=\"2\" transform=\"rotate(18 112 58)\"/>\n    <ellipse cx=\"134\" cy=\"64\" rx=\"4\" ry=\"2\" transform=\"rotate(-10 134 64)\"/>\n    <ellipse cx=\"150\" cy=\"76\" rx=\"4\" ry=\"2\" transform=\"rotate(28 150 76)\"/>\n    <ellipse cx=\"104\" cy=\"80\" rx=\"4\" ry=\"2\" transform=\"rotate(8 104 80)\"/>\n    <ellipse cx=\"126\" cy=\"78\" rx=\"4\" ry=\"2\" transform=\"rotate(-32 126 78)\"/>\n    <ellipse cx=\"144\" cy=\"84\" rx=\"4\" ry=\"2\" transform=\"rotate(14 144 84)\"/>\n    <ellipse cx=\"84\" cy=\"82\" rx=\"4\" ry=\"2\" transform=\"rotate(-8 84 82)\"/>\n    <ellipse cx=\"118\" cy=\"68\" rx=\"4\" ry=\"2\" transform=\"rotate(40 118 68)\"/>\n  </g>\n  <path d=\"M104 32c-5-7 5-11 0-18M130 28c-5-7 5-11 0-18\" stroke=\"#FFFFFF\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\" opacity=\".85\"/>\n  <!-- chopsticks -->\n  <path d=\"M176 54 200 128M186 52 208 126\" stroke=\"#8E4519\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n</svg>",
  thaitea: "<svg viewBox=\"0 0 240 170\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"xMidYMid slice\">\n  <defs>\n    <radialGradient id=\"ttBg\" cx=\"50%\" cy=\"30%\" r=\"85%\">\n      <stop offset=\"0\" stop-color=\"#FFEDD6\"/><stop offset=\"1\" stop-color=\"#FBD3A2\"/>\n    </radialGradient>\n    <linearGradient id=\"ttTea\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n      <stop offset=\"0\" stop-color=\"#F8A948\"/><stop offset=\".5\" stop-color=\"#E9811F\"/><stop offset=\"1\" stop-color=\"#C55C0C\"/>\n    </linearGradient>\n    <linearGradient id=\"ttGlass\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\">\n      <stop offset=\"0\" stop-color=\"#FFFFFF\" stop-opacity=\".75\"/><stop offset=\".5\" stop-color=\"#FFFFFF\" stop-opacity=\".18\"/><stop offset=\"1\" stop-color=\"#FFFFFF\" stop-opacity=\".5\"/>\n    </linearGradient>\n  </defs>\n  <rect width=\"240\" height=\"170\" fill=\"url(#ttBg)\"/>\n  <circle cx=\"38\" cy=\"34\" r=\"24\" fill=\"#FFFFFF\" opacity=\".22\"/>\n  <circle cx=\"206\" cy=\"136\" r=\"30\" fill=\"#FFFFFF\" opacity=\".18\"/>\n  <ellipse cx=\"120\" cy=\"152\" rx=\"44\" ry=\"8\" fill=\"#7A3E12\" opacity=\".22\"/>\n  <!-- straw -->\n  <path d=\"M137 8 112 128\" stroke=\"#D8422C\" stroke-width=\"7\" stroke-linecap=\"round\"/>\n  <path d=\"M137 8 112 128\" stroke=\"#FFFFFF\" stroke-width=\"7\" stroke-linecap=\"round\" stroke-dasharray=\"2 12\" opacity=\".85\"/>\n  <!-- glass body -->\n  <path d=\"M92 34h56l-8 108c-.3 4.4-3.2 8-7.6 8h-24.8c-4.4 0-7.3-3.6-7.6-8Z\" fill=\"#FFF8EE\" stroke=\"#E7D5BE\" stroke-width=\"2\"/>\n  <!-- tea -->\n  <path d=\"M96 46h48l-6.6 95.2c-.2 3-2.4 5.8-5.6 5.8h-23.6c-3.2 0-5.4-2.8-5.6-5.8Z\" fill=\"url(#ttTea)\"/>\n  <!-- milk layer -->\n  <path d=\"M95 50c10 7 40 7 50 0l-1.6 23c-11 7-35.8 7-46.8 0Z\" fill=\"#FBE4BF\" opacity=\".93\"/>\n  <path d=\"M95 50c10 7 40 7 50 0\" stroke=\"#FFF3DE\" stroke-width=\"2.4\" fill=\"none\" opacity=\".85\"/>\n  <!-- ice -->\n  <g fill=\"#FFFFFF\" fill-opacity=\".32\" stroke=\"#FFFFFF\" stroke-opacity=\".6\" stroke-width=\"1\">\n    <rect x=\"103\" y=\"58\" width=\"17\" height=\"17\" rx=\"4\" transform=\"rotate(-14 111 66)\"/>\n    <rect x=\"122\" y=\"64\" width=\"16\" height=\"16\" rx=\"4\" transform=\"rotate(18 130 72)\"/>\n    <rect x=\"109\" y=\"80\" width=\"15\" height=\"15\" rx=\"4\" transform=\"rotate(8 116 87)\"/>\n  </g>\n  <!-- glass shading / rim -->\n  <path d=\"M100 42 94 136\" stroke=\"#FFFFFF\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".45\"/>\n  <ellipse cx=\"120\" cy=\"34\" rx=\"29\" ry=\"6.5\" fill=\"#FFFFFF\" fill-opacity=\".35\" stroke=\"#E7D5BE\" stroke-width=\"1.5\"/>\n  <ellipse cx=\"120\" cy=\"34\" rx=\"24\" ry=\"4.4\" fill=\"#F8C98A\" fill-opacity=\".55\"/>\n  <!-- condensation -->\n  <g fill=\"#FFFFFF\" opacity=\".55\">\n    <circle cx=\"101\" cy=\"98\" r=\"2\"/><circle cx=\"100\" cy=\"112\" r=\"1.6\"/><circle cx=\"139\" cy=\"104\" r=\"2\"/><circle cx=\"137\" cy=\"120\" r=\"1.6\"/>\n  </g>\n</svg>",
  water: "<svg viewBox=\"0 0 240 170\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"xMidYMid slice\">\n  <defs>\n    <radialGradient id=\"wtBg\" cx=\"50%\" cy=\"28%\" r=\"85%\">\n      <stop offset=\"0\" stop-color=\"#EAF7FC\"/><stop offset=\"1\" stop-color=\"#C9E5F1\"/>\n    </radialGradient>\n    <linearGradient id=\"wtBottle\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\">\n      <stop offset=\"0\" stop-color=\"#F4FCFF\"/><stop offset=\".5\" stop-color=\"#D6EEF8\"/><stop offset=\"1\" stop-color=\"#B4DCEC\"/>\n    </linearGradient>\n    <linearGradient id=\"wtWater\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n      <stop offset=\"0\" stop-color=\"#D4EFFA\"/><stop offset=\"1\" stop-color=\"#9ACFE6\"/>\n    </linearGradient>\n  </defs>\n  <rect width=\"240\" height=\"170\" fill=\"url(#wtBg)\"/>\n  <circle cx=\"38\" cy=\"36\" r=\"24\" fill=\"#FFFFFF\" opacity=\".3\"/>\n  <circle cx=\"204\" cy=\"130\" r=\"30\" fill=\"#FFFFFF\" opacity=\".26\"/>\n  <ellipse cx=\"128\" cy=\"153\" rx=\"66\" ry=\"9\" fill=\"#2E6A85\" opacity=\".16\"/>\n  <!-- bottle -->\n  <g>\n    <rect x=\"72\" y=\"26\" width=\"22\" height=\"12\" rx=\"3.5\" fill=\"#2E86C1\"/>\n    <rect x=\"77\" y=\"37\" width=\"12\" height=\"10\" fill=\"#BFE3F2\"/>\n    <path d=\"M70 47h26c5 0 9 4 9 9v76c0 5-4 9-9 9H70c-5 0-9-4-9-9V56c0-5 4-9 9-9Z\" fill=\"url(#wtBottle)\" stroke=\"#9ED0E4\" stroke-width=\"2\"/>\n    <path d=\"M64 72h38v36H64Z\" fill=\"#FFFFFF\" opacity=\".92\"/>\n    <path d=\"M64 92c7-5 13 5 20 0s12 4 18-1v17H64Z\" fill=\"#4FA8D1\" opacity=\".8\"/>\n    <path d=\"M64 90c7-5 13 5 20 0s12 4 18-1\" stroke=\"#2E86C1\" stroke-width=\"2.4\" fill=\"none\" opacity=\".7\"/>\n    <!-- water inside -->\n    <path d=\"M65 62h36v70c0 3-2 5-5 5H70c-3 0-5-2-5-5Z\" fill=\"#CFEDF9\" opacity=\".28\"/>\n    <path d=\"M66 66 64 132\" stroke=\"#FFFFFF\" stroke-width=\"3.4\" stroke-linecap=\"round\" opacity=\".7\"/>\n  </g>\n  <!-- glass -->\n  <g>\n    <path d=\"M136 72h48l-6 70c-.3 3.6-3.2 6.5-6.8 6.5h-22.4c-3.6 0-6.5-2.9-6.8-6.5Z\" fill=\"#FFFFFF\" fill-opacity=\".55\" stroke=\"#9ED0E4\" stroke-width=\"2\"/>\n    <path d=\"M139.5 86h41l-4.8 56c-.2 2.8-2.4 5-5.2 5h-21c-2.8 0-5-2.2-5.2-5Z\" fill=\"url(#wtWater)\" opacity=\".85\"/>\n    <ellipse cx=\"160\" cy=\"86\" rx=\"20.5\" ry=\"4.6\" fill=\"#E6F6FC\" stroke=\"#9ED0E4\" stroke-width=\"1.2\"/>\n    <g fill=\"#FFFFFF\" fill-opacity=\".55\" stroke=\"#BFE3F2\" stroke-width=\"1\">\n      <rect x=\"145\" y=\"92\" width=\"14\" height=\"14\" rx=\"3.5\" transform=\"rotate(-12 152 99)\"/>\n      <rect x=\"161\" y=\"96\" width=\"13\" height=\"13\" rx=\"3.5\" transform=\"rotate(16 167 102)\"/>\n    </g>\n    <path d=\"M143 80 140 136\" stroke=\"#FFFFFF\" stroke-width=\"3.4\" stroke-linecap=\"round\" opacity=\".75\"/>\n    <ellipse cx=\"160\" cy=\"72\" rx=\"24\" ry=\"5\" fill=\"none\" stroke=\"#9ED0E4\" stroke-width=\"2\"/>\n  </g>\n</svg>",
  generic: "<svg viewBox=\"0 0 240 170\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"xMidYMid slice\">\n  <defs>\n    <radialGradient id=\"gnBg\" cx=\"50%\" cy=\"30%\" r=\"85%\">\n      <stop offset=\"0\" stop-color=\"#FFEEDB\"/><stop offset=\"1\" stop-color=\"#F7D9B0\"/>\n    </radialGradient>\n    <radialGradient id=\"gnPlate\" cx=\"42%\" cy=\"30%\" r=\"80%\">\n      <stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#F4E9D6\"/>\n    </radialGradient>\n  </defs>\n  <rect width=\"240\" height=\"170\" fill=\"url(#gnBg)\"/>\n  <circle cx=\"36\" cy=\"30\" r=\"24\" fill=\"#FFFFFF\" opacity=\".28\"/>\n  <circle cx=\"206\" cy=\"136\" r=\"30\" fill=\"#FFFFFF\" opacity=\".22\"/>\n  <ellipse cx=\"120\" cy=\"152\" rx=\"72\" ry=\"10\" fill=\"#7A3E12\" opacity=\".18\"/>\n  <circle cx=\"120\" cy=\"88\" r=\"66\" fill=\"url(#gnPlate)\" stroke=\"#E3D0B4\" stroke-width=\"2.5\"/>\n  <circle cx=\"120\" cy=\"88\" r=\"52\" fill=\"#FBF4E6\" stroke=\"#EFE2CC\" stroke-width=\"1.5\"/>\n  <path d=\"M94 82h52c0 20-11 32-26 32s-26-12-26-32Z\" fill=\"#FFFFFF\" stroke=\"#E0D0B6\" stroke-width=\"2\"/>\n  <path d=\"M88 82h64\" stroke=\"#E2571E\" stroke-width=\"4.5\" stroke-linecap=\"round\"/>\n  <path d=\"M106 70c-4-6 4-9 0-15M134 70c-4-6 4-9 0-15\" stroke=\"#E9A15A\" stroke-width=\"4\" stroke-linecap=\"round\" fill=\"none\"/>\n  <circle cx=\"120\" cy=\"98\" r=\"5\" fill=\"#E2571E\" opacity=\".55\"/>\n  <circle cx=\"108\" cy=\"102\" r=\"3\" fill=\"#F0B25E\" opacity=\".8\"/>\n</svg>",
};

function artSVG(key) { return ART[key] || ART.generic; }

/* ------------------------------ 유틸 ------------------------------ */
const STORE_KEY = 'kaokhamu-pos-state-v3';
const IDB_NAME = 'kaokhamu-pos';
const IDB_STORE = 'kv';
const APP_VERSION = 3;
const SHOP = {
  ko: '롱카오카무', th: 'ลองข้าวขาหมู',
  subKo: '프래 롱군 · อ.ลอง แพร่', subTh: 'อ.ลอง แพร่ · 프래 롱군',
  titleKo: '롱카오카무 POS', titleTh: 'ลองข้าวขาหมู POS'
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function uid(prefix) { return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function pad3(n) { return '#' + String(n).padStart(3, '0'); }
function dateKey(ts) {
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function fmtTime(ts) { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function fmtDT(ts) { const d = new Date(ts); return (d.getMonth() + 1) + '.' + d.getDate() + ' ' + fmtTime(ts); }
function baht(n) { return Number(n || 0).toLocaleString('en-US') + '฿'; }
function fileStamp() {
  const d = new Date();
  return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
}

/* ------------------------------ 언어 (ko 기본 / th / both) ------------------------------ */
const LANG_MODES = ['ko', 'th', 'both'];
function langMode() {
  const v = state && state.settings && state.settings.lang;
  return LANG_MODES.indexOf(v) >= 0 ? v : 'ko';
}
function isThMode() { return langMode() === 'th'; }
/* 일반 텍스트(버튼·토스트·aria 등)용: ko=한국어만, th=태국어만, both=한국어 · 태국어 */
function T(ko, th) {
  const L = langMode();
  if (L === 'th') return th || ko || '';
  if (L === 'both') return (ko && th && ko !== th) ? ko + ' · ' + th : (ko || th || '');
  return ko || th || '';
}
/* dt: 두 언어 표기를 괄호로 묶은 데이터 라벨 (사이즈·옵션·품목 이름) */
function dt(ko, th) {
  const L = langMode();
  if (L === 'th') return th || ko || '';
  if (L === 'both') return (ko && th && ko !== th) ? ko + ' (' + th + ')' : (ko || th || '');
  return ko || th || '';
}
/* HTML 인라인용 */
function tx(ko, th) {
  const L = langMode();
  if (L === 'th') return esc(th || ko);
  if (L === 'both' && th && th !== ko) return esc(ko) + ' <span class="th-inline">' + esc(th) + '</span>';
  return esc(ko);
}
/* HTML 2단(세로) 표기용 — 기존 .t-ko/.t-th 등 CSS 클래스를 그대로 사용 */
function txb(prefix, ko, th) {
  const L = langMode();
  const p = prefix ? prefix + '-' : '';
  if (L === 'th') return '<span class="' + p + 'ko">' + esc(th || ko) + '</span>';
  if (L === 'both' && th && th !== ko) return '<span class="' + p + 'ko">' + esc(ko) + '</span><span class="' + p + 'th">' + esc(th) + '</span>';
  return '<span class="' + p + 'ko">' + esc(ko) + '</span>';
}
/* HTML 주 표기/보조 표기 분리 (모달 제목·사이즈·옵션 등) */
function primary(ko, th) { return langMode() === 'th' ? (th || ko) : ko; }
function secondary(ko, th) { return (langMode() === 'both' && th && th !== ko) ? th : ''; }

/* ------------------------------ 기본 데이터 (v3) ------------------------------ */
function khamuphaloOptions() {
  return [
    { id: 'egg', label: '삶은 계란 추가', th: 'เพิ่มไข่ต้ม', price: 15 },
    { id: 'soup', label: '국물 많이/따로', th: 'แยกน้ำพะโล้', price: 0 },
    { id: 'sauce', label: '고추·마늘 소스 많이', th: 'พริกน้ำส้มเพิ่ม', price: 0 },
    { id: 'bag', label: '개별 포장', th: 'ใส่ถุง', price: 0 }
  ];
}
function defaultMenu() {
  return [
    {
      id: 'khaokhamu', ko: '카오카무', th: 'ข้าวขาหมู', art: 'khaokhamu', soldOut: false,
      sizes: [{ label: '기본', th: 'ธรรมดา', price: 50 }, { label: '곱빼기/피셋', th: 'พิเศษ', price: 60 }],
      options: [
        { id: 'egg', label: '삶은 계란 추가', th: 'เพิ่มไข่ต้ม', price: 15 },
        { id: 'lean', label: '살코기 위주', th: 'เอาแต่เนื้อ', price: 0 },
        { id: 'skin', label: '껍질·비계 많이', th: 'เพิ่มหนัง', price: 20 },
        { id: 'veg', label: '청경채·팍깟동 추가', th: 'เพิ่มผักกาดดอง', price: 15 },
        { id: 'bag', label: '개별 포장', th: 'ใส่ถุง', price: 0 }
      ]
    },
    {
      id: 'khamuphalo_s', ko: '카무파로 (소)', th: 'ขาหมูพะโล้ (เล็ก)', art: 'khamuphalo', soldOut: false,
      note: '1인용', noteTh: '1 ที่', sizes: [{ label: '기본', th: '', price: 80 }], options: khamuphaloOptions()
    },
    {
      id: 'khamuphalo_m', ko: '카무파로 (중)', th: 'ขาหมูพะโล้ (กลาง)', art: 'khamuphalo', soldOut: false,
      note: '2~3인용', noteTh: '2-3 ที่', sizes: [{ label: '기본', th: '', price: 140 }], options: khamuphaloOptions()
    },
    {
      id: 'khamuphalo_l', ko: '카무파로 (대)', th: 'ขาหมูพะโล้ (ใหญ่)', art: 'khamuphalo', soldOut: false,
      note: '3~5인용', noteTh: 'สำหรับ 3-5 ท่าน', sizes: [{ label: '기본', th: '', price: 200 }], options: khamuphaloOptions()
    },
    { id: 'rice', ko: '공깃밥', th: 'ข้าวเปล่า', art: 'rice', soldOut: false, sizes: [{ label: '기본', th: '', price: 10 }], options: [] },
    { id: 'water', ko: '생수', th: 'น้ำเปล่า', art: 'water', soldOut: false, sizes: [{ label: '기본', th: '', price: 10 }], options: [] }
  ];
}
const TABLE_SHAPES = {
  sq2: { ko: '2인 사각', th: 'โต๊ะเหลี่ยม 2 ที่', seats: 2, w: 13.5, h: 18 },
  sq4: { ko: '4인 사각', th: 'โต๊ะเหลี่ยม 4 ที่', seats: 4, w: 17.4, h: 24 },
  rect6: { ko: '6인 긴 테이블', th: 'โต๊ะยาว 6 ที่', seats: 6, w: 31, h: 17 },
  round: { ko: '원형', th: 'โต๊ะกลม', seats: 4, w: 17.5, h: 30 }
};
const TABLE_SHAPE_ORDER = ['sq2', 'sq4', 'rect6', 'round'];
function tableShape(t) { return TABLE_SHAPES[t && t.shape] || TABLE_SHAPES.sq4; }
/* 크기(%) 안전 범위 — 바닥(홀) 대비 가로·세로 비율 */
const TABLE_SIZE_LIMITS = { w: [8, 55], h: [8, 55] };
const ZONE_SIZE_LIMITS = { w: [6, 95], h: [6, 95] };
function defaultZones() {
  return {
    kitchen: { x: 72.6, y: 3, w: 25.4, h: 21.5, visible: false, labelKo: '주방', labelTh: 'ครัว · อาหารออกที่นี่' },
    entrance: { x: 2.6, y: 86.5, w: 14, h: 9, visible: false, labelKo: '입구', labelTh: 'ทางเข้า' }
  };
}
/* 주방·입구 구역은 기본 화면에서 숨김(visible:false). 메뉴 · 설정의 토글로 다시 켤 수 있다. */
function zoneVisible(kind) {
  const z = state && state.zones && state.zones[kind];
  return !!z && z.visible !== false;
}
const ZONES_HIDE_REV = 5; // 이 개정 이상이면 사용자가 켠 표시 상태를 그대로 존중한다.
/* 주방·입구 구역 프리셋 — 가게 구조에 맞게 가로형/세로형으로 전환 */
function zonePresetSize(kind, preset) {
  if (preset === 'v') return kind === 'kitchen' ? { w: 14, h: 34 } : { w: 10, h: 24 };
  return kind === 'kitchen' ? { w: 30, h: 16 } : { w: 18, h: 10 };
}
function defaultTables() {
  return [
    { id: 't1', no: 1, name: 'T1', seats: 4, shape: 'sq4', x: 4.5, y: 9, w: 17.4, h: 24 },
    { id: 't2', no: 2, name: 'T2', seats: 4, shape: 'sq4', x: 24.5, y: 9, w: 17.4, h: 24 },
    { id: 't3', no: 3, name: 'T3', seats: 4, shape: 'sq4', x: 44.5, y: 9, w: 17.4, h: 24 },
    { id: 't4', no: 4, name: 'T4', seats: 4, shape: 'sq4', x: 12, y: 46, w: 17.4, h: 24 },
    { id: 't5', no: 5, name: 'T5', seats: 4, shape: 'sq4', x: 36, y: 46, w: 17.4, h: 24 }
  ];
}
function freshState() {
  return {
    v: APP_VERSION,
    menu: defaultMenu(),
    tables: defaultTables(),
    zones: defaultZones(),
    zonesRev: ZONES_HIDE_REV,
    tableSeq: 5,
    orders: [],
    seq: { date: '', no: 0 },
    settings: {
      backupUrl: '', interval: 'manual', closeTime: '21:00', lastBackupAt: 0, lastBackupMsg: '',
      lastAttemptAt: 0, lastCloseBackupDate: '', lang: 'ko'
    }
  };
}

/* ------------------------------ 상태 ------------------------------ */
let state = freshState();
const ui = { tab: 'hall', editing: false, orderFilter: 'all' };
let sheet = null;      // 메뉴 선택 시트 { ctx, cart }
let modal = null;      // 현재 모달
let opt = null;        // 옵션 모달 상태 { menuId, sizeIdx, optIds, qty }
let pay = null;        // 결제 모달 상태 { orderId, method, received, step, result, finalize }
let editForm = null;   // 메뉴 편집 폼 상태
let tblForm = null;    // 테이블 편집 폼 상태 { tableId, name, seats, shape, w, h, err }
let zoneForm = null;   // 주방·입구 구역 편집 폼 상태 { kind, w, h, labelKo, labelTh, preset, err }
let dragState = null;  // 테이블·구역 드래그 상태
let suppressTableClickUntil = 0;
let backupBusy = false;
const uiMsg = { backupResult: null };
let idbTimer = null;

/* ------------------------------ 저장 / 불러오기 ------------------------------ */
function saveStateLocal() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch (err) { console.warn('localStorage 저장 실패', err); toast('기기 저장 공간이 부족해 저장하지 못했어요 · JSON 백업을 권장합니다', 'warn'); }
}
function saveState() {
  saveStateLocal();
  mirrorToIDB();
}
function mirrorToIDB() {
  if (!('indexedDB' in window)) return;
  clearTimeout(idbTimer);
  idbTimer = setTimeout(function () {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function () {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = function () {
        const db = req.result;
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(JSON.stringify(state), 'state');
          tx.oncomplete = function () { db.close(); };
          tx.onerror = function () { db.close(); };
        } catch (e) { db.close(); }
      };
      req.onerror = function () { };
    } catch (e) { }
  }, 180);
}
function migrate(s) {
  const base = freshState();
  s.v = APP_VERSION;
  s.settings = Object.assign({}, base.settings, s.settings || {});
  if (LANG_MODES.indexOf(s.settings.lang) < 0) s.settings.lang = 'ko';
  if (!Array.isArray(s.menu)) s.menu = base.menu;
  if (!Array.isArray(s.tables)) s.tables = base.tables;
  s.tables.forEach(function (t, i) {
    if (!t.no) t.no = i + 1;
    if (!t.name) t.name = 'T' + t.no;
    if (!t.shape || !TABLE_SHAPES[t.shape]) {
      t.shape = 'sq4';
      if (!t.seats) t.seats = 4;
    }
    if (!t.seats) t.seats = tableShape(t).seats;
    if (!t.w) t.w = tableShape(t).w;
    if (!t.h) t.h = tableShape(t).h;
  });
  if (!s.zones || typeof s.zones !== 'object') s.zones = defaultZones();
  const dz = defaultZones();
  // v5 마이그레이션: 이전 저장 상태에서는 주방·입구를 기본 화면에서 숨김(false)으로 한 번 전환한다.
  // 한 번 전환한 뒤에는(사용자가 설정에서 토글한 값) 그대로 유지한다.
  const forceHideZones = !(Number(s.zonesRev) >= ZONES_HIDE_REV);
  ['kitchen', 'entrance'].forEach(function (k) {
    const z = (s.zones[k] && typeof s.zones[k] === 'object') ? s.zones[k] : (s.zones[k] = {});
    const d = dz[k];
    if (forceHideZones || typeof z.visible !== 'boolean') z.visible = false;
    ['x', 'y', 'w', 'h'].forEach(function (f) { if (typeof z[f] !== 'number' || !isFinite(z[f])) z[f] = d[f]; });
    if (!z.labelKo) z.labelKo = d.labelKo;
    if (!z.labelTh) z.labelTh = d.labelTh;
    z.w = Math.round(clamp(z.w, ZONE_SIZE_LIMITS.w[0], ZONE_SIZE_LIMITS.w[1]) * 10) / 10;
    z.h = Math.round(clamp(z.h, ZONE_SIZE_LIMITS.h[0], ZONE_SIZE_LIMITS.h[1]) * 10) / 10;
    z.x = Math.round(clamp(z.x, 0, 100 - z.w) * 10) / 10;
    z.y = Math.round(clamp(z.y, 0, 100 - z.h) * 10) / 10;
  });
  s.zonesRev = ZONES_HIDE_REV;
  s.tables.forEach(function (t) {
    t.w = Math.round(clamp(Number(t.w) || tableShape(t).w, TABLE_SIZE_LIMITS.w[0], TABLE_SIZE_LIMITS.w[1]) * 10) / 10;
    t.h = Math.round(clamp(Number(t.h) || tableShape(t).h, TABLE_SIZE_LIMITS.h[0], TABLE_SIZE_LIMITS.h[1]) * 10) / 10;
    t.x = Math.round(clamp(Number(t.x) || 0, 0, 100 - t.w) * 10) / 10;
    t.y = Math.round(clamp(Number(t.y) || 0, 0, 100 - t.h) * 10) / 10;
  });
  if (!Array.isArray(s.orders)) s.orders = [];
  if (!s.seq) s.seq = base.seq;
  if (!s.tableSeq) s.tableSeq = s.tables.reduce(function (m, t) { return Math.max(m, Number(t.no) || 0); }, 0);
  return s;
}
/* 저장 데이터는 현재 버전(v3)만 읽는다. 이전 버전(v1·v2) 데이터는 새 기본 가격과 섞지 않도록 남겨 두고 새 기본값으로 시작한다. */
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.v === APP_VERSION) { state = migrate(parsed); return; }
    }
  } catch (err) { console.warn('상태 불러오기 실패', err); }
  state = freshState();
}
function tryLoadFromIDB() {
  if (!('indexedDB' in window)) return;
  try {
    if (localStorage.getItem(STORE_KEY)) return;
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = function () {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
    };
    req.onsuccess = function () {
      const db = req.result;
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const g = tx.objectStore(IDB_STORE).get('state');
        g.onsuccess = function () {
          db.close();
          if (!g.result) return;
          try {
            const p = JSON.parse(g.result);
            if (p && p.v === APP_VERSION) {
              state = migrate(p);
              saveStateLocal();
              render();
              toast('보조 저장소에서 이전 기록을 복원했어요', 'ok');
            }
          } catch (e) { }
        };
        g.onerror = function () { db.close(); };
      } catch (e) { db.close(); }
    };
    req.onerror = function () { };
  } catch (e) { }
}

/* ------------------------------ 계산 도우미 ------------------------------ */
function isOnline() { return navigator.onLine !== false; }
function lineTotal(it) {
  const extra = (it.options || []).reduce(function (s, o) { return s + (Number(o.price) || 0); }, 0);
  return ((Number(it.unitPrice) || 0) + extra) * (Number(it.qty) || 1);
}
function activeItems(o) { return o.items.filter(function (i) { return !i.canceled; }); }
function orderTotal(o) { return activeItems(o).reduce(function (s, it) { return s + lineTotal(it); }, 0); }
function itDesc(it) {
  const parts = [];
  if (it.sizeLabel && it.sizeLabel !== '기본') parts.push(dt(it.sizeLabel, it.sizeTh));
  (it.options || []).forEach(function (o) { parts.push(dt(o.label, o.th)); });
  return parts.join(' · ');
}
function itemsSummary(o) {
  const map = {};
  const order = [];
  activeItems(o).forEach(function (it) {
    const nm = dt(it.name, it.th);
    if (map[nm] == null) { map[nm] = 0; order.push(nm); }
    map[nm] += it.qty;
  });
  return order.map(function (n) { return n + ' ' + map[n]; }).join(' · ');
}
function typeKo(t) {
  const m = { store: ['매장', 'ทานในร้าน'], takeaway: ['포장', 'ใส่ถุง'], delivery: ['배달', 'ส่ง'], group: ['단체', 'กลุ่ม'] };
  const p = m[t] || [t, t];
  return T(p[0], p[1]);
}
function typeIcon(t) { return { store: 'store', takeaway: 'bag', delivery: 'delivery', group: 'group' }[t] || 'store'; }
function typeLabel(o) {
  if (o.type === 'store') return T('매장', 'ทานในร้าน') + ' · ' + (o.tableName || T('테이블', 'โต๊ะ'));
  return typeKo(o.type);
}
function elapsedMin(o) { return Math.max(0, Math.floor((Date.now() - o.createdAt) / 60000)); }
function queueOrders() {
  return state.orders.filter(function (o) { return !o.canceled && !o.completedAt; }).sort(function (a, b) { return a.createdAt - b.createdAt; });
}
function activeOrderForTable(tableId) {
  return state.orders.find(function (o) { return o.tableId === tableId && !o.canceled && !o.completedAt; }) || null;
}
function todayPaidOrders() {
  const k = dateKey(Date.now());
  return state.orders.filter(function (o) { return o.paidAt && dateKey(o.paidAt) === k; });
}
function validSalesOrders() { return todayPaidOrders().filter(function (o) { return !o.refunded; }); }
function salesSummary() {
  const list = validSalesOrders();
  const out = { total: 0, cash: 0, qr: 0, count: 0, types: { store: 0, takeaway: 0, delivery: 0, group: 0 }, menuQty: {}, menuTh: {} };
  list.forEach(function (o) {
    const t = orderTotal(o);
    out.total += t; out.count += 1;
    if (out.types[o.type] != null) out.types[o.type] += 1;
    if (o.paymentMethod === 'cash') out.cash += t; else out.qr += t;
    activeItems(o).forEach(function (it) {
      out.menuQty[it.name] = (out.menuQty[it.name] || 0) + it.qty;
      if (it.th && !out.menuTh[it.name]) out.menuTh[it.name] = it.th;
    });
  });
  return out;
}
function pendingBackupOrders() {
  return state.orders.filter(function (o) { return (o.paidAt || o.refunded) && !o.backedUp; });
}
function cartTotal() {
  if (!sheet) return 0;
  return sheet.cart.reduce(function (s, l) { return s + lineTotal(l); }, 0);
}
function nextOrderNo() {
  const today = dateKey(Date.now());
  if (!state.seq || state.seq.date !== today) state.seq = { date: today, no: 0 };
  state.seq.no += 1;
  return state.seq.no;
}
/* 주문 단계 — 결제와 전달/정산(최종 완료) 분리 */
function orderStage(o) {
  if (o.canceled) return 'canceled';
  if (o.completedAt) return 'done';
  if (o.paid && !o.served) return 'paid_wait';      // 결제 완료 · 서빙/전달 대기
  if (o.paid && o.served) return 'paid_served';     // 결제 완료 · 정산 대기(최종 완료 대기)
  if (!o.paid && o.served) return 'served_unpaid';  // 서빙 완료 · 미결제
  return 'cooking';
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

/* ------------------------------ DOM 교체 (스크롤 유지) ------------------------------ */
function replaceHTML(el, html) {
  if (!el) return;
  const saved = {};
  el.querySelectorAll('[data-scroll]').forEach(function (n) { saved[n.dataset.scroll] = n.scrollTop; });
  el.innerHTML = html;
  el.querySelectorAll('[data-scroll]').forEach(function (n) {
    const v = saved[n.dataset.scroll];
    if (v) n.scrollTop = v;
  });
}


/* ------------------------------ 렌더: 상단 ------------------------------ */
function applyBrand() {
  const L = langMode();
  const ko = document.getElementById('brandKo');
  const th = document.getElementById('brandTh');
  if (ko && th) {
    if (L === 'th') { ko.textContent = SHOP.th; th.textContent = 'ร้านข้าวขาหมู · อ.ลอง แพร่'; }
    else if (L === 'both') { ko.textContent = SHOP.ko; th.textContent = SHOP.th + ' · อ.ลอง แพร่ · 프래 롱군'; }
    else { ko.textContent = SHOP.ko; th.textContent = SHOP.subKo; }
  }
  document.title = L === 'th' ? SHOP.titleTh : (L === 'both' ? SHOP.ko + ' · ' + SHOP.th + ' POS' : SHOP.titleKo);
  document.documentElement.lang = L === 'th' ? 'th' : 'ko';
  document.body.dataset.lang = L;
  const tabsEl = document.getElementById('tabs');
  if (tabsEl) tabsEl.setAttribute('aria-label', T('주요 메뉴', 'เมนูหลัก'));
  const mainEl = document.getElementById('main');
  if (mainEl) mainEl.setAttribute('aria-label', T('화면', 'หน้าจอ'));
}

function tabLabel(koLong, koShort, thLong, thShort) {
  const L = langMode();
  if (L === 'th') return '<span class="t-ko"><span class="lbl-long">' + esc(thLong) + '</span><span class="lbl-short">' + esc(thShort) + '</span></span>';
  if (L === 'both') return '<span class="t-ko"><span class="lbl-long">' + esc(koLong) + '</span><span class="lbl-short">' + esc(koShort) + '</span></span><span class="t-th">' + esc(thLong) + '</span>';
  return '<span class="t-ko"><span class="lbl-long">' + esc(koLong) + '</span><span class="lbl-short">' + esc(koShort) + '</span></span>';
}

function renderTabs() {
  const q = queueOrders().length;
  const tabs = [
    { id: 'hall', icon: 'table', koL: '홀 · 주문', koS: '홀', thL: 'โต๊ะในร้าน', thS: 'โต๊ะ' },
    { id: 'orders', icon: 'orders', koL: '전체 주문 (대기 ' + q + ')', koS: '주문 ' + q, thL: 'ออเดอร์ทั้งหมด (รอ ' + q + ')', thS: 'ออเดอร์ ' + q },
    { id: 'sales', icon: 'sales', koL: '오늘 매출', koS: '매출', thL: 'ยอดขายวันนี้', thS: 'ยอดขาย' },
    { id: 'menu', icon: 'settings', koL: '메뉴 · 설정', koS: '설정', thL: 'เมนูและตั้งค่า', thS: 'ตั้งค่า' }
  ];
  const tabsEl = document.getElementById('tabs');
  tabsEl.innerHTML = '<div class="tabs-inner">' + tabs.map(function (t) {
    const on = ui.tab === t.id;
    return '<button type="button" class="tab ' + (on ? 'active' : '') + '" data-action="switch-tab" data-tab="' + t.id + '" aria-pressed="' + on + '">' +
      ic(t.icon, 'tab-ico', 2.0) +
      '<span class="tab-txt">' + tabLabel(t.koL, t.koS, t.thL, t.thS) + '</span></button>';
  }).join('') + '</div>';
}

function renderSync() {
  const online = isOnline();
  const pending = pendingBackupOrders().length;
  const dot = document.getElementById('syncDot');
  dot.className = 'sync-dot ' + (online ? (pending ? 'warn' : 'ok') : 'off');
  const koTitle = online
    ? (pending ? '온라인 · 미백업 ' + pending + '건' : '온라인 저장됨')
    : '오프라인 저장 중 · 미백업 ' + pending + '건';
  const thTitle = online
    ? (pending ? 'ออนไลน์ · รอซิงก์ ' + pending + ' รายการ' : 'ออนไลน์ · บันทึกแล้ว')
    : 'ออฟไลน์ · รอซิงก์ ' + pending + ' รายการ';
  const L = langMode();
  document.getElementById('syncTitle').textContent = L === 'th' ? thTitle : koTitle;
  document.getElementById('syncSub').textContent = L === 'both' ? thTitle : '';
  const backupBtn = document.getElementById('backupBtn');
  backupBtn.innerHTML = ic('upload', '', 2.2) + '<span class="lbl-long">' + esc(T('백업 / 동기화', 'สำรอง / ซิงก์')) + '</span><span class="lbl-short">' + esc(T('백업', 'สำรอง')) + '</span>';
}

/* ------------------------------ 렌더: 홀 · 주문 ------------------------------ */
function tableHTML(t, editing) {
  const o = activeOrderForTable(t.id);
  const pos = 'left:' + t.x + '%;top:' + t.y + '%;width:' + t.w + '%;height:' + t.h + '%';
  const sh = tableShape(t);
  const shapeCls = ' shape-' + (TABLE_SHAPES[t.shape] ? t.shape : 'sq4');
  const subText = txb('ts', t.seats + '인석 · ' + sh.ko, t.seats + ' ที่นั่ง · ' + sh.th);
  const editBtns = editing
    ? '<button type="button" class="edit-table" data-action="table-edit" data-id="' + t.id + '" aria-label="' + esc(T('테이블 설정', 'ตั้งค่าโต๊ะ')) + '">' + ic('edit', '', 2.4) + '</button>' +
      '<button type="button" class="del-table" data-action="delete-table" data-id="' + t.id + '" aria-label="' + esc(T('테이블 삭제', 'ลบโต๊ะ')) + '">' + ic('minus', '', 3) + '</button>' +
      '<span class="drag-handle" aria-hidden="true">' + ic('move', '', 2.2) + '</span>'
    : '';
  const dragTag = editing ? '<div class="drag-tag">' + ic('move', '', 2.4) + ' ' + esc(T('탭=설정 · 끌어서 이동', 'แตะ=ตั้งค่า · ลากเพื่อย้าย')) + '</div>' : '';
  if (!o) {
    return '<div class="tbl empty' + shapeCls + (editing ? ' edit' : '') + '" data-id="' + t.id + '" data-table="' + t.no + '" data-name="' + esc(t.name) + '" data-shape="' + esc(t.shape) + '" data-seats="' + t.seats + '" data-action="table-click" style="' + pos + '" role="button" tabindex="0" aria-label="' + esc(t.name + ' · ' + T('빈 테이블', 'ว่าง')) + '">' +
      dragTag +
      '<div class="tbl-top"><div><div class="t-name">' + esc(t.name) + '</div><div class="t-sub">' + subText + '</div></div><span class="st-pill">' + esc(T('빈 테이블', 'ว่าง')) + '</span></div>' +
      '<div class="tbl-mid-empty"><span class="plus-circle">' + ic('plus', '', 2.6) + '</span><span>' + esc(T('눌러서 주문 시작', 'กดเพื่อสั่ง')) + '</span></div>' +
      editBtns + '</div>';
  }
  const total = orderTotal(o);
  const paid = !!o.paid;
  const served = !!o.served;
  const stage = orderStage(o);
  const pill = stage === 'cooking' ? T('조리 중', 'กำลังทำ')
    : (stage === 'served_unpaid' ? T('서빙 완료', 'เสิร์ฟแล้ว') : T('결제 완료', 'ชำระแล้ว'));
  const mins = elapsedMin(o);
  const lines = activeItems(o).length;
  const urgent = mins >= 10 && !served;
  let botLeft;
  if (stage === 'served_unpaid') botLeft = '<span class="t-unpaid">' + esc(T('미결제', 'ยังไม่ชำระ')) + '</span>';
  else botLeft = '<span class="t-menu">' + esc(T('메뉴 ' + lines + '개', 'เมนู ' + lines + ' รายการ')) + '</span>';
  let botRight;
  if (paid) botRight = '<span class="t-amt paid-tag">' + esc(stage === 'paid_wait' ? T('전달 대기', 'รอส่งมอบ') : T('정산 대기', 'รอปิดโต๊ะ')) + '</span>';
  else botRight = '<span class="t-amt">' + baht(total) + '</span>';
  return '<div class="tbl busy' + shapeCls + (served ? ' served' : '') + (editing ? ' edit' : '') + (urgent ? ' urgent' : '') + '" data-id="' + t.id + '" data-table="' + t.no + '" data-name="' + esc(t.name) + '" data-shape="' + esc(t.shape) + '" data-seats="' + t.seats + '" data-stage="' + stage + '" data-action="table-click" style="' + pos + '" role="button" tabindex="0" aria-label="' + esc(t.name + ' · ' + pill + ' · ' + pad3(o.no) + ' · ' + baht(total)) + '">' +
    dragTag +
    '<div class="tbl-top"><div><div class="t-name">' + esc(t.name) + '</div><div class="t-sub">' + subText + '</div></div><span class="st-pill">' + esc(pill) + '</span></div>' +
    '<div class="tbl-mid"><span class="o-no">' + pad3(o.no) + '</span><span class="elapsed-t">' + ic('clock', '', 2.4) + (mins < 1 ? T('방금', 'เมื่อกี้') : T(mins + '분 경과', mins + ' นาที')) + '</span></div>' +
    '<div class="tbl-bot">' + botLeft + botRight + '</div>' +
    editBtns + '</div>';
}

function zoneHTML(kind, editing) {
  const z = state.zones[kind];
  if (!z || z.visible === false) return '';
  const isK = kind === 'kitchen';
  const vertical = z.h > z.w * 1.6;
  const pos = 'left:' + z.x + '%;top:' + z.y + '%;width:' + z.w + '%;height:' + z.h + '%';
  const ico = isK
    ? '<div class="zone-ico">' + ic('flame', '', 2.0) + '</div>'
    : ic('door', '', 2.0);
  const editBtn = editing
    ? '<button type="button" class="zone-edit" data-action="zone-edit" data-zone="' + kind + '" data-testid="zone-edit-' + kind + '" aria-label="' + esc(T((isK ? '주방' : '입구') + ' 설정', (isK ? 'ตั้งค่าครัว' : 'ตั้งค่าทางเข้า'))) + '">' + ic('edit', '', 2.4) + '</button>'
    : '';
  const aria = T((isK ? '주방 구역' : '입구 구역') + (editing ? ' · 끌어서 이동, 탭하면 설정' : ''), (isK ? 'พื้นที่ครัว' : 'ทางเข้า'));
  return '<div class="zone ' + kind + (vertical ? ' zone-vertical' : '') + (editing ? ' edit' : '') + '" data-zone="' + kind + '" data-testid="zone-' + kind + '" data-action="zone-click" style="' + pos + '" role="button" tabindex="' + (editing ? '0' : '-1') + '" aria-label="' + esc(aria) + '">' +
    ico + '<div class="zone-txt">' + txb('z', z.labelKo, z.labelTh) + '</div>' + editBtn + '</div>';
}

function hallEditHint() {
  const k = zoneVisible('kitchen'), e = zoneVisible('entrance');
  if (k && e) return tx('테이블·주방·입구를 끌어서 옮기세요 · 탭하면 설정', 'ลากโต๊ะ · ครัว · ทางเข้าเพื่อจัดผัง · แตะเพื่อตั้งค่า');
  if (k) return tx('테이블·주방을 끌어서 옮기세요 · 탭하면 설정', 'ลากโต๊ะ · ครัวเพื่อจัดผัง · แตะเพื่อตั้งค่า');
  if (e) return tx('테이블·입구를 끌어서 옮기세요 · 탭하면 설정', 'ลากโต๊ะ · ทางเข้าเพื่อจัดผัง · แตะเพื่อตั้งค่า');
  return tx('테이블을 끌어서 옮기세요 · 탭하면 크기/형태 설정', 'ลากโต๊ะเพื่อจัดผัง · แตะเพื่อตั้งค่าขนาด/รูปแบบ');
}

function hallHTML() {
  const editing = ui.editing;
  return '<div class="hall-head">' +
    '<div class="page-title">' + txb('pt', '홀 · 주문', 'โต๊ะในร้าน') + '</div>' +
    '<div class="quick-bar" role="group" aria-label="' + esc(T('빠른 주문', 'สั่งด่วน')) + '">' +
      '<button type="button" class="quick q-takeaway" data-action="quick-order" data-type="takeaway">' + ic('bag', '', 2.2) + '<span>+ ' + tx('포장', 'ใส่ถุง') + '</span><small>' + tx('테이크아웃', 'สั่งกลับบ้าน') + '</small></button>' +
      '<button type="button" class="quick q-delivery" data-action="quick-order" data-type="delivery">' + ic('delivery', '', 2.2) + '<span>+ ' + tx('배달', 'ส่ง') + '</span><small>' + tx('배달 주문', 'จัดส่ง') + '</small></button>' +
      '<button type="button" class="quick q-group" data-action="quick-order" data-type="group">' + ic('group', '', 2.2) + '<span>+ ' + tx('단체주문', 'สั่งกลุ่ม') + '</span><small>' + tx('여러 인분', 'หลายที่') + '</small></button>' +
    '</div>' +
    '<div class="edit-hint" data-testid="edit-hint">' + ic('move', '', 2.4) + ' ' + hallEditHint() + '</div>' +
    '<button type="button" class="add-table" data-action="add-table">' + ic('plus', '', 2.4) + ' ' + tx('테이블 추가', 'เพิ่มโต๊ะ') + '</button>' +
    '<button type="button" class="toggle ' + (editing ? 'on' : '') + '" data-action="toggle-edit" aria-pressed="' + editing + '">' +
      '<span class="switch"></span>' +
      '<span class="toggle-txt">' + txb('tg', '테이블 위치 편집', editing ? '편집 중 · 끄는 이동 / 탭 설정' : '켜면 드래그로 이동') + '</span>' +
    '</button>' +
  '</div>' +
  '<div class="floor-wrap"><div class="floor-scroll"><div class="floor" id="floor">' +
    zoneHTML('kitchen', editing) +
    zoneHTML('entrance', editing) +
    state.tables.map(function (t) { return tableHTML(t, editing); }).join('') +
    '<div class="legend"><span class="lg"><i class="ldot green"></i>' + tx('빈 테이블', 'ว่าง') + '</span><span class="lg"><i class="ldot orange"></i>' + tx('주문·식사 중', 'สั่งแล้ว · กำลังทาน') + '</span></div>' +
  '</div></div></div>';
}

/* ------------------------------ 렌더: 전체 주문 ------------------------------ */
function orderCardHTML(o) {
  const mins = elapsedMin(o);
  const urgent = mins >= 10 && !o.served;
  const paid = !!o.paid;
  const served = !!o.served;
  const stage = orderStage(o);
  const items = activeItems(o);
  const elapsedCls = urgent ? 'urgent' : (mins < 1 ? 'new' : '');
  const chips = [];
  if (served) chips.push('<span class="status-chip served">' + esc(T('서빙 완료', 'เสิร์ฟแล้ว')) + '</span>');
  if (stage === 'served_unpaid') chips.push('<span class="status-chip unpaid">' + esc(T('미결제', 'ยังไม่ชำระ')) + '</span>');
  if (stage === 'paid_wait') chips.push('<span class="status-chip paid">' + esc(T('결제 완료 · 서빙/전달 대기', 'ชำระแล้ว · รอเสิร์ฟ/ส่งมอบ')) + '</span>');
  if (stage === 'paid_served') chips.push('<span class="status-chip paid">' + esc(T('결제 완료 · 정산 대기', 'ชำระแล้ว · รอปิดโต๊ะ')) + '</span>');
  let serveBtn;
  if (stage === 'paid_wait') {
    serveBtn = '<button type="button" class="oc-btn serve long" data-action="order-serve" data-id="' + o.id + '"><span class="db-ico">' + ic('check', '', 2.8) + '</span><span class="oc-lbl">' + esc(T('전달 완료(최종 완료)', 'ส่งมอบ (ปิดออเดอร์)')) + '</span><small>' + esc(T('서빙 후 정리', 'เสิร์ฟแล้วปิด')) + '</small></button>';
  } else if (stage === 'paid_served') {
    serveBtn = '<button type="button" class="oc-btn serve" data-action="order-serve" data-id="' + o.id + '"><span class="db-ico">' + ic('check', '', 2.8) + '</span><span>' + esc(T('최종 완료', 'ปิดออเดอร์')) + '</span><small>' + esc(T('테이블 비우기', 'เคลียร์โต๊ะ')) + '</small></button>';
  } else if (stage === 'served_unpaid') {
    serveBtn = '<div class="oc-btn serve done" aria-disabled="true">' + ic('check', '', 2.8) + '<span>' + esc(T('서빙 완료됨', 'เสิร์ฟแล้ว')) + '</span></div>';
  } else {
    serveBtn = '<button type="button" class="oc-btn serve" data-action="order-serve" data-id="' + o.id + '"><span class="db-ico">' + ic('check', '', 2.8) + '</span><span>' + esc(T('조리/전달 완료', 'ทำเสร็จ/เสิร์ฟ')) + '</span><small>' + esc(T('음식 나감', 'อาหารออกแล้ว')) + '</small></button>';
  }
  return '<article class="ocard ' + (urgent ? 'urgent' : '') + '" data-order-id="' + o.id + '" data-no="' + pad3(o.no) + '" data-type="' + o.type + '" data-stage="' + stage + '">' +
    '<div class="oc-info" data-action="open-order" data-id="' + o.id + '" role="button" tabindex="0" aria-label="' + esc(pad3(o.no) + ' ' + T('주문서 열기', 'เปิดออเดอร์')) + '">' +
      '<div class="oc-row1">' +
        '<span class="oc-no">' + pad3(o.no) + '</span><span class="oc-time">' + fmtTime(o.createdAt) + '</span>' +
        '<span class="badge ' + o.type + '">' + ic(typeIcon(o.type), '', 2.2) + esc(typeLabel(o)) + '</span>' +
        chips.join('') +
        '<span class="elapsed ' + elapsedCls + '">' + ic('clock', '', 2.4) + (mins < 1 ? T('방금', 'เมื่อกี้') : T(mins + '분 경과', mins + ' นาที')) + '</span>' +
      '</div>' +
      '<div class="oc-items" data-scroll="oc-' + o.id + '">' +
        items.map(function (it) {
          return '<div class="oc-item">' + esc(dt(it.name, it.th)) + ' ×' + it.qty + (itDesc(it) ? ' <small>(' + esc(itDesc(it)) + ')</small>' : '') + '</div>';
        }).join('') +
      '</div>' +
      (o.note ? '<div class="oc-addr">' + ic('note', '', 2.0) + ' ' + esc(o.note) + '</div>' : '') +
      '<div class="oc-bottom"><span class="oc-total-label">' + tx('합계', 'รวม') + '</span><span class="oc-total">' + baht(orderTotal(o)) + '</span>' +
        (paid ? '<span class="prepaid-chip">' + esc((o.paymentMethod === 'cash' ? T('현금', 'เงินสด') : 'QR') + ' ' + T('선결제', 'ชำระแล้ว')) + '</span>' : '') + '</div>' +
    '</div>' +
    '<div class="oc-actions">' +
      serveBtn +
      (paid
        ? '<div class="oc-btn paid">' + ic('check', '', 2.6) + ' ' + esc(T('결제 완료', 'ชำระแล้ว')) + ' · ' + esc(o.paymentMethod === 'cash' ? T('현금', 'เงินสด') : 'QR') + '</div>'
        : '<button type="button" class="oc-btn pay" data-action="open-pay" data-id="' + o.id + '">' + esc(T('결제하기', 'ชำระเงิน')) + ' <small>' + baht(orderTotal(o)) + '</small></button>') +
      '<button type="button" class="oc-btn cancel" data-action="order-cancel" data-id="' + o.id + '">' + esc(T('주문 취소', 'ยกเลิกออเดอร์')) + '</button>' +
    '</div>' +
  '</article>';
}

function ordersHTML() {
  const all = queueOrders();
  const filters = [['all', '전체', 'ทั้งหมด'], ['store', '매장', 'ทานในร้าน'], ['takeaway', '포장', 'ใส่ถุง'], ['delivery', '배달', 'ส่ง'], ['group', '단체', 'กลุ่ม']];
  const counts = { all: all.length };
  filters.forEach(function (f) { if (f[0] !== 'all') counts[f[0]] = all.filter(function (o) { return o.type === f[0]; }).length; });
  const list = ui.orderFilter === 'all' ? all : all.filter(function (o) { return o.type === ui.orderFilter; });
  return '<div class="toolbar">' +
      '<div class="page-title">' + txb('pt', '전체 주문', 'ออเดอร์ทั้งหมด') + '</div>' +
      '<span class="count-pill" data-testid="queue-count">' + esc(T('대기', 'รอ')) + ' <b>' + all.length + '</b>' + esc(T('건', 'รายการ')) + (langMode() === 'both' ? ' <span class="th">· รอ ' + all.length + ' รายการ</span>' : '') + '</span>' +
      '<div class="filters" role="tablist" aria-label="' + esc(T('주문 구분 필터', 'ตัวกรองประเภท')) + '">' +
        filters.map(function (f) {
          const on = ui.orderFilter === f[0];
          return '<button type="button" role="tab" aria-selected="' + on + '" class="flt ' + (on ? 'on' : '') + '" data-action="set-filter" data-filter="' + f[0] + '">' + tx(f[1], f[2]) +
            (f[0] === 'all' ? '<span class="flt-note"><small>' + esc(T('(접수순)', '(เรียงตามเวลา)')) + '</small></span>' : '') + ' <small>' + counts[f[0]] + '</small></button>';
        }).join('') +
      '</div>' +
    '</div>' +
    '<div class="queue" data-scroll="queue">' +
      (list.length ? list.map(orderCardHTML).join('') :
        '<div class="empty-state"><span class="es-art">' + artSVG('khaokhamu') + '</span><div class="es-title">' + esc(ui.orderFilter === 'all' ? T('대기 중인 주문이 없어요', 'ยังไม่มีออเดอร์ที่รอ') : T(typeKo(ui.orderFilter) + ' 주문이 없어요', 'ไม่มีออเดอร์' + typeKo(ui.orderFilter))) + '</div><div class="es-sub">' + tx('홀 · 주문 탭에서 테이블이나 포장·배달·단체주문을 시작하세요', 'เริ่มสั่งจากแท็บโต๊ะในร้าน หรือปุ่มสั่งกลับบ้าน/ส่ง/กลุ่ม') + '</div></div>') +
    '</div>';
}

/* ------------------------------ 렌더: 오늘 매출 ------------------------------ */
function salesHTML() {
  const s = salesSummary();
  const pending = pendingBackupOrders().length;
  const today = todayPaidOrders().slice().sort(function (a, b) { return (b.paidAt || 0) - (a.paidAt || 0); });
  const now = new Date();
  const stamp = (now.getMonth() + 1) + '.' + now.getDate() + ' ' + fmtTime(now.getTime()) + ' ' + T('기준', 'ณ');
  const pct = function (v) { return s.total > 0 ? Math.round(v / s.total * 100) : 0; };
  const typeTotal = Math.max(1, s.count);
  const menuStats = Object.keys(s.menuQty).map(function (k) { return [k, s.menuQty[k], s.menuTh[k] || '']; }).sort(function (a, b) { return b[1] - a[1]; });
  const maxQ = menuStats.length ? menuStats[0][1] : 1;
  const mix = ['store', 'takeaway', 'delivery', 'group'].map(function (t) {
    return s.types[t] ? '<i class="' + t + '" style="width:' + (s.types[t] / typeTotal * 100) + '%"></i>' : '';
  }).join('');
  const backupState = pending
    ? T('미백업 ' + pending + '건 · 백업 필요', 'ยังไม่สำรอง ' + pending + ' รายการ · ต้องสำรอง')
    : (state.settings.lastBackupAt ? T('모두 백업됨 · ' + fmtDT(state.settings.lastBackupAt), 'สำรองครบแล้ว · ' + fmtDT(state.settings.lastBackupAt)) : T('백업 대기 없음', 'ไม่มีรายการรอสำรอง'));
  const typeBox = function (type, ko, th, icon) {
    return '<div class="sp-box ' + type + '"><span class="sp-l">' + ic(icon, '', 2.2) + tx(ko, th) + '</span><span class="sp-v" data-testid="sales-type-' + type + '">' + s.types[type] + '</span></div>';
  };
  return '<div class="sales-body">' +
    '<div class="sum-row">' +
      '<div class="sum-card hero">' +
        '<div class="sc-head">' + txb('sc', '오늘 총 매출', 'ยอดขายวันนี้') + '</div>' +
        '<div class="hero-amt" data-testid="sales-total">' + s.total.toLocaleString('en-US') + '<small>฿</small></div>' +
        '<div class="hero-meta"><span>' + esc(T('완료 ' + s.count + '건 · 평균 ' + baht(s.count ? Math.round(s.total / s.count) : 0), 'ชำระแล้ว ' + s.count + ' รายการ · เฉลี่ย ' + baht(s.count ? Math.round(s.total / s.count) : 0))) + '</span><span class="hero-chip">' + esc(stamp) + '</span></div>' +
      '</div>' +
      '<div class="sum-card">' +
        '<div class="sc-head">' + txb('sc', '완료 건수', 'ออเดอร์ที่ชำระแล้ว') + '</div>' +
        '<div class="big-num"><span data-testid="sales-count">' + s.count + '</span><small>' + esc(T('건', 'รายการ')) + '</small></div>' +
        '<div class="split">' +
          typeBox('store', '매장', 'ทานในร้าน', 'store') +
          typeBox('takeaway', '포장', 'ใส่ถุง', 'bag') +
          typeBox('delivery', '배달', 'ส่ง', 'delivery') +
          typeBox('group', '단체', 'กลุ่ม', 'group') +
        '</div>' +
        '<div class="mixbar">' + mix + '</div>' +
      '</div>' +
      '<div class="sum-card">' +
        '<div class="sc-head">' + txb('sc', '결제 수단별', 'วิธีชำระเงิน') + '</div>' +
        '<div class="pay-row">' +
          '<div class="pay-top"><span class="pay-name">' + ic('cash', '', 2.2) + ' ' + tx('현금', 'เงินสด') + '</span><span class="pay-amt"><span data-testid="sales-cash">' + s.cash.toLocaleString('en-US') + '</span>฿<span>' + pct(s.cash) + '%</span></span></div>' +
          '<div class="pbar cash"><i style="width:' + pct(s.cash) + '%"></i></div>' +
        '</div>' +
        '<div class="pay-row">' +
          '<div class="pay-top"><span class="pay-name">' + ic('qrcode', '', 2.2) + ' ' + tx('QR 계좌이체', 'โอน QR') + '</span><span class="pay-amt"><span data-testid="sales-qr">' + s.qr.toLocaleString('en-US') + '</span>฿<span>' + pct(s.qr) + '%</span></span></div>' +
          '<div class="pbar qr"><i style="width:' + pct(s.qr) + '%"></i></div>' +
        '</div>' +
      '</div>' +
      '<div class="sum-card menu-card">' +
        '<div class="sc-head">' + txb('sc', '메뉴별 판매', 'เมนูขายดี · จำนวนที่ขายได้') + '</div>' +
        (menuStats.length
          ? '<div class="menu-stats">' + menuStats.slice(0, 8).map(function (m) {
              return '<div class="ms-item"><div class="ms-top"><span>' + esc(dt(m[0], m[2])) + '</span><b>' + m[1] + esc(T('개', ' รายการ')) + '</b></div><div class="ms-bar"><i style="width:' + Math.round(m[1] / maxQ * 100) + '%"></i></div></div>';
            }).join('') + '</div>'
          : '<div class="ms-empty">' + esc(T('결제가 완료되면 메뉴별 판매 수량이 집계됩니다.', 'เมื่อมีการชำระเงิน จำนวนขายแยกตามเมนูจะแสดงที่นี่')) + '</div>') +
      '</div>' +
    '</div>' +

    '<div class="list-card">' +
      '<div class="lc-head">' +
        '<div class="lc-title">' + txb('lc', '완료된 주문 내역', 'รายการที่ชำระแล้ว') + '<span class="lc-count" data-testid="sales-list-count">' + today.length + esc(T('건', ' รายการ')) + '</span></div>' +
        '<div class="lc-actions">' +
          '<span class="backup-state ' + (pending ? '' : 'ok') + '" data-testid="sales-backup-state"><i></i>' + esc(backupState) + '</span>' +
          '<button type="button" class="lc-btn" data-action="export-json">' + ic('download', '', 2.0) + esc(T('JSON 저장', 'บันทึก JSON')) + '</button>' +
          '<button type="button" class="lc-btn" data-action="export-csv">' + ic('sheet', '', 2.0) + esc(T('CSV 저장', 'บันทึก CSV')) + '</button>' +
          '<button type="button" class="backup-btn" data-action="backup-now">' + ic('upload', '', 2.2) + esc(T('지금 백업', 'สำรองตอนนี้')) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="lrow lhead"><span>' + tx('시간', 'เวลา') + '</span><span>' + tx('주문', 'ออเดอร์') + '</span><span>' + tx('구분', 'ประเภท') + '</span><span>' + tx('메뉴 요약', 'รายการอาหาร') + '</span><span>' + tx('결제', 'ชำระ') + '</span><span class="r">' + tx('금액', 'ยอด') + '</span><span class="r">' + tx('관리', 'จัดการ') + '</span></div>' +
      '<div class="list-body" data-scroll="sales-list">' +
        (today.length ? today.map(function (o) {
          return '<div class="lrow item ' + (o.refunded ? 'refunded' : '') + '" data-order-id="' + o.id + '" data-no="' + pad3(o.no) + '" data-testid="sales-row">' +
            '<span class="l-time">' + fmtTime(o.paidAt) + '</span>' +
            '<span class="l-no">' + pad3(o.no) + '</span>' +
            '<span class="l-badge"><span class="badge ' + o.type + '">' + ic(typeIcon(o.type), '', 2.2) + esc(typeLabel(o)) + '</span></span>' +
            '<span class="l-menu">' + esc(itemsSummary(o)) + '</span>' +
            '<span class="l-pay"><span class="pay-chip ' + (o.paymentMethod === 'cash' ? 'cash' : 'qr') + '">' + ic(o.paymentMethod === 'cash' ? 'cash' : 'qrcode', '', 2.2) + esc(o.paymentMethod === 'cash' ? T('현금', 'เงินสด') : T('QR 계좌이체', 'โอน QR')) + '</span></span>' +
            '<span class="l-amt">' + baht(orderTotal(o)) + '</span>' +
            '<span class="l-manage">' + (o.refunded ? '<span class="refund-chip">' + esc(T('환불됨', 'คืนเงินแล้ว')) + '</span>' : '<button type="button" class="refund-btn" data-action="refund-order" data-id="' + o.id + '">' + esc(T('결제 취소(환불)', 'ยกเลิกชำระ (คืนเงิน)')) + '</button>') + '</span>' +
          '</div>';
        }).join('') : '<div class="sales-empty">' + esc(T('오늘 결제 완료된 주문이 아직 없어요. 주문을 결제하면 여기에 쌓입니다.', 'ยังไม่มีออเดอร์ที่ชำระวันนี้ เมื่อชำระเงินแล้วจะแสดงที่นี่')) + '</div>') +
      '</div>' +
    '</div>' +
  '</div>';
}

/* ------------------------------ 렌더: 메뉴 · 설정 ------------------------------ */
function settingsHTML() {
  const s = state.settings;
  const pending = pendingBackupOrders().length;
  const sum = salesSummary();
  const L = langMode();
  const langBtn = function (val, label, testid) {
    const on = L === val;
    return '<button type="button" class="' + (on ? 'on' : '') + '" data-action="set-lang" data-lang="' + val + '" data-testid="' + testid + '" aria-pressed="' + on + '">' + label + '</button>';
  };
  const zoneBtn = function (k, ko, th) {
    const on = zoneVisible(k);
    return '<button type="button" class="so-switch zone-toggle ' + (on ? 'on' : '') + '" data-action="toggle-zone-visible" data-zone="' + k + '" data-testid="zone-toggle-' + k + '" aria-pressed="' + on + '">' +
      '<i></i>' + tx(ko, th) + '</button>';
  };
  return '<div class="settings-body">' +
    '<section class="panel lang-panel" aria-label="' + esc(T('화면 언어', 'ภาษาของหน้าจอ')) + '">' +
      '<div class="panel-head">' +
        '<div>' + txb('pn', '화면 언어', 'ภาษาไทย / ภาษาเกาหลี') + '</div>' +
      '</div>' +
      '<div class="seg lang-seg" id="langSeg" data-testid="lang-seg" role="group" aria-label="' + esc(T('화면 언어 선택', 'เลือกภาษา')) + '">' +
        langBtn('ko', '한국어(기본)', 'lang-ko') +
        langBtn('th', 'ภาษาไทย(태국어)', 'lang-th') +
        langBtn('both', '한·태 병기', 'lang-both') +
      '</div>' +
      '<div class="set-help">' + tx('기본은 한국어입니다. 태국어만 또는 한·태 병기로 바꾸면 메뉴판·버튼·안내가 선택한 언어로 바뀌며 이 기기에 저장됩니다.', 'ค่าเริ่มต้นเป็นภาษาเกาหลี เปลี่ยนเป็นภาษาไทยหรือแสดงสองภาษาได้ เมนู ปุ่ม และข้อความจะเปลี่ยนตามและบันทึกในเครื่องนี้') + '</div>' +
    '</section>' +
    '<section class="panel display-panel" data-testid="zone-display-panel" aria-label="' + esc(T('매장 배치 표시', 'แสดงพื้นที่ร้าน')) + '">' +
      '<div class="panel-head">' +
        '<div>' + txb('pn', '매장 배치 표시', 'แสดงครัว · ทางเข้า') + '</div>' +
      '</div>' +
      '<div class="zone-toggle-row" role="group" aria-label="' + esc(T('주방·입구 표시', 'แสดงครัว · ทางเข้า')) + '">' +
        zoneBtn('kitchen', '주방 표시', 'แสดงครัว') +
        zoneBtn('entrance', '입구 표시', 'แสดงทางเข้า') +
      '</div>' +
      '<div class="set-help">' + tx('기본은 숨김입니다. 켜면 홀 화면에 주방·입구 구역이 나타나고, 테이블 위치 편집에서 끌어서 옮기거나 탭해서 크기·방향을 바꿀 수 있어요.', 'ค่าเริ่มต้นซ่อนอยู่ เปิดเพื่อให้พื้นที่ครัว · ทางเข้าปรากฏในหน้าร้าน แล้วลากย้ายหรือแตะเพื่อตั้งค่าขนาด/ทิศทางในโหมดจัดผังโต๊ะ') + '</div>' +
    '</section>' +
    '<section class="panel" aria-label="' + esc(T('메뉴 관리', 'จัดการเมนู')) + '">' +
      '<div class="panel-head">' +
        '<div>' + txb('pn', '메뉴 관리', 'จัดการเมนู · ชื่อ · ราคา · ตัวเลือก · หมด') + '</div>' +
        '<button type="button" class="add-menu-btn" data-action="menu-add">' + ic('plus', '', 2.4) + ' ' + tx('새 메뉴 추가', 'เพิ่มเมนูใหม่') + '</button>' +
      '</div>' +
      '<div class="menu-admin-list" data-scroll="menu-admin">' +
        state.menu.map(function (m) {
          const mainName = primary(m.ko, m.th);
          const subName = secondary(m.ko, m.th);
          const priceStr = m.sizes.map(function (x) { return dt(x.label, x.th) + ' ' + baht(x.price); }).join(' · ');
          const optCount = m.options.length ? ' · ' + T('옵션 ' + m.options.length + '개', 'ตัวเลือก ' + m.options.length) : '';
          return '<div class="ma-row ' + (m.soldOut ? 'soldout' : '') + '" data-id="' + m.id + '" data-testid="menu-row">' +
            '<div class="ma-thumb">' + artSVG(m.art) + '</div>' +
            '<div class="ma-main">' +
              '<div class="ma-ko">' + esc(mainName) + (m.soldOut ? ' <span class="ma-tag-sold">' + esc(T('품절', 'หมด')) + '</span>' : '') + '</div>' +
              '<div class="ma-th">' + esc(subName) + '</div>' +
              '<div class="ma-price">' + esc(priceStr) + esc(optCount) + '</div>' +
            '</div>' +
            '<div class="ma-actions">' +
              '<button type="button" class="so-switch ' + (m.soldOut ? 'on' : '') + '" data-action="toggle-soldout" data-id="' + m.id + '" aria-pressed="' + !!m.soldOut + '" aria-label="' + esc(mainName + ' ' + T('품절 전환', 'สลับสถานะหมด')) + '"><i></i>' + esc(T('품절', 'หมด')) + '</button>' +
              '<button type="button" class="ma-btn" data-action="menu-edit" data-id="' + m.id + '" aria-label="' + esc(mainName + ' ' + T('수정', 'แก้ไข')) + '">' + ic('edit', '', 2.0) + '</button>' +
              '<button type="button" class="ma-btn del" data-action="menu-delete" data-id="' + m.id + '" aria-label="' + esc(mainName + ' ' + T('삭제', 'ลบ')) + '">' + ic('trash', '', 2.0) + '</button>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</section>' +
    '<section class="panel setting-panel" aria-label="' + esc(T('백업 및 설정', 'สำรองและตั้งค่า')) + '">' +
      '<div class="panel-head">' +
        '<div>' + txb('pn', '백업 · 동기화 설정', 'สำรองข้อมูล · ตั้งค่าการสำรอง') + '</div>' +
      '</div>' +
      '<div class="set-block">' +
        '<label class="set-label" for="webhookInput">' + esc(T('Google Apps Script 웹훅 URL', 'URL เว็บฮุก Google Apps Script')) + '</label>' +
        '<input id="webhookInput" class="set-input" type="url" inputmode="url" placeholder="https://script.google.com/macros/s/.../exec" value="' + esc(s.backupUrl) + '" autocomplete="off" spellcheck="false">' +
        '<div class="set-help">' + tx('구글 시트로 자동 백업할 Apps Script 웹 앱 주소. 비워 두어도 기기 저장은 그대로 되고, JSON/CSV 저장으로 바로 백업할 수 있어요.', 'ที่อยู่เว็บแอป Apps Script สำหรับสำรองไป Google Sheets ถ้าเว้นว่างก็ยังบันทึกในเครื่องและสำรองเป็น JSON/CSV ได้') + '</div>' +
        '<button type="button" class="link-btn" data-action="show-gas">' + ic('copy', '', 2.0) + ' ' + tx('Apps Script 코드 보기 · 복사', 'ดู · คัดลอกโค้ด Apps Script') + '</button>' +
      '</div>' +
      '<div class="set-block">' +
        '<div class="set-label">' + esc(T('자동 백업 주기', 'รอบสำรองอัตโนมัติ')) + '</div>' +
        '<div class="seg" id="intervalSeg" role="group" aria-label="' + esc(T('자동 백업 주기', 'รอบสำรองอัตโนมัติ')) + '">' +
          [['manual', '수동', 'manual'], ['10', '10분마다', 'ทุก 10 นาที'], ['30', '30분마다', 'ทุก 30 นาที'], ['close', '마감 시', 'ตอนปิดร้าน']].map(function (it) {
            const on = s.interval === it[0];
            return '<button type="button" class="' + (on ? 'on' : '') + '" data-action="set-interval" data-val="' + it[0] + '" aria-pressed="' + on + '">' + tx(it[1], it[2]) + '</button>';
          }).join('') +
        '</div>' +
        (s.interval === 'close' ? '<input id="closeTimeInput" class="set-input time" type="time" value="' + esc(s.closeTime || '21:00') + '" aria-label="' + esc(T('영업 마감 시각', 'เวลาปิดร้าน')) + '">' : '') +
        '<div class="set-help">' + (s.interval === 'close' ? esc(T('영업 마감 시각이 지나면 오늘 매출을 한 번 자동 백업합니다. ', 'เมื่อเลยเวลาปิดร้าน ระบบจะสำรองยอดขายวันนี้หนึ่งครั้ง ')) : '') + tx('인터넷이 연결돼 있을 때만 전송됩니다. 오프라인이면 연결 후 다음 주기에 전송돼요.', 'ส่งเฉพาะเมื่อมีอินเทอร์เน็ต ถ้าออฟไลน์จะส่งในรอบถัดไปเมื่อเชื่อมต่อ') + '</div>' +
      '</div>' +
      '<div class="set-status">' +
        '<div class="ss-row"><span>' + tx('마지막 백업', 'สำรองล่าสุด') + '</span><b>' + esc(s.lastBackupAt ? fmtDT(s.lastBackupAt) : T('아직 없음', 'ยังไม่มี')) + '</b></div>' +
        '<div class="ss-row"><span>' + tx('미백업 내역', 'รายการยังไม่สำรอง') + '</span><b>' + pending + esc(T('건', ' รายการ')) + '</b></div>' +
        '<div class="ss-row"><span>' + tx('오늘 결제', 'ยอดชำระวันนี้') + '</span><b>' + sum.count + esc(T('건 · ', ' รายการ · ')) + baht(sum.total) + '</b></div>' +
        '<div class="ss-row"><span>' + tx('웹훅 URL', 'URL เว็บฮุก') + '</span><b>' + esc(s.backupUrl ? T('설정됨', 'ตั้งค่าแล้ว') : T('미설정', 'ยังไม่ตั้ง')) + '</b></div>' +
      '</div>' +
      '<div class="set-actions">' +
        '<button type="button" class="btn-primary small" data-action="save-settings">' + esc(T('설정 저장', 'บันทึกการตั้งค่า')) + '</button>' +
        '<button type="button" class="btn-second" data-action="backup-now">' + ic('upload', '', 2.0) + ' ' + esc(T('지금 백업', 'สำรองตอนนี้')) + '</button>' +
        '<button type="button" class="btn-second" data-action="export-json">' + ic('download', '', 2.0) + ' JSON</button>' +
        '<button type="button" class="btn-second" data-action="export-csv">' + ic('sheet', '', 2.0) + ' CSV</button>' +
        '<button type="button" class="btn-second" data-action="show-gas">' + ic('copy', '', 2.0) + ' ' + esc(T('Apps Script 코드', 'โค้ด Apps Script')) + '</button>' +
      '</div>' +
      '<div class="about-box">' +
        '<b>' + esc(T('오프라인 독립형 POS 안내', 'เกี่ยวกับ POS ออฟไลน์')) + '</b> ' +
        tx('이 앱은 인터넷 없이도 기기에서 모든 기능이 돌아가고, 주문·매출은 이 브라우저(기기)에 저장됩니다. 홈 화면에 추가하면 앱처럼 열 수 있어요. 기기를 바꾸거나 브라우저 데이터를 지우기 전에는 꼭 JSON 백업 파일을 저장해 두세요.', 'แอปนี้ทำงานได้โดยไม่ต้องใช้อินเทอร์เน็ต ออเดอร์และยอดขายบันทึกในเบราว์เซอร์ (เครื่องนี้) เพิ่มไปที่หน้าจอหลักเพื่อเปิดเหมือนแอป ก่อนเปลี่ยนเครื่องหรือล้างข้อมูลเบราว์เซอร์ควรบันทึกไฟล์ JSON ไว้') +
      '</div>' +
    '</section>' +
  '</div>';
}


/* ------------------------------ 렌더: 메뉴 선택 시트 + 장바구니 ------------------------------ */
function menuSubText(m) {
  if (m.sizes.length > 1) {
    return m.sizes.slice(1).map(function (s) { return dt(s.label, s.th) + ' ' + baht(s.price); }).join(' · ');
  }
  const bits = [];
  if (m.note) bits.push(dt(m.note, m.noteTh));
  if (m.options && m.options.length > 1) bits.push(T('옵션 ' + m.options.length + '개 선택', 'เลือกได้ ' + m.options.length + ' ตัวเลือก'));
  return bits.join(' · ');
}
function menuTileHTML(m) {
  const base = m.sizes[0] || { price: 0 };
  const sub = menuSubText(m);
  const mainName = primary(m.ko, m.th);
  const subName = secondary(m.ko, m.th);
  return '<button type="button" class="mtile ' + (m.soldOut ? 'soldout' : '') + '" data-action="menu-tile" data-id="' + m.id + '" data-soldout="' + (m.soldOut ? 1 : 0) + '" aria-disabled="' + !!m.soldOut + '" aria-label="' + esc(mainName + ' ' + baht(base.price) + (m.soldOut ? ' ' + T('품절', 'หมด') : '')) + '">' +
    '<span class="m-img">' + artSVG(m.art) + (m.soldOut ? '<span class="m-badge sold">' + esc(T('품절', 'หมด')) + '</span>' : '') + '</span>' +
    '<span class="m-body">' +
      '<span class="m-row"><span class="m-ko">' + esc(mainName) + '</span><span class="m-price">' + baht(base.price) + '</span></span>' +
      '<span class="m-th">' + esc(subName) + '</span>' +
      '<span class="m-sub">' + esc(sub) + '</span>' +
    '</span>' +
  '</button>';
}

function cartLineHTML(l) {
  const lt = lineTotal(l);
  const desc = [];
  if (l.sizeLabel && l.sizeLabel !== '기본') desc.push(dt(l.sizeLabel, l.sizeTh));
  l.options.forEach(function (o) { desc.push(dt(o.label, o.th) + (o.price ? ' +' + o.price + '฿' : '')); });
  const mainName = primary(l.name, l.th);
  const sizeTag = (l.sizeLabel && l.sizeLabel !== '기본') ? dt(l.sizeLabel, l.sizeTh) : '';
  return '<div class="ci" data-key="' + esc(l.key) + '">' +
    '<div class="ci-main">' +
      '<div class="ci-name">' + esc(mainName) + (sizeTag ? ' <em>' + esc(sizeTag) + '</em>' : '') + '</div>' +
      '<div class="ci-opt">' + esc(desc.join(' · ') || (langMode() === 'th' ? l.th : '')) + '</div>' +
    '</div>' +
    '<div class="ci-stepwrap">' +
      '<button type="button" class="ci-step" data-action="cart-dec" data-key="' + esc(l.key) + '" aria-label="' + esc(T('수량 줄이기', 'ลดจำนวน')) + '">' + ic('minus', '', 2.6) + '</button>' +
      '<span class="ci-qty" data-testid="cart-qty">' + l.qty + '</span>' +
      '<button type="button" class="ci-step plus" data-action="cart-inc" data-key="' + esc(l.key) + '" aria-label="' + esc(T('수량 늘리기', 'เพิ่มจำนวน')) + '">' + ic('plus', '', 2.6) + '</button>' +
    '</div>' +
    '<div class="ci-price">' + baht(lt) + '</div>' +
    '<button type="button" class="ci-del" data-action="cart-remove" data-key="' + esc(l.key) + '" aria-label="' + esc(T('삭제', 'ลบ')) + '">' + ic('close', '', 2.6) + '</button>' +
  '</div>';
}

function cartHTML() {
  const ctx = sheet.ctx;
  const lines = sheet.cart;
  const total = cartTotal();
  const count = lines.reduce(function (s, l) { return s + l.qty; }, 0);
  const isNonStore = ctx.mode !== 'add' && ctx.orderType !== 'store';
  const typeTag = ctx.mode === 'add' ? T('추가 주문', 'เพิ่มออเดอร์') : typeKo(ctx.orderType);
  const memoPlaceholder = ctx.orderType === 'delivery'
    ? T('손님 이름 · 전화 · 주소 (선택)', 'ชื่อลูกค้า · เบอร์โทร · ที่อยู่ (ไม่บังคับ)')
    : T('손님 이름 · 메모 (선택)', 'ชื่อลูกค้า · หมายเหตุ (ไม่บังคับ)');
  return '<div class="cart-head">' +
      '<div>' + txb('ch', '주문서', 'รายการสั่ง') + '</div>' +
      '<div class="ch-meta"><span class="ch-add">' + esc(typeTag) + '</span></div>' +
    '</div>' +
    (isNonStore ? '<input id="cartNote" class="cart-memo" type="text" maxlength="80" placeholder="' + esc(memoPlaceholder) + '" value="' + esc(ctx.note || '') + '" autocomplete="off">' : '') +
    '<div class="cart-sub"><span>' + tx('메뉴', 'รายการ') + '</span><span data-testid="cart-count">' + count + esc(T('개', ' รายการ')) + '</span></div>' +
    '<div class="cart-items" data-scroll="cart-items">' +
      (lines.length ? lines.map(cartLineHTML).join('') :
        '<div class="cart-empty"><span class="ce-art">' + artSVG('khaokhamu') + '</span><div><div class="ce-title">' + esc(T('아직 담긴 메뉴가 없어요', 'ยังไม่มีรายการ')) + '</div><div class="ce-sub">' + tx('메뉴를 눌러 담아주세요', 'กดเมนูเพื่อเพิ่ม') + '</div></div></div>') +
    '</div>' +
    '<div class="cart-total">' +
      '<div><div class="ct-label">' + tx('합계', 'รวม') + '</div><div class="ct-sub">' + esc(T('총 ' + count + '개 · 부가세 포함', 'ทั้งหมด ' + count + ' รายการ · รวม VAT')) + '</div></div>' +
      '<div class="ct-amt" data-testid="cart-total">' + baht(total) + '</div>' +
    '</div>' +
    '<label class="prepay-row"><input type="checkbox" id="prepayChk" ' + (ctx.prepay ? 'checked' : '') + '><span>' + tx('바로 선결제', 'ชำระเงินทันที') + ' <small>' + esc(T('주문 접수 후 결제 화면 열기', 'เปิดหน้าชำระเงินหลังรับออเดอร์')) + '</small></span></label>' +
    '<button type="button" class="btn-primary" data-action="cart-submit" ' + (lines.length ? '' : 'disabled') + '>' + esc(ctx.mode === 'add' ? T('추가 주문 접수', 'เพิ่มออเดอร์') : T('주문 접수', 'รับออเดอร์')) + '</button>';
}

function sheetHTML() {
  if (!sheet) return '';
  const ctx = sheet.ctx;
  let ctxLabel = '';
  let curTotal = null;
  if (ctx.mode === 'add') {
    const o = state.orders.find(function (x) { return x.id === ctx.orderId; });
    ctxLabel = (o ? (o.tableName || typeLabel(o)) : T('주문', 'ออเดอร์')) + ' · ' + T('추가 주문', 'เพิ่มออเดอร์');
    curTotal = o ? orderTotal(o) : null;
  } else if (ctx.orderType === 'store') {
    const t = state.tables.find(function (x) { return x.id === ctx.tableId; });
    ctxLabel = (t ? t.name : '?') + ' · ' + T('매장', 'ทานในร้าน');
  } else if (ctx.orderType === 'takeaway') ctxLabel = T('포장 주문', 'สั่งกลับบ้าน (ใส่ถุง)');
  else if (ctx.orderType === 'delivery') ctxLabel = T('배달 주문', 'สั่งส่ง');
  else if (ctx.orderType === 'group') ctxLabel = T('단체주문', 'สั่งกลุ่ม');
  return '<div class="sheet" data-view="menu-sheet" role="dialog" aria-modal="true" aria-label="' + esc(T('메뉴 선택', 'เลือกเมนู')) + '">' +
    '<header class="sheet-top">' +
      '<button type="button" class="sheet-close" data-action="menu-close" aria-label="' + esc(T('메뉴 선택 닫기', 'ปิดหน้าเลือกเมนู')) + '">' + ic('close', '', 2.4) + '</button>' +
      '<div class="st-title">' + tx('메뉴 선택', 'เลือกเมนู') + '</div>' +
      '<div class="ctx-chip">' + ic(ctx.mode === 'add' ? 'plus' : (ctx.orderType === 'store' ? 'store' : typeIcon(ctx.orderType)), '', 2.2) + ' ' + esc(ctxLabel) + '</div>' +
      '<div class="st-spacer"></div>' +
      (curTotal != null ? '<div class="st-total">' + esc(T('현재 주문', 'ออเดอร์ปัจจุบัน')) + ' <b>' + baht(curTotal) + '</b></div>' : '') +
    '</header>' +
    '<div class="menu-body">' +
      '<div class="menu-area"><div class="menu-grid" data-scroll="menu-grid">' + state.menu.map(menuTileHTML).join('') + '</div></div>' +
      '<aside class="cart" aria-label="' + esc(T('주문서', 'รายการสั่ง')) + '">' + cartHTML() + '</aside>' +
    '</div>' +
  '</div>';
}

/* ------------------------------ 렌더: 모달들 ------------------------------ */
function optionModalHTML() {
  if (!opt) return '';
  const m = state.menu.find(function (x) { return x.id === opt.menuId; });
  if (!m) return '';
  const size = m.sizes[opt.sizeIdx] || m.sizes[0];
  const selOpts = m.options.filter(function (o) { return opt.optIds.indexOf(o.id) >= 0; });
  const unit = size.price + selOpts.reduce(function (s, o) { return s + o.price; }, 0);
  const total = unit * opt.qty;
  const parts = [];
  if (m.sizes.length > 1) parts.push(dt(size.label, size.th) + ' ' + baht(size.price));
  selOpts.forEach(function (o) { parts.push(dt(o.label, o.th) + (o.price ? ' +' + o.price + '฿' : '')); });
  const mainName = primary(m.ko, m.th);
  const subName = secondary(m.ko, m.th);
  return '<div class="overlay" data-overlay="option">' +
    '<div class="modal opt-modal" role="dialog" aria-modal="true" aria-label="' + esc(mainName + ' ' + T('옵션 선택', 'เลือกตัวเลือก')) + '">' +
      '<div class="m-head">' +
        '<div class="m-thumb">' + artSVG(m.art) + '</div>' +
        '<div><div class="mt-ko">' + esc(mainName) + '</div><div class="mt-th">' + esc(subName) + '</div></div>' +
        '<button type="button" class="m-close" data-action="opt-close" aria-label="' + esc(T('닫기', 'ปิด')) + '">' + ic('close', '', 2.4) + '</button>' +
      '</div>' +
      (m.sizes.length > 1
        ? '<div class="m-label">' + tx('크기 선택', 'เลือกขนาด') + '</div>' +
          '<div class="m-sizes">' + m.sizes.map(function (s, i) {
            const on = i === opt.sizeIdx;
            const sMain = primary(s.label, s.th || s.label);
            const sSub = secondary(s.label, s.th);
            return '<button type="button" class="size-opt ' + (on ? 'on' : '') + '" data-action="opt-size" data-idx="' + i + '" aria-pressed="' + on + '">' +
              (on ? '<span class="so-check">' + ic('check', '', 3) + '</span>' : '') +
              '<span><span class="so-ko">' + esc(sMain) + '</span>' + (sSub ? '<span class="so-th">' + esc(sSub) + '</span>' : '') + '</span>' +
              '<span class="so-price">' + baht(s.price) + '</span></button>';
          }).join('') + '</div>'
        : '') +
      (m.options.length
        ? '<div class="m-label">' + tx('추가 옵션', 'ตัวเลือกเพิ่ม') + '<em>' + esc(T('여러 개 선택 가능', 'เลือกได้หลายอย่าง')) + '</em></div>' +
          '<div class="m-opts">' + m.options.map(function (o) {
            const on = opt.optIds.indexOf(o.id) >= 0;
            const oMain = primary(o.label, o.th);
            const oSub = secondary(o.label, o.th);
            return '<button type="button" class="opt ' + (on ? 'on' : '') + '" data-action="opt-toggle" data-id="' + o.id + '" aria-pressed="' + on + '">' +
              '<span class="cb">' + (on ? ic('check', '', 3) : '') + '</span>' +
              '<span><span class="opt-ko">' + esc(oMain) + (o.price > 0 ? ' <b>+' + o.price + '฿</b>' : '') + '</span>' + (oSub ? '<span class="opt-th">' + esc(oSub) + '</span>' : '') + '</span></button>';
          }).join('') + '</div>'
        : '') +
      '<div class="m-foot">' +
        '<div class="qty">' +
          '<button type="button" class="q-btn" data-action="opt-qty-minus" aria-label="' + esc(T('수량 줄이기', 'ลดจำนวน')) + '">' + ic('minus', '', 2.4) + '</button>' +
          '<span class="q-num" data-testid="opt-qty">' + opt.qty + '</span>' +
          '<button type="button" class="q-btn plus" data-action="opt-qty-plus" aria-label="' + esc(T('수량 늘리기', 'เพิ่มจำนวน')) + '">' + ic('plus', '', 2.4) + '</button>' +
        '</div>' +
        '<div class="m-sum"><div class="ms-line">' + esc(parts.join(' + ') || T('기본', 'ธรรมดา')) + '</div><div class="ms-amt">' + tx('합계', 'รวม') + ' <b data-testid="opt-total">' + baht(total) + '</b></div></div>' +
      '</div>' +
      '<button type="button" class="m-add" data-action="opt-add">' + esc(T('주문서에 담기', 'ใส่รายการ')) + '</button>' +
    '</div>' +
  '</div>';
}

function paymentModalHTML() {
  if (!pay) return '';
  const o = state.orders.find(function (x) { return x.id === pay.orderId; });
  if (!o) return '';
  const total = orderTotal(o);
  const finalize = pay.finalize !== false;
  if (pay.step === 'success' && pay.result) {
    const r = pay.result;
    const subMsg = r.completed
      ? T('결제와 최종 완료까지 처리했어요', 'ชำระเงินและปิดออเดอร์เรียบร้อย')
      : (r.stage === 'paid_wait' ? T('결제 완료 · 서빙/전달 후 최종 완료해 주세요', 'ชำระแล้ว · เมนูรอเสิร์ฟ/ส่งมอบ') : T('결제만 완료 · 주문은 유지됩니다', 'ชำระแล้ว · ออเดอร์ยังคงอยู่'));
    return '<div class="overlay" data-overlay="payment"><div class="modal pay-modal" role="dialog" aria-modal="true" aria-label="' + esc(T('결제 완료', 'ชำระเงินแล้ว')) + '">' +
      '<div class="pay-success">' +
        '<div class="ps-ico">' + ic('check', '', 3) + '</div>' +
        '<div class="ps-title">' + esc(T('결제 완료', 'ชำระเงินแล้ว')) + '</div>' +
        '<div class="ps-sub">' + esc(T('현금', 'เงินสด') + ' · ' + pad3(r.no) + ' · ' + baht(r.total) + ' · ' + subMsg) + '</div>' +
        '<div class="ps-change-label">' + tx('거스름돈', 'เงินทอน') + '</div>' +
        '<div class="ps-change" data-testid="pay-success-change">' + baht(r.change) + '</div>' +
        '<div class="ps-received">' + esc(T('받은 금액', 'รับเงิน') + ' ' + baht(r.received) + ' − ' + T('결제 금액', 'ยอดชำระ') + ' ' + baht(r.total)) + '</div>' +
        '<button type="button" class="btn-primary" data-action="pay-success-close">' + esc(T('확인', 'ตกลง')) + '</button>' +
      '</div>' +
    '</div></div>';
  }
  const received = pay.received || 0;
  const change = received - total;
  const isCash = pay.method === 'cash';
  const finalizeRow = o.served
    ? '<label class="pay-finalize" data-testid="pay-finalize"><input type="checkbox" id="payFinalizeChk" ' + (finalize ? 'checked' : '') + '>' +
        '<span>' + esc(T('결제와 함께 최종 완료(테이블 비우기)', 'ชำระเงินและปิดออเดอร์ (เคลียร์โต๊ะ) ทันที')) + '</span>' +
        '<small>' + esc(T('체크 해제 시 결제만 완료 · 주문 유지', 'ยกเลิกเครื่องหมาย: ชำระเงินอย่างเดียว ออเดอร์ยังอยู่')) + '</small></label>'
    : '';
  return '<div class="overlay" data-overlay="payment">' +
    '<div class="modal pay-modal" role="dialog" aria-modal="true" aria-label="' + esc(T('결제', 'ชำระเงิน') + ' · ' + pad3(o.no)) + '">' +
      '<div class="pay-head">' +
        '<div style="min-width:0">' +
          '<div class="ph-ko">' + esc(T('결제', 'ชำระเงิน') + ' · ' + pad3(o.no)) + '</div>' +
          '<div class="ph-sub">' + esc(typeLabel(o) + (o.served ? ' · ' + T('서빙 완료', 'เสิร์ฟแล้ว') : '') + ' · ' + itemsSummary(o)) + '</div>' +
        '</div>' +
        '<div class="ph-amt" data-testid="pay-total">' + baht(total) + '</div>' +
        '<button type="button" class="m-close" data-action="pay-close" aria-label="' + esc(T('결제 닫기', 'ปิดหน้าชำระเงิน')) + '">' + ic('close', '', 2.4) + '</button>' +
      '</div>' +
      finalizeRow +
      '<div class="pay-tabs">' +
        '<button type="button" class="pay-tab qr ' + (!isCash ? 'on' : '') + '" data-action="pay-method" data-method="qr" aria-pressed="' + !isCash + '">' + ic('qrcode', '', 2.2) + ' ' + esc(T('QR 결제', 'ชำระผ่าน QR')) + ' <small>PromptPay</small></button>' +
        '<button type="button" class="pay-tab cash ' + (isCash ? 'on' : '') + '" data-action="pay-method" data-method="cash" aria-pressed="' + isCash + '">' + ic('cash', '', 2.2) + ' ' + esc(T('현금', 'เงินสด')) + '</button>' +
      '</div>' +
      (isCash
        ? '<div class="pay-body cash-pane">' +
            '<div class="cash-left">' +
              '<div class="recv-label">' + tx('받은 금액', 'รับเงิน') + '</div>' +
              '<div class="recv-amt" data-testid="recv-amt">' + baht(received) + '</div>' +
              '<div class="bills">' +
                [20, 50, 100, 500, 1000].map(function (v) { return '<button type="button" class="bill" data-action="pay-bill" data-val="' + v + '">+' + v.toLocaleString('en-US') + '฿</button>'; }).join('') +
                '<button type="button" class="bill exact" data-action="pay-exact">' + esc(T('딱 맞게', 'พอดี')) + '</button>' +
                '<button type="button" class="bill clear" data-action="pay-clear">' + esc(T('지우기', 'ล้าง')) + '</button>' +
              '</div>' +
              '<div class="keypad">' +
                [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) { return '<button type="button" class="key" data-action="pay-key" data-key="' + d + '">' + d + '</button>'; }).join('') +
                '<button type="button" class="key" data-action="pay-key" data-key="00">00</button>' +
                '<button type="button" class="key" data-action="pay-key" data-key="0">0</button>' +
                '<button type="button" class="key back" data-action="pay-key" data-key="back" aria-label="' + esc(T('한 자리 지우기', 'ลบหนึ่งหลัก')) + '">' + ic('backspace', '', 2.2) + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="cash-right">' +
              '<div class="change-label">' + tx('거스름돈', 'เงินทอน') + '</div>' +
              '<div class="change-amt ' + (change < 0 ? 'short' : '') + '" data-testid="change-amt">' + (change < 0 ? esc(T('부족', 'ขาด')) + ' ' + baht(-change) : baht(change)) + '</div>' +
              '<div class="change-hint">' + esc(T('받은 금액 − 결제 금액', 'เงินที่รับ − ยอดชำระ')) + '</div>' +
              '<div class="pay-breakdown"><span>' + tx('결제 금액', 'ยอดชำระ') + ' <b>' + baht(total) + '</b></span><span>' + tx('받은 금액', 'รับเงิน') + ' <b data-testid="recv-amt-side">' + baht(received) + '</b></span></div>' +
              '<button type="button" class="btn-primary pay-confirm" data-action="cash-confirm" ' + (received >= total ? '' : 'disabled') + '>' + esc(T('현금 계산 완료', 'รับเงินสดแล้ว')) + '</button>' +
            '</div>' +
          '</div>'
        : '<div class="pay-body qr-pane">' +
            '<div class="qr-info">' + ic('qrcode', '', 2.0) + '<span>' + esc(T('손님이 매장 PromptPay QR로 ', 'ตรวจว่า ลูกค้าโอนผ่าน PromptPay QR ของร้าน ')) + '<b>' + baht(total) + '</b>' + esc(T('를 보냈는지 확인한 뒤 아래 버튼을 누르세요.', ' แล้วหรือยัง จากนั้นกดปุ่มด้านล่าง')) + '</span></div>' +
            '<button type="button" class="btn-primary qr-btn" data-action="qr-confirm">' + esc(T('QR 계산 완료', 'รับเงิน QR แล้ว')) + '</button>' +
            '<div class="qr-help">' + esc(T('QR 이미지는 매장에 출력해 둔 것을 사용합니다 · 1탭으로 결제 완료', 'ใช้ QR ที่พิมพ์ติดไว้ที่ร้าน · จบการชำระใน 1 แตะ')) + '</div>' +
          '</div>') +
    '</div>' +
  '</div>';
}

function orderModalHTML() {
  if (!modal || modal.kind !== 'order') return '';
  const o = state.orders.find(function (x) { return x.id === modal.orderId; });
  if (!o || o.canceled) return '';
  const items = o.items.map(function (it, idx) { return Object.assign({}, it, { idx: idx }); }).filter(function (it) { return !it.canceled; });
  const total = orderTotal(o);
  const mins = elapsedMin(o);
  const stage = orderStage(o);
  let statusTxt, statusCls;
  if (stage === 'paid_wait') { statusTxt = T('결제 완료 · 서빙/전달 대기', 'ชำระแล้ว · รอเสิร์ฟ/ส่งมอบ'); statusCls = 'paid'; }
  else if (stage === 'paid_served') { statusTxt = T('결제 완료 · 정산 대기', 'ชำระแล้ว · รอปิดโต๊ะ'); statusCls = 'paid'; }
  else if (stage === 'served_unpaid') { statusTxt = T('서빙 완료 · 미결제', 'เสิร์ฟแล้ว · ยังไม่ชำระ'); statusCls = 'served'; }
  else { statusTxt = T('조리 중', 'กำลังทำ'); statusCls = ''; }
  let actions = '';
  if (!o.paid) actions += '<button type="button" class="btn-second" data-action="order-add-items" data-id="' + o.id + '">+ ' + esc(T('추가 주문', 'เพิ่มออเดอร์')) + '</button>';
  if (!o.served) actions += '<button type="button" class="btn-second accent" data-action="order-serve" data-id="' + o.id + '">' + esc(o.paid ? T('전달 완료(최종 완료)', 'ส่งมอบ (ปิดออเดอร์)') : T('조리/전달 완료', 'ทำเสร็จ/เสิร์ฟแล้ว')) + '</button>';
  if (!o.paid) actions += '<button type="button" class="btn-primary" data-action="order-pay" data-id="' + o.id + '">' + esc(T('결제하기', 'ชำระเงิน')) + '</button>';
  else if (o.served) actions += '<button type="button" class="btn-primary" data-action="order-serve" data-id="' + o.id + '">' + esc(T('최종 완료', 'ปิดออเดอร์')) + '</button>';
  else actions += '<button type="button" class="btn-primary" data-action="order-serve" data-id="' + o.id + '">' + esc(T('전달 완료(최종 완료)', 'ส่งมอบ (ปิดออเดอร์)')) + '</button>';
  return '<div class="overlay" data-overlay="order">' +
    '<div class="modal order-modal" role="dialog" aria-modal="true" aria-label="' + esc(o.tableName || typeLabel(o)) + '">' +
      '<div class="om-head">' +
        '<div style="min-width:0">' +
          '<div class="om-title">' + esc(o.tableName || typeLabel(o)) + ' <span class="om-no">' + pad3(o.no) + '</span></div>' +
          '<div class="om-sub">' + esc(typeKo(o.type) + ' · ' + fmtTime(o.createdAt) + ' ' + T('접수', 'รับ') + ' · ' + (mins < 1 ? T('방금', 'เมื่อกี้') : T(mins + '분 경과', mins + ' นาที')) + (o.note ? ' · ' + o.note : '')) + '</div>' +
        '</div>' +
        '<span class="status-chip ' + statusCls + '" data-testid="order-status">' + esc(statusTxt) + '</span>' +
        '<button type="button" class="m-close" data-action="modal-close" aria-label="' + esc(T('닫기', 'ปิด')) + '">' + ic('close', '', 2.4) + '</button>' +
      '</div>' +
      '<div class="om-items" data-scroll="om-items">' +
        items.map(function (it) {
          return '<div class="om-item" data-item-idx="' + it.idx + '">' +
            '<span class="qty-badge">×' + it.qty + '</span>' +
            '<div class="oi-main">' +
              '<div class="oi-name">' + esc(primary(it.name, it.th)) + (it.sizeLabel && it.sizeLabel !== '기본' ? ' <em>' + esc(dt(it.sizeLabel, it.sizeTh)) + '</em>' : '') + '</div>' +
              (itDesc(it) ? '<div class="oi-opt">' + esc(itDesc(it)) + '</div>' : '') +
            '</div>' +
            '<div class="oi-price">' + baht(lineTotal(it)) + '</div>' +
            (!o.paid ? '<button type="button" class="oi-cancel" data-action="cancel-item" data-idx="' + it.idx + '">' + esc(T('항목 취소', 'ยกเลิกรายการ')) + '</button>' : '') +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="om-total"><span>' + tx('합계', 'รวม') + '</span><b>' + baht(total) + '</b></div>' +
      (o.paid ? '<div class="om-paid-note">' + esc((o.paymentMethod === 'cash' ? T('현금', 'เงินสด') : 'QR') + ' ' + T('결제 완료', 'ชำระแล้ว') + ' · ' + baht(o.paidAmount)) + '</div>' : '') +
      '<div class="om-actions">' + actions + '</div>' +
      '<button type="button" class="om-cancel-link" data-action="order-cancel" data-id="' + o.id + '">' + esc(T('주문 취소', 'ยกเลิกออเดอร์')) + '</button>' +
    '</div>' +
  '</div>';
}

function confirmModalHTML() {
  const m = modal;
  return '<div class="overlay" data-overlay="confirm">' +
    '<div class="modal confirm-modal" role="alertdialog" aria-modal="true" aria-label="' + esc(m.title) + '">' +
      '<div class="cf-title">' + esc(m.title) + '</div>' +
      '<div class="cf-msg">' + esc(m.message) + '</div>' +
      '<div class="cf-actions">' +
        '<button type="button" class="btn-second" data-action="confirm-no">' + esc(m.cancelLabel || T('닫기', 'ปิด')) + '</button>' +
        '<button type="button" class="' + (m.danger ? 'btn-danger' : 'btn-primary') + '" data-action="confirm-yes">' + esc(m.okLabel || T('확인', 'ตกลง')) + '</button>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function editModalHTML() {
  const f = editForm;
  if (!f) return '';
  const arts = [['khaokhamu', '카오카무'], ['khamuphalo', '카무파로'], ['egg', '삶은 계란'], ['pakkatdong', '팍깟동'], ['rice', '공깃밥'], ['thaitea', '타이티'], ['water', '생수'], ['generic', T('기본 접시', 'จาน 기본')]];
  return '<div class="overlay" data-overlay="edit-menu">' +
    '<div class="modal edit-modal" role="dialog" aria-modal="true" aria-label="' + (f.mode === 'add' ? esc(T('새 메뉴 추가', 'เพิ่มเมนูใหม่')) : esc(T('메뉴 수정', 'แก้ไขเมนู'))) + '">' +
      '<div class="m-head">' +
        '<div class="em-title" data-testid="edit-title">' + esc(f.mode === 'add' ? T('새 메뉴 추가', 'เพิ่มเมนูใหม่') : T('메뉴 수정', 'แก้ไขเมนู')) + '</div>' +
        '<button type="button" class="m-close" data-action="edit-cancel" aria-label="' + esc(T('닫기', 'ปิด')) + '">' + ic('close', '', 2.4) + '</button>' +
      '</div>' +
      '<form id="editForm" data-art="' + esc(f.art) + '" onsubmit="return false" autocomplete="off">' +
        '<div class="form-grid">' +
          '<div class="field"><label for="efKo">' + esc(T('한국어 이름', 'ชื่อภาษาเกาหลี')) + '</label><input id="efKo" class="f-input" data-ef="ko" type="text" maxlength="30" placeholder="예: 카오카무" value="' + esc(f.ko) + '"></div>' +
          '<div class="field"><label for="efTh">' + esc(T('태국어 이름', 'ชื่อภาษาไทย')) + '</label><input id="efTh" class="f-input" data-ef="th" type="text" maxlength="40" placeholder="เช่น ข้าวขาหมู" value="' + esc(f.th) + '"></div>' +
        '</div>' +
        '<div class="f-sec">' +
          '<div class="f-sec-title"><span>' + esc(T('가격', 'ราคา')) + ' <em>' + esc(T('크기·구분별로 추가 (첫 번째가 기본 가격)', 'เพิ่มตามขนาด (รายการแรกคือราคาหลัก)')) + '</em></span><button type="button" class="row-add" data-action="edit-add-size">+ ' + esc(T('크기 추가', 'เพิ่มขนาด')) + '</button></div>' +
          '<div class="f-rows">' +
            f.sizes.map(function (s, i) {
              return '<div class="f-row size-row" data-sth="' + esc(s.th || '') + '">' +
                '<input class="f-input" data-ef="sizeLabel" type="text" maxlength="20" placeholder="' + esc(T('예: 기본 / 곱빼기', 'เช่น ธรรมดา / พิเศษ')) + '" value="' + esc(s.label) + '" aria-label="' + esc(T('크기 이름 ', 'ชื่อขนาด ') + (i + 1)) + '">' +
                '<input class="f-input" data-ef="sizePrice" type="number" inputmode="numeric" min="0" step="1" placeholder="' + esc(T('가격(฿)', 'ราคา(฿)')) + '" value="' + (Number.isFinite(Number(s.price)) ? Number(s.price) : 0) + '" aria-label="' + esc(T('가격 ', 'ราคา ') + (i + 1)) + '">' +
                '<button type="button" class="f-del" data-action="edit-del-size" data-idx="' + i + '" ' + (f.sizes.length <= 1 ? 'disabled' : '') + ' aria-label="' + esc(T('가격 줄 삭제', 'ลบแถวราคา')) + '">' + ic('trash', '', 2.0) + '</button>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="f-sec">' +
          '<div class="f-sec-title"><span>' + esc(T('추가 옵션', 'ตัวเลือกเพิ่ม')) + ' <em>' + esc(T('손님이 고를 수 있는 항목 (추가금 0 = 무료)', 'รายการที่ลูกค้าเลือกได้ (ราคาเพิ่ม 0 = ฟรี)')) + '</em></span><button type="button" class="row-add" data-action="edit-add-opt">+ ' + esc(T('옵션 추가', 'เพิ่มตัวเลือก')) + '</button></div>' +
          '<div class="f-rows">' +
            (f.options.length ? f.options.map(function (o, i) {
              return '<div class="f-row opt-row" data-oid="' + esc(o.id || '') + '" data-oth="' + esc(o.th || '') + '">' +
                '<input class="f-input" data-ef="optLabel" type="text" maxlength="24" placeholder="' + esc(T('예: 삶은 계란 추가', 'เช่น เพิ่มไข่ต้ม')) + '" value="' + esc(o.label) + '" aria-label="' + esc(T('옵션 이름 ', 'ชื่อตัวเลือก ') + (i + 1)) + '">' +
                '<input class="f-input" data-ef="optPrice" type="number" inputmode="numeric" min="0" step="1" placeholder="' + esc(T('추가금(฿)', 'ราคาเพิ่ม(฿)')) + '" value="' + (Number.isFinite(Number(o.price)) ? Number(o.price) : 0) + '" aria-label="' + esc(T('옵션 추가금 ', 'ราคาเพิ่ม ') + (i + 1)) + '">' +
                '<button type="button" class="f-del" data-action="edit-del-opt" data-idx="' + i + '" aria-label="' + esc(T('옵션 줄 삭제', 'ลบแถวตัวเลือก')) + '">' + ic('trash', '', 2.0) + '</button>' +
              '</div>';
            }).join('') : '<div class="set-help">' + esc(T('옵션이 없으면 수량만 골라 바로 담깁니다.', 'ถ้าไม่มีตัวเลือก จะเลือกแค่จำนวนแล้วเพิ่มได้ทันที')) + '</div>') +
          '</div>' +
        '</div>' +
        '<div class="f-sec">' +
          '<div class="f-sec-title"><span>' + esc(T('사진(일러스트)', 'รูป (ภาพประกอบ)')) + '</span></div>' +
          '<div class="art-picker">' +
            arts.map(function (a) {
              const on = f.art === a[0];
              return '<button type="button" class="art-opt ' + (on ? 'on' : '') + '" data-action="edit-art" data-art="' + a[0] + '" aria-label="' + esc(a[1] + ' ' + T('일러스트', 'ภาพ')) + '" aria-pressed="' + on + '">' + artSVG(a[0]) + '<span class="art-name">' + esc(a[1]) + '</span></button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<label class="f-sold"><input type="checkbox" data-ef="soldOut" ' + (f.soldOut ? 'checked' : '') + '> ' + esc(T('오늘 품절 (메뉴판에서 주문 불가)', 'วันนี้หมด (สั่งไม่ได้จากเมนู)')) + '</label>' +
        (f.err ? '<div class="form-err">' + esc(f.err) + '</div>' : '') +
        '<div class="edit-foot">' +
          '<button type="button" class="btn-second" data-action="edit-cancel">' + esc(T('취소', 'ยกเลิก')) + '</button>' +
          '<button type="button" class="btn-primary" data-action="edit-save">' + esc(T('저장', 'บันทึก')) + '</button>' +
        '</div>' +
      '</form>' +
    '</div>' +
  '</div>';
}

function fmtPct(v) {
  const n = Math.round(Number(v || 0) * 10) / 10;
  return (Math.abs(n - Math.round(n)) < 0.01 ? String(Math.round(n)) : n.toFixed(1)) + '%';
}
/* 가로·세로 크기(%) 스테퍼 + 슬라이더 공통 컨트롤 (대상: tbl | zone) */
function sizeControlHTML(target, dim, ko, th, val, min, max) {
  const key = target + '-' + dim;
  const label = T(ko, th);
  const rangeId = target + dim.toUpperCase() + 'Range';
  return '<div class="size-ctrl" data-size-ctrl="' + key + '">' +
    '<div class="size-ctrl-head"><span class="sz-lbl">' + esc(label) + '</span><span class="sz-val" data-testid="' + key + '-val">' + esc(fmtPct(val)) + '</span></div>' +
    '<div class="size-ctrl-row">' +
      '<button type="button" class="sz-btn" data-action="size-step" data-target="' + target + '" data-dim="' + dim + '" data-dir="-1" data-testid="' + key + '-dec" aria-label="' + esc(label + ' ' + T('줄이기', 'ลด')) + '">' + ic('minus', '', 2.6) + '</button>' +
      '<input type="range" class="sz-range" id="' + rangeId + '" data-size-range data-target="' + target + '" data-dim="' + dim + '" min="' + min + '" max="' + max + '" step="0.5" value="' + val + '" aria-label="' + esc(label) + '">' +
      '<button type="button" class="sz-btn" data-action="size-step" data-target="' + target + '" data-dim="' + dim + '" data-dir="1" data-testid="' + key + '-inc" aria-label="' + esc(label + ' ' + T('늘리기', 'เพิ่ม')) + '">' + ic('plus', '', 2.6) + '</button>' +
    '</div>' +
  '</div>';
}
function sizeLimits(target) { return target === 'tbl' ? TABLE_SIZE_LIMITS : ZONE_SIZE_LIMITS; }
function sizeForm(target) { return target === 'tbl' ? tblForm : zoneForm; }
function applySize(target, dim, value) {
  const f = sizeForm(target);
  if (!f || (dim !== 'w' && dim !== 'h')) return;
  const lim = sizeLimits(target)[dim];
  const v = Math.round(clamp(Number(value) || 0, lim[0], lim[1]) * 10) / 10;
  f[dim] = v;
  if (target === 'zone') f.preset = '';
}
function updateSizeUI(target) {
  const f = sizeForm(target);
  if (!f) return;
  ['w', 'h'].forEach(function (dim) {
    const valEl = document.querySelector('[data-testid="' + target + '-' + dim + '-val"]');
    if (valEl) valEl.textContent = fmtPct(f[dim]);
    const range = document.getElementById(target + dim.toUpperCase() + 'Range');
    if (range) range.value = f[dim];
  });
  if (target === 'zone') {
    document.querySelectorAll('[data-action="zone-preset"]').forEach(function (b) {
      const on = b.dataset.preset === f.preset;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
      const chk = b.querySelector('.so-check');
      if (chk) chk.style.display = on ? '' : 'none';
    });
  }
}

function tableEditModalHTML() {
  const f = tblForm;
  if (!f) return '';
  const t = state.tables.find(function (x) { return x.id === f.tableId; });
  if (!t) return '';
  const tw = (typeof f.w === 'number') ? f.w : t.w;
  const th2 = (typeof f.h === 'number') ? f.h : t.h; 
  return '<div class="overlay" data-overlay="table-edit">' +
    '<div class="modal table-edit-modal" data-testid="table-edit-modal" role="dialog" aria-modal="true" aria-label="' + esc(T('테이블 설정', 'ตั้งค่าโต๊ะ')) + '">' +
      '<div class="m-head">' +
        '<div class="em-title">' + esc(T('테이블 설정', 'ตั้งค่าโต๊ะ')) + ' · ' + esc(t.name) + '</div>' +
        '<button type="button" class="m-close" data-action="tbl-cancel" aria-label="' + esc(T('닫기', 'ปิด')) + '">' + ic('close', '', 2.4) + '</button>' +
      '</div>' +
      '<div class="tbl-edit-grid">' +
        '<div class="field"><label for="tblNameInput">' + esc(T('테이블 이름', 'ชื่อโต๊ะ')) + '</label><input id="tblNameInput" class="f-input" type="text" maxlength="16" value="' + esc(f.name) + '" placeholder="예: T1 / 창가"></div>' +
        '<div class="field"><label for="tblSeatsInput">' + esc(T('인원 수', 'จำนวนที่นั่ง')) + '</label><input id="tblSeatsInput" class="f-input" type="number" inputmode="numeric" min="1" max="20" step="1" value="' + f.seats + '"></div>' +
      '</div>' +
      '<div class="f-sec-title"><span>' + esc(T('형태 · 크기', 'รูปทรง · ขนาด')) + '</span></div>' +
      '<div class="shape-grid" role="group" aria-label="' + esc(T('테이블 형태', 'รูปทรงโต๊ะ')) + '">' +
        TABLE_SHAPE_ORDER.map(function (k) {
          const sh = TABLE_SHAPES[k];
          const on = f.shape === k;
          return '<button type="button" class="shape-opt ' + (on ? 'on' : '') + '" data-action="tbl-shape" data-shape="' + k + '" data-testid="shape-' + k + '" aria-pressed="' + on + '">' +
            '<span class="shape-ico ' + k + '" aria-hidden="true"></span>' +
            '<span class="shape-txt"><b>' + esc(primary(sh.ko, sh.th)) + '</b><small>' + esc(sh.seats + T('인석', ' ที่')) + '</small></span>' +
            (on ? '<span class="so-check">' + ic('check', '', 3) + '</span>' : '') +
          '</button>';
        }).join('') +
      '</div>' +
      '<div class="f-sec-title"><span>' + esc(T('크기 직접 조절', 'ปรับขนาดเอง')) + ' <em>' + esc(T('형태를 고른 뒤 미세 조절', 'เลือกทรงแล้วปรับละเอียด')) + '</em></span></div>' +
      '<div class="size-ctrls">' +
        sizeControlHTML('tbl', 'w', '가로 크기', 'ความกว้าง', tw, TABLE_SIZE_LIMITS.w[0], TABLE_SIZE_LIMITS.w[1]) +
        sizeControlHTML('tbl', 'h', '세로 크기', 'ความสูง', th2, TABLE_SIZE_LIMITS.h[0], TABLE_SIZE_LIMITS.h[1]) +
      '</div>' +
      '<div class="size-note">' + esc(T('바닥(홀) 크기의 % 기준 · ' + TABLE_SIZE_LIMITS.w[0] + '~' + TABLE_SIZE_LIMITS.w[1] + '% 사이로 조절할 수 있어요.', 'คิดเป็น % ของพื้นที่ห้อง · ปรับได้ ' + TABLE_SIZE_LIMITS.w[0] + '~' + TABLE_SIZE_LIMITS.w[1] + '%')) + '</div>' +
      (f.err ? '<div class="form-err">' + esc(f.err) + '</div>' : '') +
      '<div class="edit-foot">' +
        '<button type="button" class="btn-second" data-action="tbl-cancel">' + esc(T('취소', 'ยกเลิก')) + '</button>' +
        '<button type="button" class="btn-primary" data-action="tbl-save" data-testid="tbl-save">' + esc(T('저장', 'บันทึก')) + '</button>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function zoneEditModalHTML() {
  const f = zoneForm;
  if (!f) return '';
  const z = state.zones[f.kind];
  if (!z) return '';
  const isK = f.kind === 'kitchen';
  const nameKo = isK ? '주방' : '입구';
  const nameTh = isK ? 'ครัว' : 'ทางเข้า';
  const hp = zonePresetSize(f.kind, 'h');
  const vp = zonePresetSize(f.kind, 'v');
  const presetBtn = function (key, ko, th, size) {
    const on = f.preset === key;
    return '<button type="button" class="zone-preset ' + (on ? 'on' : '') + '" data-action="zone-preset" data-preset="' + key + '" data-testid="zone-preset-' + key + '" aria-pressed="' + on + '">' +
      '<span class="zp-ico ' + key + '" aria-hidden="true"></span>' +
      '<span class="shape-txt"><b>' + esc(T(ko, th)) + '</b><small>' + esc(fmtPct(size.w) + ' × ' + fmtPct(size.h)) + '</small></span>' +
      '<span class="so-check" style="' + (on ? '' : 'display:none') + '">' + ic('check', '', 3) + '</span>' +
    '</button>';
  };
  return '<div class="overlay" data-overlay="zone-edit">' +
    '<div class="modal zone-edit-modal" data-testid="zone-edit-modal" data-zone-kind="' + f.kind + '" role="dialog" aria-modal="true" aria-label="' + esc(T(nameKo + ' 구역 설정', 'ตั้งค่าพื้นที่ ' + nameTh)) + '">' +
      '<div class="m-head">' +
        '<div class="em-title" data-testid="zone-edit-title">' + esc(T(nameKo + ' 구역 설정', 'ตั้งค่าพื้นที่ ' + nameTh)) + '</div>' +
        '<button type="button" class="m-close" data-action="zone-cancel" aria-label="' + esc(T('닫기', 'ปิด')) + '">' + ic('close', '', 2.4) + '</button>' +
      '</div>' +
      '<div class="f-sec-title"><span>' + esc(T('형태 프리셋', 'รูปแบบสำเร็จรูป')) + ' <em>' + esc(T('가로형 ↔ 세로형', 'แนวนอน ↔ แนวตั้ง')) + '</em></span></div>' +
      '<div class="zone-preset-grid" role="group" aria-label="' + esc(T('구역 형태 프리셋', 'รูปแบบพื้นที่')) + '">' +
        presetBtn('h', '가로형', 'แนวนอน', hp) +
        presetBtn('v', '세로형', 'แนวตั้ง', vp) +
      '</div>' +
      '<div class="f-sec-title"><span>' + esc(T('가로·세로 크기 직접 조절', 'ปรับความกว้าง · ความสูง')) + ' <em>' + esc(T(ZONE_SIZE_LIMITS.w[0] + '~' + ZONE_SIZE_LIMITS.w[1] + '%', ZONE_SIZE_LIMITS.w[0] + '~' + ZONE_SIZE_LIMITS.w[1] + '%')) + '</em></span></div>' +
      '<div class="size-ctrls">' +
        sizeControlHTML('zone', 'w', '가로 너비', 'ความกว้าง', f.w, ZONE_SIZE_LIMITS.w[0], ZONE_SIZE_LIMITS.w[1]) +
        sizeControlHTML('zone', 'h', '세로 높이', 'ความสูง', f.h, ZONE_SIZE_LIMITS.h[0], ZONE_SIZE_LIMITS.h[1]) +
      '</div>' +
      '<div class="size-note">' + esc(T('바닥(홀) 크기의 % 기준이에요. 구역이 홀 밖으로 나가지 않게 위치도 자동으로 맞춰집니다.', 'คิดเป็น % ของพื้นที่ห้อง · ถ้าล้นออกนอกห้อง ระบบจะขยับตำแหน่งให้อัตโนมัติ')) + '</div>' +
      '<div class="tbl-edit-grid">' +
        '<div class="field"><label for="zoneLabelKo">' + esc(T('한국어 표시 이름', 'ชื่อภาษาเกาหลี')) + '</label><input id="zoneLabelKo" class="f-input" type="text" maxlength="16" value="' + esc(f.labelKo) + '"></div>' +
        '<div class="field"><label for="zoneLabelTh">' + esc(T('태국어 표시 이름', 'ชื่อภาษาไทย')) + '</label><input id="zoneLabelTh" class="f-input" type="text" maxlength="28" value="' + esc(f.labelTh) + '"></div>' +
      '</div>' +
      (f.err ? '<div class="form-err">' + esc(f.err) + '</div>' : '') +
      '<div class="edit-foot">' +
        '<button type="button" class="btn-second" data-action="zone-cancel">' + esc(T('취소', 'ยกเลิก')) + '</button>' +
        '<button type="button" class="btn-primary" data-action="zone-save" data-testid="zone-save">' + esc(T('저장', 'บันทึก')) + '</button>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function backupModalHTML() {
  const s = state.settings;
  const online = isOnline();
  const pending = pendingBackupOrders().length;
  const res = uiMsg.backupResult;
  return '<div class="overlay" data-overlay="backup">' +
    '<div class="modal backup-modal" role="dialog" aria-modal="true" aria-label="' + esc(T('백업 및 동기화', 'สำรองและซิงก์')) + '">' +
      '<div class="bm-head">' +
        '<div class="bm-title">' + esc(T('백업 / 동기화', 'สำรอง / ซิงก์')) + '</div>' +
        '<button type="button" class="m-close" data-action="modal-close" aria-label="' + esc(T('닫기', 'ปิด')) + '">' + ic('close', '', 2.4) + '</button>' +
      '</div>' +
      '<div class="bm-status">' +
        '<div class="bm-cell"><span>' + esc(T('인터넷 연결', 'อินเทอร์เน็ต')) + '</span><b class="' + (online ? 'ok' : 'warn') + '" data-testid="backup-online">' + esc(online ? T('온라인', 'ออนไลน์') : T('오프라인', 'ออฟไลน์')) + '</b></div>' +
        '<div class="bm-cell"><span>' + esc(T('미백업 내역', 'ยังไม่สำรอง')) + '</span><b class="' + (pending ? 'warn' : 'ok') + '" data-testid="backup-pending">' + esc(pending ? T(pending + '건', pending + ' รายการ') : T('없음', 'ไม่มี')) + '</b></div>' +
        '<div class="bm-cell"><span>' + esc(T('구글 시트 웹훅', 'เว็บฮุก Google Sheets')) + '</span><b class="' + (s.backupUrl ? 'ok' : 'warn') + '" data-testid="backup-webhook">' + esc(s.backupUrl ? T('설정됨', 'ตั้งค่าแล้ว') : T('미설정', 'ยังไม่ตั้ง')) + '</b></div>' +
        '<div class="bm-cell"><span>' + esc(T('마지막 백업', 'สำรองล่าสุด')) + '</span><b>' + esc(s.lastBackupAt ? fmtDT(s.lastBackupAt) : T('아직 없음', 'ยังไม่มี')) + '</b></div>' +
      '</div>' +
      '<div class="bm-actions">' +
        '<button type="button" class="btn-primary" data-action="backup-now" ' + (backupBusy ? 'disabled' : '') + '>' + ic('sync', '', 2.2) + ' ' + esc(backupBusy ? T('전송 중…', 'กำลังส่ง…') : T('지금 백업', 'สำรองตอนนี้')) + ' <small>Google Sheets</small></button>' +
        '<button type="button" class="btn-second" data-action="export-json">' + ic('download', '', 2.2) + ' ' + esc(T('JSON 파일로 저장', 'บันทึกเป็นไฟล์ JSON')) + ' <small>' + esc(T('전체 백업 · 복원용', 'สำรองทั้งหมด · สำหรับกู้คืน')) + '</small></button>' +
        '<button type="button" class="btn-second" data-action="export-csv">' + ic('sheet', '', 2.2) + ' ' + esc(T('CSV로 저장', 'บันทึกเป็น CSV')) + ' <small>' + esc(T('엑셀 · 구글시트에서 바로 열기', 'เปิดใน Excel / Google Sheets ได้ทันที')) + '</small></button>' +
        '<button type="button" class="btn-second" data-action="show-gas">' + ic('copy', '', 2.2) + ' ' + esc(T('Apps Script 코드 보기 · 복사', 'ดู · คัดลอกโค้ด Apps Script')) + '</button>' +
      '</div>' +
      (!s.backupUrl ? '<div class="bm-guide"><b>' + esc(T('아직 웹훅 URL이 없어요.', 'ยังไม่มี URL เว็บฮุก')) + '</b> ' + tx('구글 스프레드시트 → 확장 프로그램 → Apps Script에서 코드를 붙여넣고 웹 앱으로 배포한 뒤, 그 URL을 메뉴 · 설정의 웹훅 URL 칸에 붙여넣으면 자동 백업이 시작됩니다. 웹훅 없이도 JSON · CSV 저장으로 지금 바로 백업할 수 있어요.', 'วางโค้ดใน Google Sheets → ส่วนขยาย → Apps Script แล้วเผยแพร่เป็นเว็บแอป จากนั้นวาง URL ลงช่องเว็บฮุกในเมนูและตั้งค่า ระบบสำรองอัตโนมัติจะเริ่มทำงาน ถ้าไม่มีเว็บฮุกก็บันทึกเป็น JSON · CSV ได้ทันที') + '</div>' : '') +
      (res ? '<div class="bm-result ' + (res.ok ? '' : 'err') + '" data-testid="backup-result">' + esc(res.text) + '</div>' : '') +
      (s.lastBackupMsg ? '<div class="set-help">' + esc(T('최근 기록', 'ล่าสุด') + ' · ' + s.lastBackupMsg) + '</div>' : '') +
    '</div>' +
  '</div>';
}

function gasModalHTML() {
  return '<div class="overlay" data-overlay="gas">' +
    '<div class="modal gas-modal" role="dialog" aria-modal="true" aria-label="' + esc(T('Apps Script 코드', 'โค้ด Apps Script')) + '">' +
      '<div class="m-head"><div class="bm-title">' + esc(T('Google Sheets 자동 백업 코드', 'โค้ดสำรองอัตโนมัติ Google Sheets')) + '</div><button type="button" class="m-close" data-action="modal-close" aria-label="' + esc(T('닫기', 'ปิด')) + '">' + ic('close', '', 2.4) + '</button></div>' +
      '<ol class="gas-steps">' +
        (langMode() === 'th'
          ? '<li>สร้าง Google Spreadsheet ใหม่ เปิด <b>ส่วนขยาย → Apps Script</b></li><li>วางโค้ดทั้งหมดด้านล่างแล้วบันทึก</li><li><b>เผยแพร่ → การเผยแพร่ใหม่ → ประเภท "เว็บแอป"</b> · บัญชี "ฉัน" · สิทธิ์การเข้าถึง "ทุกคน"</li><li>คัดลอก URL เว็บแอป (…/exec) ไปวางใน <b>เมนูและตั้งค่า → URL เว็บฮุก</b> แล้วบันทึก</li>'
          : '<li>구글 스프레드시트를 새로 만들고 <b>확장 프로그램 → Apps Script</b>를 엽니다.</li><li>아래 코드를 모두 붙여넣고 저장합니다.</li><li><b>배포 → 새 배포 → 유형 "웹 앱"</b> · 실행 계정 "나" · 액세스 권한 "모든 사용자"로 배포합니다.</li><li>웹 앱 URL(…/exec)을 복사해 <b>메뉴 · 설정 → 웹훅 URL</b>에 붙여넣고 저장합니다.</li>') +
      '</ol>' +
      '<textarea class="gas-code" id="gasCode" readonly spellcheck="false">' + esc(GAS_CODE) + '</textarea>' +
      '<div class="gas-actions">' +
        '<button type="button" class="btn-primary" data-action="copy-gas">' + ic('copy', '', 2.2) + ' ' + esc(T('코드 복사', 'คัดลอกโค้ด')) + '</button>' +
        '<button type="button" class="btn-second" data-action="modal-close">' + esc(T('닫기', 'ปิด')) + '</button>' +
      '</div>' +
    '</div>' +
  '</div>';
}

/* ------------------------------ 마스터 렌더 ------------------------------ */
function syncOverlayClass() {
  document.body.classList.toggle('has-overlay', !!(modal || sheet));
}

function renderModal() {
  syncOverlayClass();
  const root = document.getElementById('modalRoot');
  let html = '';
  if (modal) {
    if (modal.kind === 'option') html = optionModalHTML();
    else if (modal.kind === 'payment') html = paymentModalHTML();
    else if (modal.kind === 'order') html = orderModalHTML();
    else if (modal.kind === 'confirm') html = confirmModalHTML();
    else if (modal.kind === 'edit-menu') html = editModalHTML();
    else if (modal.kind === 'table-edit') html = tableEditModalHTML();
    else if (modal.kind === 'zone-edit') html = zoneEditModalHTML();
    else if (modal.kind === 'backup') html = backupModalHTML();
    else if (modal.kind === 'gas') html = gasModalHTML();
    if (!html) { modal = null; pay = null; opt = null; }
  }
  replaceHTML(root, html);
}
function renderSheet() {
  syncOverlayClass();
  const root = document.getElementById('sheetRoot');
  replaceHTML(root, sheetHTML());
}
function render() {
  applyBrand();
  document.body.classList.toggle('editing', ui.editing);
  renderTabs();
  renderSync();
  document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('active', v.dataset.view === ui.tab); });
  const active = document.getElementById('view-' + ui.tab);
  if (ui.tab === 'hall') replaceHTML(active, hallHTML());
  else if (ui.tab === 'orders') replaceHTML(active, ordersHTML());
  else if (ui.tab === 'sales') replaceHTML(active, salesHTML());
  else if (ui.tab === 'menu') replaceHTML(active, settingsHTML());
  renderSheet();
  renderModal();
}


/* ------------------------------ 토스트 ------------------------------ */
function toast(msg, kind) {
  const root = document.getElementById('toastRoot');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast ' + (kind || '');
  el.textContent = msg;
  root.appendChild(el);
  while (root.children.length > 3) root.firstChild.remove();
  setTimeout(function () {
    el.classList.add('out');
    setTimeout(function () { el.remove(); }, 260);
  }, 2600);
}

/* ------------------------------ 주문 로직 ------------------------------ */
function openMenuSheet(ctx) {
  sheet = { ctx: Object.assign({ note: '', prepay: false }, ctx), cart: [] };
  opt = null;
  if (modal && modal.kind === 'option') modal = null;
  render();
}
function handleMenuTile(id) {
  const m = state.menu.find(function (x) { return x.id === id; });
  if (!m) return;
  if (m.soldOut) { toast(T(m.ko + '은(는) 오늘 품절이에요', m.th + ' หมดวันนี้'), 'warn'); return; }
  opt = { menuId: id, sizeIdx: 0, optIds: [], qty: 1 };
  modal = { kind: 'option' };
  renderModal();
}
function optAdd() {
  if (!opt || !sheet) return;
  const m = state.menu.find(function (x) { return x.id === opt.menuId; });
  if (!m) return;
  if (m.soldOut) { toast(T(m.ko + '은(는) 오늘 품절이에요', m.th + ' หมดวันนี้'), 'warn'); opt = null; modal = null; render(); return; }
  const size = m.sizes[opt.sizeIdx] || m.sizes[0];
  const options = m.options.filter(function (o) { return opt.optIds.indexOf(o.id) >= 0; }).map(function (o) { return { id: o.id, label: o.label, th: o.th || '', price: o.price }; });
  const key = [m.id, opt.sizeIdx, options.map(function (o) { return o.id; }).sort().join(',')].join('|');
  const existing = sheet.cart.find(function (c) { return c.key === key; });
  if (existing) existing.qty = Math.min(99, existing.qty + opt.qty);
  else sheet.cart.push({ key: key, menuId: m.id, name: m.ko, th: m.th, sizeLabel: size.label, sizeTh: size.th || '', unitPrice: size.price, options: options, qty: opt.qty });
  opt = null; modal = null;
  render();
}
function lineToOrderItem(l) {
  return {
    id: uid('it'), menuId: l.menuId, name: l.name, th: l.th, sizeLabel: l.sizeLabel, sizeTh: l.sizeTh || '',
    unitPrice: l.unitPrice, options: l.options.map(function (o) { return { id: o.id || '', label: o.label, th: o.th || '', price: o.price }; }),
    qty: l.qty, canceled: false
  };
}
function createOrder(o) {
  const order = {
    id: uid('o'), no: nextOrderNo(), type: o.type,
    tableId: o.tableId || null, tableName: o.tableName || '', note: o.note || '',
    items: o.items.map(function (it) { return Object.assign({}, it, { canceled: false }); }),
    createdAt: Date.now(), served: false, servedAt: 0,
    paid: false, paidAt: 0, paymentMethod: null, paidAmount: 0, cashReceived: 0, change: 0,
    completedAt: 0, canceled: false, canceledAt: 0, refunded: false, refundedAt: 0, backedUp: false
  };
  state.orders.push(order);
  return order;
}
function submitCart() {
  if (!sheet) return;
  const ctx = sheet.ctx;
  if (!sheet.cart.length) { toast(T('메뉴를 먼저 담아주세요', 'กรุณาเลือกเมนูก่อน'), 'warn'); return; }
  const noteEl = document.getElementById('cartNote');
  if (noteEl) ctx.note = noteEl.value.trim();
  if (ctx.mode === 'add') {
    const o = state.orders.find(function (x) { return x.id === ctx.orderId; });
    if (!o || o.canceled || o.completedAt) { toast(T('주문을 찾을 수 없어요', 'ไม่พบออเดอร์'), 'warn'); sheet = null; render(); return; }
    if (o.paid) { toast(T('이미 결제된 주문에는 추가할 수 없어요', 'ออเดอร์ที่ชำระแล้วเพิ่มรายการไม่ได้'), 'warn'); return; }
    const items = sheet.cart.map(lineToOrderItem);
    items.forEach(function (it) { o.items.push(it); });
    o.served = false; o.servedAt = 0;
    sheet = null; opt = null;
    saveState(); render();
    toast((o.tableName || typeLabel(o)) + T('에 ' + items.length + '개 항목 추가 · ', ' เพิ่ม ' + items.length + ' รายการ · ') + pad3(o.no), 'ok');
    return;
  }
  const table = ctx.tableId ? state.tables.find(function (t) { return t.id === ctx.tableId; }) : null;
  const items = sheet.cart.map(lineToOrderItem);
  const o = createOrder({ type: ctx.orderType, tableId: table ? table.id : null, tableName: table ? table.name : '', items: items, note: ctx.note || '' });
  const prepay = !!ctx.prepay;
  sheet = null; opt = null;
  if (prepay) {
    ui.tab = 'orders'; ui.orderFilter = 'all';
    pay = { orderId: o.id, method: 'qr', received: 0, step: 'pay', result: null, finalize: true };
    modal = { kind: 'payment' };
    saveState(); render();
    toast(T('주문 접수 · ' + pad3(o.no) + ' · 선결제를 받아주세요', 'รับออเดอร์ · ' + pad3(o.no) + ' · กรุณาชำระเงิน'), 'ok');
  } else if (ctx.orderType === 'store' && table) {
    saveState(); render();
    toast(T('주문 접수 · ' + pad3(o.no) + ' · ' + table.name, 'รับออเดอร์ · ' + pad3(o.no) + ' · ' + table.name), 'ok');
  } else {
    ui.tab = 'orders'; ui.orderFilter = 'all';
    saveState(); render();
    toast(T('주문 접수 · ' + pad3(o.no), 'รับออเดอร์ · ' + pad3(o.no)), 'ok');
  }
}
function serveOrder(id) {
  const o = state.orders.find(function (x) { return x.id === id; });
  if (!o || o.canceled || o.completedAt) return;
  if (o.paid) {
    /* 결제 완료 → 서빙/전달 후 '전달 완료(최종 완료)'로 큐·테이블에서 정리 */
    o.served = true; if (!o.servedAt) o.servedAt = Date.now();
    o.completedAt = Date.now();
    if (modal && modal.kind === 'order' && modal.orderId === id) modal = null;
    saveState(); render();
    toast(T(pad3(o.no) + ' 전달 완료 · 최종 완료 처리했어요', pad3(o.no) + ' ส่งมอบแล้ว · ปิดออเดอร์เรียบร้อย'), 'ok');
  } else {
    /* 미결제 상태: 음식만 먼저 나감 → 미결제 배지 유지 */
    o.served = true; o.servedAt = Date.now();
    saveState(); render();
    toast(T(pad3(o.no) + ' 조리·서빙 완료 · 미결제 상태로 대기', pad3(o.no) + ' เสิร์ฟแล้ว · ยังไม่ชำระ'), 'ok');
  }
}
function cancelOrder(id) {
  const o = state.orders.find(function (x) { return x.id === id; });
  if (!o) return;
  const wasPaid = !!(o.paid && !o.refunded);
  o.canceled = true; o.canceledAt = Date.now();
  if (wasPaid) { o.refunded = true; o.refundedAt = Date.now(); o.backedUp = false; }
  if (modal && (modal.kind === 'order' || (modal.kind === 'payment' && modal.orderId === id))) modal = null;
  if (modal && modal.kind === 'payment') modal = null;
  if (pay && pay.orderId === id) { pay = null; modal = null; }
  saveState(); render();
  toast(wasPaid ? T(pad3(o.no) + ' 주문 취소 · 결제도 환불 처리했어요', pad3(o.no) + ' ยกเลิกออเดอร์ · คืนเงินแล้ว') : T(pad3(o.no) + ' 주문을 취소했어요', pad3(o.no) + ' ยกเลิกออเดอร์แล้ว'), 'ok');
}
function refundOrder(id) {
  const o = state.orders.find(function (x) { return x.id === id; });
  if (!o || !o.paid || o.refunded) return;
  o.refunded = true; o.refundedAt = Date.now(); o.backedUp = false;
  saveState(); render();
  toast(T(pad3(o.no) + ' 결제 취소(환불) · ' + baht(orderTotal(o)) + ' 매출에서 제외했어요', pad3(o.no) + ' ยกเลิกการชำระ (คืนเงิน) · ตัด ' + baht(orderTotal(o)) + ' ออกจากยอดขาย'), 'ok');
}
function askConfirm(opts) {
  const prev = modal && modal.kind !== 'confirm' ? modal : null;
  modal = Object.assign({ kind: 'confirm', back: prev }, opts);
  renderModal();
}
function askCancelItem(idx) {
  if (!modal || modal.kind !== 'order') return;
  const o = state.orders.find(function (x) { return x.id === modal.orderId; });
  if (!o) return;
  const it = o.items[idx];
  if (!it || it.canceled) return;
  if (o.paid) { toast(T('결제된 주문은 항목을 취소할 수 없어요 · 결제 취소(환불)를 이용하세요', 'ออเดอร์ที่ชำระแล้วยกเลิกรายการไม่ได้ · ใช้ยกเลิกการชำระ (คืนเงิน)'), 'warn'); return; }
  askConfirm({
    title: T('항목 취소', 'ยกเลิกรายการ'),
    message: dt(it.name, it.th) + (it.sizeLabel && it.sizeLabel !== '기본' ? ' (' + dt(it.sizeLabel, it.sizeTh) + ')' : '') + ' ×' + it.qty + ' · ' + baht(lineTotal(it)) + '\n' + T('이 항목을 주문에서 뺄까요?', 'ต้องการลบรายการนี้ออกหรือไม่?'),
    okLabel: T('항목 취소', 'ยกเลิกรายการ'), cancelLabel: T('돌아가기', 'ย้อนกลับ'), danger: true,
    onOk: function () {
      const live = state.orders.find(function (x) { return x.id === o.id; });
      if (!live) return;
      live.items[idx].canceled = true;
      if (live.items.every(function (i) { return i.canceled; })) {
        live.canceled = true; live.canceledAt = Date.now();
        modal = null; saveState(); render();
        toast(T(pad3(live.no) + ' 주문을 취소했어요', pad3(live.no) + ' ยกเลิกออเดอร์แล้ว'), 'ok');
        return;
      }
      live.served = false; live.servedAt = 0;
      modal = { kind: 'order', orderId: live.id };
      saveState(); render();
      toast(T('항목을 취소했어요', 'ยกเลิกรายการแล้ว'), 'ok');
    }
  });
}
function openPayment(orderId) {
  const o = state.orders.find(function (x) { return x.id === orderId; });
  if (!o) return;
  if (o.paid) { toast(T('이미 결제된 주문이에요', 'ออเดอร์นี้ชำระแล้ว')); return; }
  const back = modal && modal.kind === 'order' ? modal : null;
  pay = { orderId: orderId, method: 'qr', received: 0, step: 'pay', result: null, finalize: true };
  modal = { kind: 'payment', back: back };
  render();
}
function payKey(key) {
  if (!pay) return;
  let r = pay.received || 0;
  if (key === 'back') r = Math.floor(r / 10);
  else if (key === '00') r = r === 0 ? 0 : r * 100;
  else { const d = Number(key); if (Number.isFinite(d)) r = r * 10 + d; }
  pay.received = Math.max(0, Math.min(999999, r));
}
function completePayment(method, received) {
  if (!pay) return;
  const o = state.orders.find(function (x) { return x.id === pay.orderId; });
  if (!o || o.paid) return;
  const total = orderTotal(o);
  const now = Date.now();
  const finalizeNow = !!o.served && pay.finalize !== false;
  o.paid = true; o.paidAt = now; o.paymentMethod = method; o.paidAmount = total;
  o.cashReceived = method === 'cash' ? received : total;
  o.change = method === 'cash' ? Math.max(0, received - total) : 0;
  o.backedUp = false;
  if (finalizeNow) o.completedAt = now;
  saveState();
  const stage = orderStage(o);
  if (method === 'cash') {
    pay.step = 'success';
    pay.result = { method: method, total: total, received: received, change: o.change, no: o.no, completed: !!o.completedAt, stage: stage };
    render();
  } else {
    pay = null; modal = null;
    render();
    const tail = o.completedAt ? T(' · 최종 완료', ' · ปิดออเดอร์แล้ว')
      : (stage === 'paid_wait' ? T(' · 서빙/전달 후 최종 완료해 주세요', ' · รอเสิร์ฟ/ส่งมอบแล้วค่อยปิดออเดอร์') : T(' · 결제만 완료 · 주문 유지', ' · ชำระแล้ว · ออเดอร์ยังอยู่'));
    toast(T('QR 결제 완료 · ' + baht(total) + ' · ' + pad3(o.no), 'ชำระผ่าน QR แล้ว · ' + baht(total) + ' · ' + pad3(o.no)) + tail, 'ok');
  }
}
function addTable() {
  state.tableSeq += 1;
  let n = state.tableSeq;
  while (state.tables.some(function (t) { return t.name === 'T' + n; })) { state.tableSeq += 1; n = state.tableSeq; }
  const idx = state.tables.length;
  const col = idx % 3, row = Math.floor(idx / 3);
  const sh = TABLE_SHAPES.sq4;
  state.tables.push({ id: 't' + n + '_' + Date.now().toString(36), no: n, name: 'T' + n, seats: sh.seats, shape: 'sq4', x: Math.min(74, 5 + col * 23), y: Math.min(64, 14 + row * 26), w: sh.w, h: sh.h });
  saveState(); render();
  toast(T('테이블 T' + n + '을 추가했어요 · 끌어서 자리를 옮겨보세요', 'เพิ่มโต๊ะ T' + n + ' · ลากเพื่อจัดตำแหน่ง'), 'ok');
}

/* ------------------------------ 테이블 편집 ------------------------------ */
function openTableEdit(id) {
  const t = state.tables.find(function (x) { return x.id === id; });
  if (!t) return;
  const sh = tableShape(t);
  tblForm = { tableId: id, name: t.name || ('T' + t.no), seats: t.seats || sh.seats, shape: TABLE_SHAPES[t.shape] ? t.shape : 'sq4', w: (Number(t.w) || sh.w), h: (Number(t.h) || sh.h), err: '' };
  modal = { kind: 'table-edit' };
  render();
}
function openZoneEdit(kind) {
  const z = state.zones && state.zones[kind];
  if (!z) return;
  zoneForm = { kind: kind, w: z.w, h: z.h, labelKo: z.labelKo || '', labelTh: z.labelTh || '', preset: '', err: '' };
  ['h', 'v'].forEach(function (p) {
    const s = zonePresetSize(kind, p);
    if (Math.abs(s.w - z.w) < 0.05 && Math.abs(s.h - z.h) < 0.05) zoneForm.preset = p;
  });
  modal = { kind: 'zone-edit' };
  render();
}
function readZoneFormFromDOM() {
  if (!zoneForm) return;
  const lk = document.getElementById('zoneLabelKo');
  const lt = document.getElementById('zoneLabelTh');
  if (lk) zoneForm.labelKo = lk.value;
  if (lt) zoneForm.labelTh = lt.value;
}
function saveZoneEdit() {
  if (!zoneForm) return;
  readZoneFormFromDOM();
  const kind = zoneForm.kind;
  const z = state.zones[kind];
  if (!z) { modal = null; zoneForm = null; render(); return; }
  const w = Math.round(clamp(Number(zoneForm.w) || z.w, ZONE_SIZE_LIMITS.w[0], ZONE_SIZE_LIMITS.w[1]) * 10) / 10;
  const h = Math.round(clamp(Number(zoneForm.h) || z.h, ZONE_SIZE_LIMITS.h[0], ZONE_SIZE_LIMITS.h[1]) * 10) / 10;
  z.w = w; z.h = h;
  z.x = Math.round(clamp(z.x, 0, 100 - w) * 10) / 10;
  z.y = Math.round(clamp(z.y, 0, 100 - h) * 10) / 10;
  const lk = String(zoneForm.labelKo || '').trim();
  const lt = String(zoneForm.labelTh || '').trim();
  if (lk) z.labelKo = lk;
  if (lt) z.labelTh = lt;
  const nameKo = kind === 'kitchen' ? '주방' : '입구';
  const nameTh = kind === 'kitchen' ? 'ครัว' : 'ทางเข้า';
  modal = null; zoneForm = null;
  saveState(); render();
  toast(T(nameKo + ' 구역 저장 · ' + fmtPct(w) + ' × ' + fmtPct(h), 'บันทึกพื้นที่' + nameTh + ' · ' + fmtPct(w) + ' × ' + fmtPct(h)), 'ok');
}
function readTableFormFromDOM() {
  if (!tblForm) return;
  const nm = document.getElementById('tblNameInput');
  const st = document.getElementById('tblSeatsInput');
  if (nm) tblForm.name = nm.value;
  if (st) tblForm.seats = Number(st.value) || 0;
}
function saveTableEdit() {
  if (!tblForm) return;
  readTableFormFromDOM();
  const t = state.tables.find(function (x) { return x.id === tblForm.tableId; });
  if (!t) { modal = null; tblForm = null; render(); return; }
  const name = String(tblForm.name || '').trim();
  const seats = Math.round(Number(tblForm.seats) || 0);
  const shape = TABLE_SHAPES[tblForm.shape] ? tblForm.shape : 'sq4';
  if (!name) { tblForm.err = T('테이블 이름을 입력해 주세요.', 'กรุณาใส่ชื่อโต๊ะ'); renderModal(); return; }
  if (state.tables.some(function (x) { return x.id !== t.id && x.name === name; })) { tblForm.err = T('같은 이름의 테이블이 이미 있어요.', 'มีชื่อโต๊ะนี้อยู่แล้ว'); renderModal(); return; }
  if (!(seats >= 1 && seats <= 20)) { tblForm.err = T('인원 수는 1~20 사이로 입력해 주세요.', 'จำนวนที่นั่งต้องอยู่ระหว่าง 1-20'); renderModal(); return; }
  const sh = TABLE_SHAPES[shape];
  const w = Math.round(clamp(Number(tblForm.w) || sh.w, TABLE_SIZE_LIMITS.w[0], TABLE_SIZE_LIMITS.w[1]) * 10) / 10;
  const h = Math.round(clamp(Number(tblForm.h) || sh.h, TABLE_SIZE_LIMITS.h[0], TABLE_SIZE_LIMITS.h[1]) * 10) / 10;
  const sizeChanged = Math.abs((Number(t.w) || 0) - w) > 0.01 || Math.abs((Number(t.h) || 0) - h) > 0.01;
  if (t.shape !== shape || sizeChanged) {
    const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
    t.w = w; t.h = h;
    t.x = Math.round(clamp(cx - t.w / 2, 0, 100 - t.w) * 10) / 10;
    t.y = Math.round(clamp(cy - t.h / 2, 0, 100 - t.h) * 10) / 10;
  }
  t.name = name; t.seats = seats; t.shape = shape;
  state.orders.forEach(function (o) { if (o.tableId === t.id) o.tableName = t.name; });
  modal = null; tblForm = null;
  saveState(); render();
  toast(T(t.name + ' 테이블 저장 · ' + t.seats + '인석 · ' + sh.ko, 'บันทึกโต๊ะ ' + t.name + ' · ' + t.seats + ' ที่นั่ง · ' + sh.th), 'ok');
}

/* ------------------------------ 메뉴 편집 ------------------------------ */
function openEditModal(mode, id) {
  if (mode === 'add') {
    editForm = { mode: 'add', id: null, ko: '', th: '', art: 'generic', soldOut: false, note: '', noteTh: '', sizes: [{ label: '기본', th: '', price: 0 }], options: [], err: '' };
  } else {
    const m = state.menu.find(function (x) { return x.id === id; });
    if (!m) return;
    editForm = {
      mode: 'edit', id: m.id, ko: m.ko, th: m.th, art: m.art || 'generic', soldOut: !!m.soldOut,
      note: m.note || '', noteTh: m.noteTh || '',
      sizes: m.sizes.map(function (s) { return { label: s.label, th: s.th || '', price: s.price }; }),
      options: m.options.map(function (o) { return { id: o.id, label: o.label, th: o.th || '', price: o.price }; }),
      err: ''
    };
  }
  ui.editing = false;
  modal = { kind: 'edit-menu' };
  render();
}
function readEditFormFromDOM() {
  if (!editForm) return;
  const root = document.getElementById('editForm');
  if (!root) return;
  const ko = root.querySelector('[data-ef="ko"]');
  const th = root.querySelector('[data-ef="th"]');
  const sold = root.querySelector('[data-ef="soldOut"]');
  if (ko) editForm.ko = ko.value;
  if (th) editForm.th = th.value;
  if (sold) editForm.soldOut = sold.checked;
  const art = root.dataset.art;
  if (art) editForm.art = art;
  editForm.sizes = Array.from(root.querySelectorAll('.f-row.size-row')).map(function (r) {
    return {
      label: r.querySelector('[data-ef="sizeLabel"]').value,
      th: r.dataset.sth || '',
      price: Number(r.querySelector('[data-ef="sizePrice"]').value) || 0
    };
  });
  editForm.options = Array.from(root.querySelectorAll('.f-row.opt-row')).map(function (r) {
    return {
      id: r.dataset.oid || '',
      label: r.querySelector('[data-ef="optLabel"]').value,
      th: r.dataset.oth || '',
      price: Number(r.querySelector('[data-ef="optPrice"]').value) || 0
    };
  });
}
function saveEditForm() {
  readEditFormFromDOM();
  const f = editForm;
  if (!f) return;
  f.ko = String(f.ko || '').trim();
  f.th = String(f.th || '').trim();
  const sizes = f.sizes.map(function (s) { return { label: String(s.label || '').trim(), th: s.th || '', price: Math.max(0, Math.round(Number(s.price) || 0)) }; }).filter(function (s) { return s.label !== ''; });
  const options = f.options.map(function (o) { return { id: o.id || uid('opt'), label: String(o.label || '').trim(), th: o.th || '', price: Math.max(0, Math.round(Number(o.price) || 0)) }; }).filter(function (o) { return o.label !== ''; });
  if (!f.ko) { f.err = T('한국어 메뉴 이름을 입력해 주세요.', 'กรุณาใส่ชื่อเมนูภาษาเกาหลี'); renderModal(); return; }
  if (!sizes.length) { f.err = T('가격을 하나 이상 입력해 주세요. (크기 이름과 가격)', 'กรุณาใส่ราคาอย่างน้อยหนึ่งรายการ'); renderModal(); return; }
  const item = { id: f.id || uid('m'), ko: f.ko, th: f.th, art: f.art || 'generic', soldOut: !!f.soldOut, note: f.note || '', noteTh: f.noteTh || '', sizes: sizes, options: options };
  if (f.mode === 'add') { state.menu.push(item); toast(T(item.ko + ' 메뉴를 추가했어요', 'เพิ่มเมนู ' + (item.th || item.ko) + ' แล้ว'), 'ok'); }
  else { const i = state.menu.findIndex(function (m) { return m.id === f.id; }); if (i >= 0) state.menu[i] = item; toast(T(item.ko + ' 메뉴를 저장했어요', 'บันทึกเมนู ' + (item.th || item.ko) + ' แล้ว'), 'ok'); }
  modal = null; editForm = null;
  saveState(); render();
}

/* ------------------------------ 내보내기 / 백업 ------------------------------ */
function downloadFile(name, content, mime) {
  const blob = new Blob([content], { type: mime + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
}
function csvCell(v) {
  const s = String(v == null ? '' : v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function exportCSV() {
  const today = dateKey(Date.now());
  const rows = state.orders.filter(function (o) { return o.paidAt && dateKey(o.paidAt) === today; })
    .sort(function (a, b) { return (a.paidAt || 0) - (b.paidAt || 0); });
  const header = ['일자', '결제시각', '주문번호', '구분', '대상', '메뉴요약', '결제수단', '결제금액', '받은현금', '거스름돈', '상태', '주문접수시각', '메모'];
  const lines = [header.join(',')];
  rows.forEach(function (o) {
    lines.push([today, fmtTime(o.paidAt), pad3(o.no), typeKo(o.type), o.tableName || o.note || '', itemsSummary(o),
      o.paymentMethod === 'cash' ? '현금' : 'QR', orderTotal(o),
      o.paymentMethod === 'cash' ? o.cashReceived : orderTotal(o), o.change || 0,
      o.refunded ? '환불' : '완료', fmtTime(o.createdAt), o.note || ''].map(csvCell).join(','));
  });
  const csv = '\uFEFF' + lines.join('\r\n') + '\r\n';
  downloadFile('롱카오카무-POS-매출-' + today + '.csv', csv, 'text/csv');
  toast(T('CSV 저장 · 오늘 결제 ' + rows.length + '건', 'บันทึก CSV · ชำระวันนี้ ' + rows.length + ' รายการ'), 'ok');
}
function exportJSON() {
  const s = salesSummary();
  const data = {
    app: 'kaokhamu-pos', version: APP_VERSION, exportedAt: new Date().toISOString(), today: dateKey(Date.now()),
    daily: { date: dateKey(Date.now()), total: s.total, count: s.count, cash: s.cash, qr: s.qr, types: s.types },
    state: state
  };
  downloadFile('롱카오카무-POS-백업-' + fileStamp() + '.json', JSON.stringify(data, null, 2), 'application/json');
  toast(T('JSON 백업 파일을 저장했어요', 'บันทึกไฟล์สำรอง JSON แล้ว'), 'ok');
}
function backupPayload(orders) {
  const s = salesSummary();
  return {
    app: 'kaokhamu-pos', version: APP_VERSION, type: 'kaokhamu-pos-backup',
    sentAt: new Date().toISOString(), shop: '롱카오카무 · ลองข้าวขาหมู (อ.ลอง แพร่)',
    orders: orders.map(function (o) {
      return {
        id: o.id, no: pad3(o.no), type: o.type, typeLabel: typeLabel(o),
        target: o.tableName || o.note || '',
        status: o.refunded ? '환불' : '완료',
        method: o.paymentMethod === 'cash' ? '현금' : 'QR',
        total: orderTotal(o), cashReceived: o.cashReceived || 0, change: o.change || 0,
        createdAt: new Date(o.createdAt).toISOString(),
        paidAt: o.paidAt ? new Date(o.paidAt).toISOString() : '',
        refundedAt: o.refundedAt ? new Date(o.refundedAt).toISOString() : '',
        itemsSummary: itemsSummary(o),
        items: activeItems(o).map(function (it) {
          return { name: it.name, th: it.th || '', size: it.sizeLabel, qty: it.qty, unit: it.unitPrice, options: (it.options || []).map(function (x) { return x.label; }), lineTotal: lineTotal(it) };
        }),
        note: o.note || ''
      };
    }),
    daily: { date: dateKey(Date.now()), total: s.total, count: s.count, cash: s.cash, qr: s.qr, types: s.types }
  };
}
async function runBackup(auto) {
  if (backupBusy) return false;
  const url = (state.settings.backupUrl || '').trim();
  const pending = pendingBackupOrders();
  if (!url) {
    uiMsg.backupResult = { ok: false, text: T('웹훅 URL이 아직 없어요. Apps Script 코드를 복사해 설정하거나 JSON/CSV로 내보내세요.', 'ยังไม่มี URL เว็บฮุก คัดลอกโค้ด Apps Script ไปตั้งค่า หรือบันทึกเป็น JSON/CSV') };
    renderModal();
    toast(T('웹훅 URL이 없어 JSON/CSV 내보내기를 사용해 주세요', 'ไม่มี URL เว็บฮุก กรุณาใช้บันทึก JSON/CSV'), 'warn');
    return false;
  }
  if (!pending.length) {
    uiMsg.backupResult = { ok: true, text: T('백업할 새 내역이 없어요. 모두 최신 상태입니다.', 'ไม่มีรายการใหม่ที่ต้องสำรอง ข้อมูลล่าสุดแล้ว') };
    renderModal();
    toast(T('백업할 새 내역이 없어요', 'ไม่มีรายการใหม่ที่ต้องสำรอง'), 'ok');
    return true;
  }
  if (!isOnline()) {
    uiMsg.backupResult = { ok: false, text: T('오프라인 상태예요. 인터넷에 연결되면 다시 시도해 주세요.', 'ออฟไลน์อยู่ กรุณาลองใหม่เมื่อเชื่อมต่ออินเทอร์เน็ต') };
    renderModal();
    if (!auto) toast(T('오프라인 상태예요 · 연결 후 다시 시도해 주세요', 'ออฟไลน์ · เชื่อมต่อแล้วลองใหม่'), 'warn');
    return false;
  }
  backupBusy = true;
  state.settings.lastAttemptAt = Date.now();
  uiMsg.backupResult = { ok: true, text: T('백업 전송 중…', 'กำลังส่งข้อมูลสำรอง…') };
  render();
  try {
    const res = await fetch(url, {
      method: 'POST', redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(backupPayload(pending))
    });
    const text = await res.text();
    let j = null;
    try { j = JSON.parse(text); } catch (e) { }
    if (!res.ok || !j || j.ok !== true) throw new Error((j && j.error) ? j.error : ('응답 오류 ' + res.status));
    const now = Date.now();
    pending.forEach(function (o) { o.backedUp = true; });
    state.settings.lastBackupAt = now;
    state.settings.lastBackupMsg = pending.length + '건 전송 완료 (' + fmtDT(now) + ')';
    if (auto === 'close') state.settings.lastCloseBackupDate = dateKey(now);
    saveState();
    uiMsg.backupResult = { ok: true, text: T('백업 완료 · ' + pending.length + '건 전송 (' + fmtTime(now) + ')', 'สำรองแล้ว · ส่ง ' + pending.length + ' รายการ (' + fmtTime(now) + ')') };
    toast(T('백업 완료 · ' + pending.length + '건 전송', 'สำรองแล้ว · ส่ง ' + pending.length + ' รายการ'), 'ok');
  } catch (err) {
    const msg = err && err.message ? err.message : '네트워크 오류';
    state.settings.lastBackupMsg = '실패: ' + msg;
    saveState();
    uiMsg.backupResult = { ok: false, text: T('백업 실패: ' + msg + ' · JSON/CSV 내보내기로 바로 백업할 수 있어요.', 'สำรองไม่สำเร็จ: ' + msg + ' · บันทึกเป็น JSON/CSV ได้ทันที') };
    if (!auto) toast(T('백업에 실패했어요 · JSON/CSV 내보내기를 써주세요', 'สำรองไม่สำเร็จ · ใช้บันทึก JSON/CSV'), 'warn');
  } finally {
    backupBusy = false;
  }
  render();
  return !!(uiMsg.backupResult && uiMsg.backupResult.ok);
}
function copyText(text, okMsg) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { toast(okMsg || T('복사했어요', 'คัดลอกแล้ว'), 'ok'); return true; }, function () { return execCopy(text, okMsg); });
    }
  } catch (e) { }
  return Promise.resolve(execCopy(text, okMsg));
}
function execCopy(text, okMsg) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.top = '0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    toast(ok ? (okMsg || T('복사했어요', 'คัดลอกแล้ว')) : T('복사하지 못했어요 · 코드를 길게 눌러 직접 복사해 주세요', 'คัดลอกไม่ได้ · กดค้างที่โค้ดเพื่อคัดลอกเอง'), ok ? 'ok' : 'warn');
    return ok;
  } catch (e) {
    toast(T('복사하지 못했어요 · 코드를 직접 선택해 복사해 주세요', 'คัดลอกไม่ได้ · กรุณาเลือกโค้ดแล้วคัดลอกเอง'), 'warn');
    return false;
  }
}
function commitSettingsInputs() {
  const w = document.getElementById('webhookInput');
  if (w) state.settings.backupUrl = w.value.trim();
  const ct = document.getElementById('closeTimeInput');
  if (ct && ct.value) state.settings.closeTime = ct.value;
  saveState();
}
function autoBackupTick() {
  const s = state.settings;
  if (backupBusy || !s.backupUrl || !isOnline()) return;
  if (pendingBackupOrders().length === 0) return;
  const now = Date.now();
  if (now - (s.lastAttemptAt || 0) < 60000) return;
  if (s.interval === '10' || s.interval === '30') {
    const gap = (s.interval === '10' ? 10 : 30) * 60000;
    if (now - (s.lastAttemptAt || 0) >= gap) runBackup(true);
  } else if (s.interval === 'close') {
    const parts = String(s.closeTime || '21:00').split(':');
    const mins = (Number(parts[0]) || 0) * 60 + (Number(parts[1]) || 0);
    const d = new Date();
    if (d.getHours() * 60 + d.getMinutes() >= mins && s.lastCloseBackupDate !== dateKey(now)) runBackup('close');
  }
}

/* ------------------------------ 액션 ------------------------------ */
function handleAction(a, el) {
  switch (a) {
    case 'switch-tab': {
      commitSettingsInputs();
      ui.tab = el.dataset.tab;
      if (ui.tab !== 'hall') ui.editing = false;
      render();
      break;
    }
    case 'set-lang': {
      const v = el.dataset.lang;
      if (LANG_MODES.indexOf(v) < 0) break;
      commitSettingsInputs();
      state.settings.lang = v;
      saveState(); render();
      toast(T('화면 언어를 바꿨어요', 'เปลี่ยนภาษาเรียบร้อย'), 'ok');
      break;
    }
    case 'toggle-edit': ui.editing = !ui.editing; render(); break;
    case 'toggle-zone-visible': {
      const k = el.dataset.zone;
      if (k !== 'kitchen' && k !== 'entrance') break;
      const z = state.zones && state.zones[k];
      if (!z) break;
      z.visible = z.visible === false;
      saveState(); render();
      const isK = k === 'kitchen';
      toast(T((isK ? '주방' : '입구') + (z.visible ? ' 표시를 켰어요 · 홀 화면에 나타납니다' : ' 표시를 껐어요 · 홀 화면에서 숨겼습니다'),
        (isK ? 'ครัว' : 'ทางเข้า') + (z.visible ? ' แสดงในหน้าร้านแล้ว' : ' ซ่อนจากหน้าร้านแล้ว')), 'ok');
      break;
    }
    case 'add-table': addTable(); break;
    case 'table-edit': if (ui.editing) openTableEdit(el.dataset.id); break;
    case 'tbl-shape': {
      if (!tblForm) break;
      readTableFormFromDOM();
      const k = el.dataset.shape;
      if (TABLE_SHAPES[k]) {
        tblForm.shape = k;
        tblForm.seats = TABLE_SHAPES[k].seats;
        tblForm.w = TABLE_SHAPES[k].w;
        tblForm.h = TABLE_SHAPES[k].h;
      }
      renderModal();
      break;
    }
    case 'tbl-cancel': modal = null; tblForm = null; render(); break;
    case 'tbl-save': saveTableEdit(); break;
    case 'size-step': {
      const target = el.dataset.target, dim = el.dataset.dim;
      const f = sizeForm(target);
      if (!f) break;
      const dir = Number(el.dataset.dir) || 0;
      applySize(target, dim, (Number(f[dim]) || 0) + dir * 1);
      updateSizeUI(target);
      break;
    }
    case 'zone-click': {
      if (!ui.editing) break;
      if (Date.now() > suppressTableClickUntil) openZoneEdit(el.dataset.zone);
      break;
    }
    case 'zone-edit': if (ui.editing) openZoneEdit(el.dataset.zone); break;
    case 'zone-preset': {
      if (!zoneForm) break;
      readZoneFormFromDOM();
      const p = el.dataset.preset === 'v' ? 'v' : 'h';
      const sz = zonePresetSize(zoneForm.kind, p);
      zoneForm.w = sz.w; zoneForm.h = sz.h; zoneForm.preset = p;
      renderModal();
      break;
    }
    case 'zone-cancel': modal = null; zoneForm = null; render(); break;
    case 'zone-save': saveZoneEdit(); break;
    case 'delete-table': {
      const t = state.tables.find(function (x) { return x.id === el.dataset.id; });
      if (!t) break;
      if (activeOrderForTable(t.id)) { toast(T('진행 중인 주문이 있는 테이블은 완료 후 삭제할 수 있어요', 'โต๊ะที่มีออเดอร์ค้างอยู่ลบไม่ได้จนกว่าจะปิดออเดอร์'), 'warn'); break; }
      askConfirm({
        title: T(t.name + ' 삭제', 'ลบ ' + t.name), message: T(t.name + ' 테이블을 배치에서 지울까요?', 'ต้องการลบโต๊ะ ' + t.name + ' ออกจากผังหรือไม่?'), okLabel: T('삭제', 'ลบ'), cancelLabel: T('닫기', 'ปิด'), danger: true,
        onOk: function () { state.tables = state.tables.filter(function (x) { return x.id !== t.id; }); saveState(); render(); toast(T(t.name + ' 테이블을 삭제했어요', 'ลบโต๊ะ ' + t.name + ' แล้ว')); }
      });
      break;
    }
    case 'quick-order': openMenuSheet({ mode: 'quick', orderType: el.dataset.type, tableId: null, orderId: null }); break;
    case 'table-click': {
      const t = state.tables.find(function (x) { return x.id === el.dataset.id; });
      if (!t) break;
      if (ui.editing) {
        if (Date.now() > suppressTableClickUntil) openTableEdit(t.id);
        break;
      }
      const o = activeOrderForTable(t.id);
      if (o) { modal = { kind: 'order', orderId: o.id }; render(); }
      else openMenuSheet({ mode: 'new', orderType: 'store', tableId: t.id, orderId: null });
      break;
    }
    case 'menu-tile': handleMenuTile(el.dataset.id); break;
    case 'menu-close': sheet = null; opt = null; if (modal && modal.kind === 'option') modal = null; render(); break;
    case 'opt-close': opt = null; modal = null; renderModal(); break;
    case 'opt-size': if (opt) { opt.sizeIdx = Number(el.dataset.idx) || 0; renderModal(); } break;
    case 'opt-toggle': if (opt) { const id = el.dataset.id; const i = opt.optIds.indexOf(id); if (i >= 0) opt.optIds.splice(i, 1); else opt.optIds.push(id); renderModal(); } break;
    case 'opt-qty-minus': if (opt) { opt.qty = Math.max(1, opt.qty - 1); renderModal(); } break;
    case 'opt-qty-plus': if (opt) { opt.qty = Math.min(99, opt.qty + 1); renderModal(); } break;
    case 'opt-add': optAdd(); break;
    case 'cart-inc': {
      const l = sheet && sheet.cart.find(function (c) { return c.key === el.dataset.key; });
      if (l) { l.qty = Math.min(99, l.qty + 1); render(); }
      break;
    }
    case 'cart-dec': {
      if (!sheet) break;
      const i = sheet.cart.findIndex(function (c) { return c.key === el.dataset.key; });
      if (i >= 0) { sheet.cart[i].qty -= 1; if (sheet.cart[i].qty <= 0) sheet.cart.splice(i, 1); render(); }
      break;
    }
    case 'cart-remove': if (sheet) { sheet.cart = sheet.cart.filter(function (c) { return c.key !== el.dataset.key; }); render(); } break;
    case 'cart-submit': submitCart(); break;
    case 'set-filter': ui.orderFilter = el.dataset.filter; render(); break;
    case 'open-order': modal = { kind: 'order', orderId: el.dataset.id }; render(); break;
    case 'order-serve': serveOrder(el.dataset.id); break;
    case 'open-pay': case 'order-pay': openPayment(el.dataset.id); break;
    case 'order-add-items': {
      const o = state.orders.find(function (x) { return x.id === el.dataset.id; });
      if (!o) break;
      if (o.paid) { toast(T('이미 결제된 주문에는 추가할 수 없어요', 'ออเดอร์ที่ชำระแล้วเพิ่มรายการไม่ได้'), 'warn'); break; }
      modal = null;
      openMenuSheet({ mode: 'add', orderType: o.type, tableId: o.tableId, orderId: o.id });
      break;
    }
    case 'order-cancel': {
      const o = state.orders.find(function (x) { return x.id === el.dataset.id; });
      if (!o) break;
      const paidNote = (o.paid && !o.refunded) ? '\n\n' + T('이미 결제된 주문이라 매출에서도 환불 처리됩니다.', 'ออเดอร์นี้ชำระแล้ว ระบบจะคืนเงินในยอดขายด้วย') : '';
      askConfirm({
        title: T('주문 취소 · ', 'ยกเลิกออเดอร์ · ') + pad3(o.no),
        message: typeLabel(o) + ' · ' + baht(orderTotal(o)) + '\n' + T('정말 이 주문을 취소할까요?', 'ยืนยันยกเลิกออเดอร์นี้หรือไม่?') + paidNote,
        okLabel: T('주문 취소', 'ยกเลิกออเดอร์'), cancelLabel: T('돌아가기', 'ย้อนกลับ'), danger: true,
        onOk: function () { cancelOrder(o.id); }
      });
      break;
    }
    case 'cancel-item': askCancelItem(Number(el.dataset.idx)); break;
    case 'refund-order': {
      const o = state.orders.find(function (x) { return x.id === el.dataset.id; });
      if (!o || o.refunded) break;
      askConfirm({
        title: T('결제 취소(환불) · ', 'ยกเลิกการชำระ (คืนเงิน) · ') + pad3(o.no),
        message: typeLabel(o) + ' · ' + itemsSummary(o) + ' · ' + baht(orderTotal(o)) + '\n' + T('이 결제를 취소하고 오늘 매출에서 뺄까요?', 'ยกเลิกการชำระนี้และตัดออกจากยอดขายวันนี้หรือไม่?'),
        okLabel: T('환불 처리', 'คืนเงิน'), cancelLabel: T('닫기', 'ปิด'), danger: true,
        onOk: function () { refundOrder(o.id); }
      });
      break;
    }
    case 'pay-method': if (pay) { pay.method = el.dataset.method; renderModal(); } break;
    case 'pay-bill': if (pay) { pay.received = Math.min(999999, (pay.received || 0) + Number(el.dataset.val)); renderModal(); } break;
    case 'pay-exact': if (pay) { const o = state.orders.find(function (x) { return x.id === pay.orderId; }); if (o) pay.received = orderTotal(o); renderModal(); } break;
    case 'pay-clear': if (pay) { pay.received = 0; renderModal(); } break;
    case 'pay-key': if (pay) { payKey(el.dataset.key); renderModal(); } break;
    case 'qr-confirm': if (pay) completePayment('qr', 0); break;
    case 'cash-confirm': {
      if (!pay) break;
      const o = state.orders.find(function (x) { return x.id === pay.orderId; });
      if (o && (pay.received || 0) >= orderTotal(o)) completePayment('cash', pay.received || 0);
      break;
    }
    case 'pay-close': { const back = modal && modal.back ? modal.back : null; pay = null; modal = back; render(); break; }
    case 'pay-success-close': { const r = pay && pay.result ? pay.result : null; pay = null; modal = null; render(); if (r) toast(T('결제 완료 · ', 'ชำระแล้ว · ') + pad3(r.no) + ' · ' + baht(r.total), 'ok'); break; }
    case 'modal-close': { const back = modal && modal.back ? modal.back : null; modal = back; opt = null; pay = null; render(); break; }
    case 'confirm-no': { const b = modal && modal.back ? modal.back : null; modal = b || null; render(); break; }
    case 'confirm-yes': { const fn = modal && modal.onOk; modal = null; if (typeof fn === 'function') fn(); else render(); break; }
    case 'menu-add': openEditModal('add'); break;
    case 'menu-edit': openEditModal('edit', el.dataset.id); break;
    case 'menu-delete': {
      const m = state.menu.find(function (x) { return x.id === el.dataset.id; });
      if (!m) break;
      askConfirm({
        title: T('메뉴 삭제 · ', 'ลบเมนู · ') + primary(m.ko, m.th), message: T("'" + m.ko + "' 메뉴를 메뉴판에서 삭제할까요?\n이미 접수된 주문 내역에는 영향이 없습니다.", "ลบเมนู '" + (m.th || m.ko) + "' ออกจากเมนูหรือไม่?\nออเดอร์ที่รับไว้แล้วไม่ได้รับผลกระทบ"), okLabel: T('삭제', 'ลบ'), cancelLabel: T('닫기', 'ปิด'), danger: true,
        onOk: function () { state.menu = state.menu.filter(function (x) { return x.id !== m.id; }); saveState(); render(); toast(T(m.ko + ' 메뉴를 삭제했어요', 'ลบเมนู ' + (m.th || m.ko) + ' แล้ว')); }
      });
      break;
    }
    case 'toggle-soldout': {
      const m = state.menu.find(function (x) { return x.id === el.dataset.id; });
      if (!m) break;
      m.soldOut = !m.soldOut; saveState(); render();
      toast(primary(m.ko, m.th) + ' · ' + (m.soldOut ? T('오늘 품절로 표시했어요', 'ตั้งเป็นหมดวันนี้แล้ว') : T('품절을 해제했어요', 'ยกเลิกสถานะหมดแล้ว')), m.soldOut ? 'warn' : 'ok');
      break;
    }
    case 'edit-add-size': readEditFormFromDOM(); if (editForm) { editForm.sizes.push({ label: '', th: '', price: 0 }); renderModal(); } break;
    case 'edit-del-size': readEditFormFromDOM(); if (editForm && editForm.sizes.length > 1) { editForm.sizes.splice(Number(el.dataset.idx), 1); renderModal(); } break;
    case 'edit-add-opt': readEditFormFromDOM(); if (editForm) { editForm.options.push({ id: uid('opt'), label: '', th: '', price: 0 }); renderModal(); } break;
    case 'edit-del-opt': readEditFormFromDOM(); if (editForm) { editForm.options.splice(Number(el.dataset.idx), 1); renderModal(); } break;
    case 'edit-art': readEditFormFromDOM(); if (editForm) { editForm.art = el.dataset.art; renderModal(); } break;
    case 'edit-save': saveEditForm(); break;
    case 'edit-cancel': modal = null; editForm = null; render(); break;
    case 'set-interval': {
      commitSettingsInputs();
      state.settings.interval = el.dataset.val;
      if (state.settings.interval !== 'manual') state.settings.lastAttemptAt = Date.now();
      saveState(); render();
      break;
    }
    case 'save-settings': commitSettingsInputs(); render(); toast(T('설정을 저장했어요', 'บันทึกการตั้งค่าแล้ว'), 'ok'); break;
    case 'open-backup': modal = { kind: 'backup' }; renderModal(); break;
    case 'backup-now': runBackup(false); break;
    case 'export-json': exportJSON(); break;
    case 'export-csv': exportCSV(); break;
    case 'show-gas': modal = { kind: 'gas', back: (modal && modal.kind === 'backup') ? modal : null }; renderModal(); break;
    case 'copy-gas': copyText(GAS_CODE, T('Apps Script 코드를 복사했어요', 'คัดลอกโค้ด Apps Script แล้ว')); break;
  }
}

/* ------------------------------ 이벤트 ------------------------------ */
function closeOverlayBackdrop(e) {
  const kind = e.target.dataset.overlay;
  if (kind === 'option') { opt = null; modal = null; renderModal(); }
  else if (kind === 'payment') { if (pay && pay.step === 'success') return; const back = modal && modal.back ? modal.back : null; pay = null; modal = back; render(); }
  else if (kind === 'confirm') { const b = modal && modal.back ? modal.back : null; modal = b || null; render(); }
  else if (kind === 'edit-menu') { modal = null; editForm = null; render(); }
  else if (kind === 'table-edit') { modal = null; tblForm = null; render(); }
  else if (kind === 'zone-edit') { modal = null; zoneForm = null; render(); }
  else { const back = modal && modal.back ? modal.back : null; modal = back || null; render(); }
}

document.addEventListener('click', function (e) {
  if (e.target && e.target.classList && e.target.classList.contains('overlay')) { closeOverlayBackdrop(e); return; }
  const el = e.target.closest ? e.target.closest('[data-action]') : null;
  if (!el) return;
  handleAction(el.dataset.action, el);
});

document.addEventListener('input', function (e) {
  const t = e.target;
  if (!t) return;
  if (t.id === 'webhookInput') { state.settings.backupUrl = t.value.trim(); saveStateLocal(); return; }
  if (t.id === 'cartNote' && sheet) { sheet.ctx.note = t.value; return; }
  if (t.id === 'tblNameInput' && tblForm) { tblForm.name = t.value; return; }
  if (t.id === 'tblSeatsInput' && tblForm) { tblForm.seats = Number(t.value) || 0; return; }
  if (t.id === 'zoneLabelKo' && zoneForm) { zoneForm.labelKo = t.value; return; }
  if (t.id === 'zoneLabelTh' && zoneForm) { zoneForm.labelTh = t.value; return; }
  if (t.matches && t.matches('input[data-size-range]')) {
    applySize(t.dataset.target, t.dataset.dim, Number(t.value));
    updateSizeUI(t.dataset.target);
    return;
  }
  if (t.closest && t.closest('#editForm')) readEditFormFromDOM();
});

document.addEventListener('change', function (e) {
  const t = e.target;
  if (!t) return;
  if (t.id === 'closeTimeInput') { state.settings.closeTime = t.value || '21:00'; saveState(); return; }
  if (t.id === 'prepayChk' && sheet) { sheet.ctx.prepay = t.checked; return; }
  if (t.id === 'payFinalizeChk' && pay) { pay.finalize = t.checked; return; }
  if (t.matches && t.matches('[data-ef="soldOut"]')) readEditFormFromDOM();
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    if (modal) {
      if (modal.kind === 'confirm') { const b = modal.back || null; modal = b; render(); return; }
      if (modal.kind === 'edit-menu') { modal = null; editForm = null; render(); return; }
      if (modal.kind === 'table-edit') { modal = null; tblForm = null; render(); return; }
      if (modal.kind === 'zone-edit') { modal = null; zoneForm = null; render(); return; }
      if (modal.kind === 'payment') { if (pay && pay.step === 'success') return; const b = modal.back || null; pay = null; modal = b; render(); return; }
      if (modal.kind === 'option') { opt = null; modal = null; renderModal(); return; }
      const back = modal.back || null; modal = back; render(); return;
    }
    if (sheet) { sheet = null; render(); }
  }
});

/* ---- 테이블·주방·입구 드래그 (마우스 + 터치 포인터) + 편집 모드에서 탭하면 설정 ---- */
document.addEventListener('pointerdown', function (e) {
  if (!ui.editing || ui.tab !== 'hall') return;
  if (e.target.closest && e.target.closest('button')) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const floor = document.getElementById('floor');
  if (!floor) return;
  const tbl = e.target.closest ? e.target.closest('.tbl') : null;
  if (tbl) {
    const t = state.tables.find(function (x) { return x.id === tbl.dataset.id; });
    if (!t) return;
    const rect = floor.getBoundingClientRect();
    dragState = { kind: 'table', el: tbl, item: t, rect: rect, startX: e.clientX, startY: e.clientY, origX: t.x, origY: t.y, origW: t.w, origH: t.h, moved: false, nx: t.x, ny: t.y, tapAt: Date.now() };
    tbl.classList.add('dragging');
    try { tbl.setPointerCapture(e.pointerId); } catch (err) { }
    e.preventDefault();
    return;
  }
  const zn = e.target.closest ? e.target.closest('.zone') : null;
  if (!zn || !zn.dataset.zone) return;
  const z = state.zones && state.zones[zn.dataset.zone];
  if (!z) return;
  const rect = floor.getBoundingClientRect();
  dragState = { kind: 'zone', zoneKind: zn.dataset.zone, el: zn, item: z, rect: rect, startX: e.clientX, startY: e.clientY, origX: z.x, origY: z.y, origW: z.w, origH: z.h, moved: false, nx: z.x, ny: z.y, tapAt: Date.now() };
  zn.classList.add('dragging');
  try { zn.setPointerCapture(e.pointerId); } catch (err) { }
  e.preventDefault();
});
document.addEventListener('pointermove', function (e) {
  if (!dragState) return;
  const dx = (e.clientX - dragState.startX) / dragState.rect.width * 100;
  const dy = (e.clientY - dragState.startY) / dragState.rect.height * 100;
  if (!dragState.moved && Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) < 4) return;
  dragState.moved = true;
  dragState.nx = Math.round(Math.max(0, Math.min(100 - dragState.origW, dragState.origX + dx)) * 10) / 10;
  dragState.ny = Math.round(Math.max(0, Math.min(100 - dragState.origH, dragState.origY + dy)) * 10) / 10;
  dragState.el.style.left = dragState.nx + '%';
  dragState.el.style.top = dragState.ny + '%';
});
function endDrag() {
  if (!dragState) return;
  const d = dragState;
  dragState = null;
  d.el.classList.remove('dragging');
  if (d.moved) {
    d.item.x = d.nx; d.item.y = d.ny;
    suppressTableClickUntil = Date.now() + 350;
    saveState(); render();
  } else {
    suppressTableClickUntil = Date.now() + 350;
    if (d.kind === 'zone') openZoneEdit(d.zoneKind);
    else openTableEdit(d.item.id);
  }
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', function () { if (dragState) { dragState.el.classList.remove('dragging'); dragState = null; } });

/* ------------------------------ 시작 ------------------------------ */
function boot() {
  loadState();
  window.addEventListener('online', function () { render(); toast(T('인터넷 연결됨 · 온라인 상태', 'เชื่อมต่ออินเทอร์เน็ตแล้ว · ออนไลน์'), 'ok'); });
  window.addEventListener('offline', function () { render(); toast(T('인터넷 연결이 끊겼어요 · 오프라인 저장으로 계속 작동합니다', 'อินเทอร์เน็ตหลุด · ยังบันทึกในเครื่องและทำงานต่อได้'), 'warn'); });
  render();
  tryLoadFromIDB();
  if (!SINGLE_FILE && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (err) { console.warn('서비스워커 등록 실패', err); });
    });
  }
  setInterval(autoBackupTick, 20000);
  setInterval(function () {
    if (document.hidden || dragState || modal || sheet) return;
    if (ui.tab === 'hall' || ui.tab === 'orders') render();
  }, 30000);
}
boot();


