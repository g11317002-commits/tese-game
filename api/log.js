// 檔案位置：api/log.js (請確保它在專案資料夾的 api/ 目錄下)

module.exports = async function handler(req, res) {
  // ==========================================
  // 1. 設定 CORS (跨來源資源共用)
  // 小艾白話文：告訴瀏覽器「我們允許這個遊戲網頁傳資料過來」，不要把它當成駭客擋掉！
  // ==========================================
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // 處理 OPTIONS 預檢請求 (瀏覽器在發送 POST 前，會先偷偷問能不能傳)
  if (req.method === 'OPTIONS') {
    return res.status(200).json({ status: 'ok' });
  }

  // ==========================================
  // 2. 檢查請求方法
  // 小艾白話文：這座橋只開放給「送資料 (POST)」的車輛通行，其他都不准！
  // ==========================================
  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'error', message: 'Method not allowed' });
  }

  try {
    // ==========================================
    // 3. 拿出藏好的 GAS 鑰匙
    // 小艾白話文：從 Vercel 的保險箱 (環境變數) 裡拿出你設定好的 GAS_URL
    // ==========================================
    const gasUrl = process.env.GAS_URL;

    if (!gasUrl) {
      return res.status(500).json({
        status: 'error',
        message: 'GAS_URL environment variable not set (請檢查 Vercel 環境變數設定)'
      });
    }

    // ==========================================
    // 4. 把資料轉交給 GAS 小精靈
    // ==========================================
    const response = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body), // Vercel 會自動幫我們把前端傳來的包裹整理好
      redirect: 'follow'              // 【超級關鍵】GAS 收到資料後會「轉址」，這個設定讓 Vercel 乖乖跟著走，不會迷路斷線！
    });

    // 取得 GAS 寫入試算表後的成功回報
    const result = await response.json();
    
    // 把成功回報傳回給前端遊戲畫面 (這時候小艾就會放煙火啦)
    return res.status(200).json(result);

  } catch (error) {
    // 萬一橋樑斷了，印出錯誤原因
    console.error('Error forwarding to GAS:', error);
    return res.status(500).json({
      status: 'error',
      message: error.toString()
    });
  }
};