// DOM 元素選取
const bwaLeft = document.getElementById('bwaLeft');
const bwaRight = document.getElementById('bwaRight');
const resultText = document.getElementById('resultText');
const resultDesc = document.getElementById('resultDesc');
const castBtn = document.getElementById('castBtn');

// 統計資料 DOM
const statShengLabel = document.getElementById('statSheng');
const statXiaoLabel = document.getElementById('statXiao');
const statYinLabel = document.getElementById('statYin');

// 歷史紀錄 DOM
const historyList = document.getElementById('historyList');

// 統計數據
let stats = {
  sheng: 0, // 聖茭
  xiao: 0,  // 笑茭
  yin: 0    // 陰茭
};

// 狀態對應常數
const FACE_FLAT = 'flat';   // 平面 (陽)
const FACE_ROUND = 'round'; // 凸面 (陰)

/**
 * 隨機產生茭杯狀態 (平或凸)
 * @returns {string} FACE_FLAT 或 FACE_ROUND
 */
const getRandomFace = () => {
  return Math.random() > 0.5 ? FACE_FLAT : FACE_ROUND;
};

/**
 * 重置動畫狀態，準備重新投擲
 */
const resetAnimation = () => {
  bwaLeft.classList.remove('is-flat', 'is-round');
  bwaRight.classList.remove('is-flat', 'is-round');

  // 移除可能殘留的結果動畫 class
  resultText.classList.remove('animate-pop');
  resultText.style.opacity = 0;
};

/**
 * 新增歷史紀錄至清單
 * @param {string} resultText 茭別 (例如: 聖茭)
 * @param {string} type 類型 ('sheng', 'xiao', 'yin')
 * @param {string} color 對應顏色
 */
const addHistoryItem = (resultText, type, color) => {
  const li = document.createElement('li');
  // 加入基礎 class 與對應的類型 class 以顯示左側指示線
  li.className = `history-item ${type}`;

  // 建立時間標籤
  const timeSpan = document.createElement('span');
  timeSpan.className = 'history-time';
  const now = new Date();
  const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
  timeSpan.textContent = timeString;

  // 建立結果標籤
  const resultSpan = document.createElement('span');
  resultSpan.className = 'history-result';
  resultSpan.textContent = resultText;
  resultSpan.style.color = color;

  li.appendChild(timeSpan);
  li.appendChild(resultSpan);

  // 插入到清單最頂部
  historyList.insertBefore(li, historyList.firstChild);
};

/**
 * 更新呈現結果文字與統計
 * @param {string} leftFace 左杯狀態
 * @param {string} rightFace 右杯狀態
 */
const updateResultText = (leftFace, rightFace) => {
  let result = '';
  let desc = '';
  let color = '';
  let type = '';

  // 判定結果：
  // 聖茭：一平 一凸 (一陰一陽)
  // 笑茭：兩平 (兩陽)
  // 陰茭：兩凸 (兩陰)
  if (leftFace !== rightFace) {
    result = '聖茭';
    desc = '允杯！神明同意或給予肯定答覆。';
    color = '#22c55e'; // 綠色系代表通行/吉利
    type = 'sheng';
    stats.sheng++;
    statShengLabel.textContent = stats.sheng;
  } else if (leftFace === FACE_FLAT && rightFace === FACE_FLAT) {
    result = '笑茭';
    desc = '神明未決定、狀況不明，或覺得問題不清楚。';
    color = '#fbbf24'; // 黃色系
    type = 'xiao';
    stats.xiao++;
    statXiaoLabel.textContent = stats.xiao;
  } else if (leftFace === FACE_ROUND && rightFace === FACE_ROUND) {
    result = '陰茭';
    desc = '怒杯！神明不同意，或指示不可行。';
    color = '#ef4444'; // 紅色系代表拒絕/否定
    type = 'yin';
    stats.yin++;
    statYinLabel.textContent = stats.yin;
  }

  // 套用文字與顏色
  resultText.textContent = result;
  resultText.style.color = color;
  resultDesc.textContent = desc;

  // 新增至歷史紀錄
  addHistoryItem(result, type, color);

  // 觸發文字彈跳動畫
  // 確保瀏覽器已重新渲染
  requestAnimationFrame(() => {
    resultText.classList.add('animate-pop');
  });
};

/**
 * 執行擲茭動作 (包含動畫流程)
 */
const castBwa = async () => {
  // 防呆：如果已經在投擲中，不允許重複點擊
  if (castBtn.disabled) return;

  // 1. 禁用按鈕、重置文字與動畫
  castBtn.disabled = true;
  resultText.textContent = '擲茭中...';
  resultText.style.color = 'var(--text-muted)';
  resultDesc.textContent = '神明正在感應您的誠意...';
  resetAnimation();

  // 2. 加入投擲中的瘋狂旋轉 CSS 動畫
  bwaLeft.classList.add('is-casting');
  bwaRight.classList.add('is-casting');

  // 模擬思考/落地時間 (1.2秒)
  // 使用 Promise 搭配 setTimeout 取代傳統 callback
  await new Promise(resolve => setTimeout(resolve, 1200));

  // 3. 取得隨機結果
  const leftFace = getRandomFace();
  const rightFace = getRandomFace();

  // 4. 移除瘋狂旋轉，依照結果加上最終的靜態 class 發動 CSS 轉場
  bwaLeft.classList.remove('is-casting');
  bwaRight.classList.remove('is-casting');

  bwaLeft.classList.add(`is-${leftFace}`);
  bwaRight.classList.add(`is-${rightFace}`);

  // 等待茭杯定位的 CSS Transiton 結束 (設定為 0.8s)
  await new Promise(resolve => setTimeout(resolve, 800));

  // 5. 更新結果文字與介面
  updateResultText(leftFace, rightFace);

  // 6. 恢復按鈕互動
  castBtn.disabled = false;
};

// 綁定點擊事件
castBtn.addEventListener('click', castBwa);

// 初始化：讓文字完全透明，等待第一次擲茭
resultText.style.opacity = 0;
// 初始預設兩個茭杯都呈現平放 (例如一平一凸準備中，可以不加任何 class 保留預設，或自訂初始視覺)
// 我們維持原樣，讓使用者點擊後才發生變化
