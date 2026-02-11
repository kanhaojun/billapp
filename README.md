# 記帳 App

以 JavaScript 撰寫的記帳應用，可儲存每日花費並定時輸出 JSON。

## 功能

- **新增花費**：日期、金額、類別（飲食 / 交通 / 娛樂 / 購物 / 住宿 / 其他）、備註
- **儲存**：資料存於瀏覽器 `localStorage`，關閉分頁後仍保留
- **輸出 JSON**：可「立即輸出」下載 JSON 檔，或勾選「定時輸出」依設定的間隔（分鐘）自動下載

## 使用方式

1. 用瀏覽器開啟 `index.html`（直接雙擊或透過本地伺服器）。
2. 填寫表單後按「新增」記錄花費。
3. 按「立即輸出 JSON」下載目前所有紀錄的 JSON 檔。
4. 勾選「定時輸出」並設定間隔分鐘數，即會依該間隔自動下載 JSON。

## 檔案

- `index.html`：頁面結構
- `app.js`：記帳邏輯、儲存、定時輸出
- `styles.css`：樣式
- `note.txt`：需求說明

## JSON 輸出格式

```json
{
  "exportedAt": "2025-02-12T...",
  "total": 筆數,
  "expenses": [
    {
      "id": "...",
      "date": "YYYY-MM-DD",
      "amount": 數字,
      "category": "類別",
      "note": "備註",
      "createdAt": "ISO 時間"
    }
  ]
}
```
