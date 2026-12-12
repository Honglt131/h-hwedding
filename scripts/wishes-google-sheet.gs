/**
 * Lưu lời chúc của khách vào Google Sheet. Web gọi tới script này qua /api/wishes.
 *
 * Cài đặt (làm một lần):
 * 1. Mở https://sheets.new để tạo Google Sheet mới, đặt tên ví dụ "Lời chúc cưới".
 * 2. Menu Tiện ích (Extensions) → Apps Script. Xoá code mẫu, dán toàn bộ file này vào, bấm Lưu.
 * 3. Bấm Triển khai → Tùy chọn triển khai mới → bánh răng → Ứng dụng web.
 *      Thực thi với tư cách: Tôi
 *      Người có quyền truy cập: Bất kỳ ai
 *    Bấm Triển khai, cấp quyền cho tài khoản của bạn (nếu Google báo "ứng dụng chưa được xác minh":
 *    Nâng cao → Đi tới ... → Cho phép; đây là script của chính bạn nên an toàn).
 * 4. Sao chép "URL ứng dụng web" (dạng https://script.google.com/macros/s/.../exec) và dán vào
 *    WISHES_SHEET_URL trong src/components/home/wedding.ts.
 *
 * Sửa script này về sau: Triển khai → Quản lý các lần triển khai → bút chì → Phiên bản: Phiên bản mới,
 * để giữ nguyên URL cũ.
 *
 * Gỡ một lời chúc: xoá dòng đó trong sheet "LoiChuc".
 */

const SHEET_NAME = "LoiChuc";
const MAX_NAME = 60;
const MAX_MESSAGE = 500;

function getSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    sheet.appendRow(["id", "Tên", "Lời chúc", "Thời gian"]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

/** Every wish, newest first. */
function doGet() {
  const rows = getSheet_().getDataRange().getValues().slice(1);
  const wishes = rows
    .filter((row) => row[0] && row[1] && row[2])
    .map((row) => ({
      id: String(row[0]),
      name: String(row[1]),
      message: String(row[2]),
      createdAt: row[3] instanceof Date ? row[3].toISOString() : String(row[3]),
    }))
    .reverse();
  return json_(wishes);
}

/** Adds one wish sent as JSON: { name, message }. */
function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ error: "Dữ liệu không hợp lệ." });
  }
  const name = String(body.name || "").trim();
  const message = String(body.message || "").trim();
  if (!name || !message) return json_({ error: "Vui lòng nhập tên và lời chúc." });
  if (name.length > MAX_NAME || message.length > MAX_MESSAGE) return json_({ error: "Tên hoặc lời chúc quá dài." });

  const createdAt = new Date();
  const wish = { id: Utilities.getUuid(), name: name, message: message, createdAt: createdAt.toISOString() };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    // The leading apostrophe keeps text as text: "=..." is not run as a formula, "0912..." keeps its 0.
    getSheet_().appendRow([wish.id, "'" + name, "'" + message, createdAt]);
  } finally {
    lock.releaseLock();
  }
  return json_(wish);
}
