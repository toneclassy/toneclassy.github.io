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
    var sheet = ss.getSheetByName('KHÁCH ONL') || ss.getActiveSheet();
    var data = JSON.parse(e.postData.contents);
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
