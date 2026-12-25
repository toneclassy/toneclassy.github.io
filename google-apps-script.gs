// =========================================================================
// HƯỚNG DẪN NỐI FORM ĐẶT HÀNG VÀO GOOGLE SHEETS:
// 1. Tạo 1 Google Sheet mới, đặt dòng 1 là tiêu đề:
//    Thời gian | Họ tên | SĐT | Địa chỉ | Combo | Size | Màu | Ghi chú | Link
// 2. Vào menu: Tiện ích mở rộng (Extensions) -> Apps Script
// 3. Xoá code cũ, dán toàn bộ code dưới đây vào -> Lưu (Ctrl+S)
// 4. Bấm Deploy -> New deployment -> Web app
//    - Execute as: Me
//    - Who has access: Anyone
// 5. Copy URL Web App vừa tạo, dán vào biến GOOGLE_SHEET_WEBHOOK_URL
//    ở đầu file custom.js rồi push lên GitHub là xong!
// =========================================================================

function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = JSON.parse(e.postData.contents);

    // Nhánh 1: Đếm sự kiện Landing Page (PageView / AddToCart / Purchase) vào tab 'THỐNG KÊ LP'
    if (data.type === 'track' && data.event) {
      var pageUrl = String(data.page_url || '');
      if (/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(pageUrl)) {
        return ContentService
          .createTextOutput(JSON.stringify({ status: 'ignored_localhost' }))
          .setMimeType(ContentService.MimeType.JSON);
      }
      var statSheet = ss.getSheetByName('THỐNG KÊ LP');
      if (!statSheet) {
        statSheet = ss.insertSheet('THỐNG KÊ LP');
        statSheet.appendRow(['Ngày', 'PageView', 'AddToCart', 'Purchase', 'Cập nhật cuối']);
      }
      var todayStr = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd');
      var nowStr = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm:ss dd/MM/yyyy');
      var colMap = { PageView: 2, AddToCart: 3, Purchase: 4 };
      var targetCol = colMap[data.event];
      if (!targetCol) {
        return ContentService
          .createTextOutput(JSON.stringify({ status: 'ignored_event' }))
          .setMimeType(ContentService.MimeType.JSON);
      }
      var lock = LockService.getScriptLock();
      lock.waitLock(5000);
      try {
        var lastRow = statSheet.getLastRow();
        var rowIndex = -1;
        if (lastRow >= 2) {
          var dates = statSheet.getRange(2, 1, lastRow - 1, 1).getValues();
          for (var i = 0; i < dates.length; i++) {
            var cellVal = dates[i][0];
            var cellStr = cellVal instanceof Date
              ? Utilities.formatDate(cellVal, 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd')
              : String(cellVal || '').trim();
            if (cellStr === todayStr) {
              rowIndex = i + 2;
              break;
            }
          }
        }
        if (rowIndex === -1) {
          statSheet.appendRow([
            todayStr,
            data.event === 'PageView' ? 1 : 0,
            data.event === 'AddToCart' ? 1 : 0,
            data.event === 'Purchase' ? 1 : 0,
            nowStr
          ]);
        } else {
          var curVal = Number(statSheet.getRange(rowIndex, targetCol).getValue() || 0);
          statSheet.getRange(rowIndex, targetCol).setValue(curVal + 1);
          statSheet.getRange(rowIndex, 5).setValue(nowStr);
        }
      } finally {
        lock.releaseLock();
      }
      return ContentService
        .createTextOutput(JSON.stringify({ status: 'ok', tracked: data.event }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Nhánh 2: Ghi đơn hàng vào tab 'KHÁCH ONL' (giữ nguyên)
    var sheet = ss.getSheetByName('KHÁCH ONL') || ss.getActiveSheet();
    sheet.appendRow([
      data.timestamp || new Date().toLocaleString('vi-VN'),
      data.full_name || '',
      "'" + (data.phone_number || ''),
      data.address || '',
      data.combo || '',
      data.size || '',
      data.color || '',
      data.note || '',
      data.page_url || ''
    ]);
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
