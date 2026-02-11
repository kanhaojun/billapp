/**
 * 記帳 App - 可存每日花費，定時輸出 JSON
 */

const STORAGE_KEY = 'bill-expenses';
const LAST_EXPORT_KEY = 'bill-last-export';
const AUTO_EXPORT_KEY = 'bill-auto-export';
const EXPORT_INTERVAL_KEY = 'bill-export-interval';

// 取得所有花費
function getExpenses() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

// 儲存花費
function saveExpenses(expenses) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

// 新增一筆花費
function addExpense(expense) {
  const expenses = getExpenses();
  const item = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2),
    date: expense.date,
    amount: Number(expense.amount),
    category: expense.category,
    note: expense.note || '',
    createdAt: new Date().toISOString()
  };
  expenses.push(item);
  saveExpenses(expenses);
  return item;
}

// 刪除一筆花費
function removeExpense(id) {
  const expenses = getExpenses().filter(e => e.id !== id);
  saveExpenses(expenses);
}

// 輸出 JSON（回傳資料並可下載）
function exportToJson() {
  const expenses = getExpenses();
  const payload = {
    exportedAt: new Date().toISOString(),
    total: expenses.length,
    expenses
  };
  localStorage.setItem(LAST_EXPORT_KEY, new Date().toISOString());
  return payload;
}

// 下載 JSON 檔案
function downloadJson() {
  const payload = exportToJson();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expenses_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  updateLastExportHint();
}

// 更新「上次輸出」提示
function updateLastExportHint() {
  const raw = localStorage.getItem(LAST_EXPORT_KEY);
  const el = document.getElementById('last-export-hint');
  if (!el) return;
  if (raw) {
    const date = new Date(raw);
    el.textContent = `上次輸出：${date.toLocaleString('zh-TW')}`;
  } else {
    el.textContent = '';
  }
}

// 渲染花費列表
function renderList() {
  const list = document.getElementById('expense-list');
  const emptyMsg = document.getElementById('empty-msg');
  const expenses = getExpenses();

  if (expenses.length === 0) {
    list.innerHTML = '';
    emptyMsg.style.display = 'block';
    return;
  }
  emptyMsg.style.display = 'none';

  list.innerHTML = expenses
    .slice()
    .reverse()
    .map(
      (e) => `
      <li data-id="${e.id}">
        <span class="date">${e.date}</span>
        <span class="category">${e.category}</span>
        <span class="amount">$${e.amount.toLocaleString()}</span>
        ${e.note ? `<span class="note">${escapeHtml(e.note)}</span>` : ''}
        <button type="button" class="btn-delete" aria-label="刪除">×</button>
      </li>
    `
    )
    .join('');

  list.querySelectorAll('.btn-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.closest('li').dataset.id;
      removeExpense(id);
      renderList();
    });
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 定時輸出計時器
let exportTimer = null;

function startAutoExport() {
  if (exportTimer) clearInterval(exportTimer);
  const enabled = document.getElementById('auto-export').checked;
  const minutes = Math.max(1, parseInt(document.getElementById('export-interval').value, 10) || 5);
  if (!enabled) return;
  const ms = minutes * 60 * 1000;
  exportTimer = setInterval(() => {
    downloadJson();
  }, ms);
}

function stopAutoExport() {
  if (exportTimer) {
    clearInterval(exportTimer);
    exportTimer = null;
  }
}

// 初始化：預設今天、載入設定、綁定事件
function init() {
  const dateInput = document.getElementById('date');
  dateInput.value = new Date().toISOString().slice(0, 10);

  const form = document.getElementById('expense-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addExpense({
      date: document.getElementById('date').value,
      amount: document.getElementById('amount').value,
      category: document.getElementById('category').value,
      note: document.getElementById('note').value.trim()
    });
    form.reset();
    dateInput.value = new Date().toISOString().slice(0, 10);
    renderList();
  });

  document.getElementById('btn-export-now').addEventListener('click', downloadJson);

  const autoExportCheck = document.getElementById('auto-export');
  const intervalInput = document.getElementById('export-interval');
  const loadAutoExport = () => {
    try {
      const on = localStorage.getItem(AUTO_EXPORT_KEY);
      const interval = localStorage.getItem(EXPORT_INTERVAL_KEY);
      if (on !== null) autoExportCheck.checked = on === 'true';
      if (interval !== null) intervalInput.value = interval;
    } catch (_) {}
  };
  const saveAutoExport = () => {
    try {
      localStorage.setItem(AUTO_EXPORT_KEY, autoExportCheck.checked);
      localStorage.setItem(EXPORT_INTERVAL_KEY, intervalInput.value);
    } catch (_) {}
  };
  loadAutoExport();
  autoExportCheck.addEventListener('change', () => {
    saveAutoExport();
    if (autoExportCheck.checked) startAutoExport();
    else stopAutoExport();
  });
  intervalInput.addEventListener('change', () => {
    saveAutoExport();
    if (autoExportCheck.checked) startAutoExport();
  });

  updateLastExportHint();
  renderList();
  if (autoExportCheck.checked) startAutoExport();
}

init();
