// Code.gs
// Google Apps Script 後端
// 請先建立 Google Sheet，第一列欄位如下：
// A: id
// B: timestamp
// C: name
// D: email
// E: stageId
// F: event
// G: difficulty
// H: unit
// I: topic
// J: attempts
// K: resultOk
// L: studentAnswer
// M: hintText
// N: log

const SHEET_URL = '請貼上你的 Google Sheet URL';
const SHEET_NAME = 'Sheet1';

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: 'ok',
      message: 'API is running'
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(10000);

    const bodyText = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(bodyText);

    const name = data.name || '';
    const email = data.email || '';

    let logObj = {};
    let rawLog = data.log || '';

    if (typeof rawLog === 'string') {
      try {
        logObj = JSON.parse(rawLog);
      } catch (err) {
        logObj = { raw: rawLog };
      }
    } else if (typeof rawLog === 'object' && rawLog !== null) {
      logObj = rawLog;
      rawLog = JSON.stringify(rawLog);
    }

    const stageId = logObj.stageId || '';
    const eventName = logObj.event || '';
    const difficulty = logObj.difficulty || '';
    const unit = logObj.unit || '';
    const topic = logObj.topic || '';
    const attempts = logObj.attemptsInStage || '';
    const resultOk = (typeof logObj.resultOk === 'boolean') ? String(logObj.resultOk) : '';
    const studentAnswer = logObj.studentAnswer || '';
    const hintText = logObj.hintText || '';

    const sheet = SpreadsheetApp.openByUrl(SHEET_URL).getSheetByName(SHEET_NAME);
    const id = sheet.getLastRow(); // 第 1 列是標題，所以第 2 列資料 id 會是 1
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');

    sheet.appendRow([
      id,
      timestamp,
      name,
      email,
      stageId,
      eventName,
      difficulty,
      unit,
      topic,
      attempts,
      resultOk,
      studentAnswer,
      hintText,
      rawLog
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Data saved',
        id: id
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'error',
        message: String(error)
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } finally {
    if (lock.hasLock()) {
      lock.releaseLock();
    }
  }
}
