/**
 * ISP Billing System - Google Sheets API (Apps Script Web App)
 *
 * របៀបដំឡើង៖
 * 1. បង្កើត Google Sheet ថ្មី > Extensions > Apps Script > បិទភ្ជាប់កូដនេះ
 * 2. Project Settings > Script Properties > បន្ថែម API_SECRET = (ដូច SHEETS_API_SECRET ក្នុង backend/.env)
 * 3. Run function setup() ម្តង ដើម្បីបង្កើត sheet និង header
 * 4. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone)
 * 5. យក URL ទៅដាក់ក្នុង SHEETS_API_URL
 */

var SCHEMA = {
  Users: ['id', 'username', 'passwordHash', 'role', 'createdAt'],
  Packages: ['id', 'name', 'speed', 'price', 'description', 'active'],
  Customers: ['id', 'name', 'phone', 'address', 'packageId', 'status', 'startDate', 'createdAt'],
  Invoices: ['id', 'customerId', 'month', 'amount', 'status', 'dueDate', 'createdAt'],
  Payments: ['id', 'invoiceId', 'customerId', 'amount', 'method', 'paidAt', 'note']
};

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SCHEMA).forEach(function (name) {
    var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    var headers = SCHEMA[name];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    // រក្សាទុកជា text ដើម្បីកុំឲ្យ Sheets បម្លែង id/ថ្ងៃខែ/លេខទូរស័ព្ទដោយស្វ័យប្រវត្តិ
    sheet.getRange(2, 1, sheet.getMaxRows() - 1, headers.length).setNumberFormat('@');
  });
}

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty('API_SECRET');
    if (!secret) return json_({ ok: false, error: 'Script Property API_SECRET មិនទាន់កំណត់ក្នុង project នេះ' });
    if (req.secret !== secret) {
      return json_({ ok: false, error: 'Unauthorized: API_SECRET មិនដូចគ្នា (ប្រវែងក្នុង Apps Script = ' + secret.length + ')' });
    }
    if (!SCHEMA[req.sheet]) return json_({ ok: false, error: 'Unknown sheet: ' + req.sheet });

    if (req.action === 'list') return json_({ ok: true, data: list_(req.sheet) });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      switch (req.action) {
        case 'insert': return json_({ ok: true, data: insert_(req.sheet, req.rows) });
        case 'update': return json_({ ok: true, data: update_(req.sheet, req.id, req.data) });
        case 'remove': return json_({ ok: true, data: remove_(req.sheet, req.id) });
        default: return json_({ ok: false, error: 'Unknown action: ' + req.action });
      }
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function sheet_(name) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet) throw new Error('Sheet not found: ' + name + ' (run setup())');
  return sheet;
}

function list_(name) {
  var headers = SCHEMA[name];
  var sheet = sheet_(name);
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(2, 1, last - 1, headers.length).getDisplayValues();
  return values
    .filter(function (r) { return r[0] !== ''; })
    .map(function (r) {
      var obj = {};
      headers.forEach(function (h, i) { obj[h] = r[i]; });
      return obj;
    });
}

function insert_(name, rows) {
  var headers = SCHEMA[name];
  if (!rows || !rows.length) return [];
  var values = rows.map(function (row) {
    return headers.map(function (h) { return row[h] == null ? '' : String(row[h]); });
  });
  var sheet = sheet_(name);
  var range = sheet.getRange(sheet.getLastRow() + 1, 1, values.length, headers.length);
  range.setNumberFormat('@').setValues(values);
  return rows;
}

function findRow_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return -1;
  var ids = sheet.getRange(2, 1, last - 1, 1).getDisplayValues();
  for (var i = 0; i < ids.length; i++) if (ids[i][0] === String(id)) return i + 2;
  return -1;
}

function update_(name, id, data) {
  var headers = SCHEMA[name];
  var sheet = sheet_(name);
  var row = findRow_(sheet, id);
  if (row < 0) throw new Error('Not found: ' + id);
  var range = sheet.getRange(row, 1, 1, headers.length);
  var current = range.getDisplayValues()[0];
  var next = headers.map(function (h, i) {
    if (h === 'id') return current[i];
    return data[h] === undefined || data[h] === null ? current[i] : String(data[h]);
  });
  range.setNumberFormat('@').setValues([next]);
  var obj = {};
  headers.forEach(function (h, i) { obj[h] = next[i]; });
  return obj;
}

function remove_(name, id) {
  var sheet = sheet_(name);
  var row = findRow_(sheet, id);
  if (row < 0) throw new Error('Not found: ' + id);
  sheet.deleteRow(row);
  return { id: id };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
