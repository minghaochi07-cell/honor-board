// 初始化
document.addEventListener('DOMContentLoaded', () => {
  initYearSelectors();
  setCurrentMonth();
  loadMonthlyData();
  bindEvents();
});

// 初始化年份选择器
function initYearSelectors() {
  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];
  
  ['monthly-year', 'quarterly-year'].forEach(id => {
    const select = document.getElementById(id);
    years.forEach(year => {
      const option = document.createElement('option');
      option.value = year;
      option.textContent = year + '年';
      if (year === currentYear) option.selected = true;
      select.appendChild(option);
    });
  });
}

// 设置当前月份
function setCurrentMonth() {
  const currentMonth = new Date().getMonth() + 1;
  document.getElementById('monthly-month').value = currentMonth;
}

// 绑定事件
function bindEvents() {
  // Tab切换
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const tab = btn.dataset.tab;
      document.getElementById('monthly-panel').classList.toggle('hidden', tab !== 'monthly');
      document.getElementById('quarterly-panel').classList.toggle('hidden', tab !== 'quarterly');
      
      if (tab === 'quarterly') {
        loadQuarterlyData();
      } else {
        loadMonthlyData();
      }
    });
  });
  
  // 月度筛选
  document.getElementById('monthly-filter-btn').addEventListener('click', loadMonthlyData);
  
  // 季度筛选
  document.getElementById('quarterly-filter-btn').addEventListener('click', loadQuarterlyData);
}

// 加载月度数据
async function loadMonthlyData() {
  const department = document.getElementById('monthly-department').value;
  const year = document.getElementById('monthly-year').value;
  const month = document.getElementById('monthly-month').value;
  
  const params = new URLSearchParams({ year, month });
  if (department) params.append('department', department);
  
  try {
    const response = await fetch(`/api/monthly?${params}`);
    const data = await response.json();
    renderMonthlyAwards(data);
  } catch (error) {
    console.error('加载月度数据失败:', error);
  }
}

// 加载季度数据
async function loadQuarterlyData() {
  const department = document.getElementById('quarterly-department').value;
  const year = document.getElementById('quarterly-year').value;
  const quarter = document.getElementById('quarterly-quarter').value;
  
  const params = new URLSearchParams({ year, quarter });
  if (department) params.append('department', department);
  
  try {
    const response = await fetch(`/api/quarterly?${params}`);
    const data = await response.json();
    renderQuarterlyAwards(data);
  } catch (error) {
    console.error('加载季度数据失败:', error);
  }
}

// 渲染月度奖项
function renderMonthlyAwards(data) {
  const container = document.getElementById('monthly-awards');
  
  // 按奖项类型分组
  const grouped = {};
  data.forEach(item => {
    if (!grouped[item.award_type]) {
      grouped[item.award_type] = [];
    }
    grouped[item.award_type].push(item);
  });
  
  // 奖项显示顺序
  const awardOrder = [
    '月度销售冠军',
    '月度销售亚军',
    '月度销售季军',
    '月度销售第4-10名',
    '月度服务之星奖',
    '月度闪耀新星奖',
    '月度天道酬勤奖',
    '月度杰出导师奖',
    '月度王者之师奖',
    '月度无敌战神奖'
  ];
  
  let html = '';
  
  awardOrder.forEach(awardType => {
    if (grouped[awardType]) {
      grouped[awardType].forEach(item => {
        html += createAwardCard(item, awardType);
      });
    }
  });
  
  if (!html) {
    html = `
      <div class="empty-state">
        <div class="icon">🏆</div>
        <p>暂无获奖记录</p>
      </div>
    `;
  }
  
  container.innerHTML = html;
}

// 渲染季度奖项
function renderQuarterlyAwards(data) {
  const container = document.getElementById('quarterly-awards');
  
  // 按奖项类型分组
  const grouped = {};
  data.forEach(item => {
    if (!grouped[item.award_type]) {
      grouped[item.award_type] = [];
    }
    grouped[item.award_type].push(item);
  });
  
  // 奖项显示顺序
  const awardOrder = [
    '季度销售冠军',
    '季度销售亚军',
    '季度销售季军',
    '季度业绩第4-10名',
    '季度王牌团队奖'
  ];
  
  let html = '';
  
  awardOrder.forEach(awardType => {
    if (grouped[awardType]) {
      grouped[awardType].forEach(item => {
        html += createAwardCard(item, awardType);
      });
    }
  });
  
  if (!html) {
    html = `
      <div class="empty-state">
        <div class="icon">🏆</div>
        <p>暂无获奖记录</p>
      </div>
    `;
  }
  
  container.innerHTML = html;
}

// 创建奖项卡片
function createAwardCard(item, awardType) {
  const badgeClass = getBadgeClass(awardType);
  const isChampion = awardType.includes('冠军');
  
  const photoHtml = item.photo 
    ? `<img src="${item.photo}" alt="${item.name}" class="employee-photo">`
    : `<div class="employee-photo placeholder">👤</div>`;
  
  const salesHtml = item.sales_amount > 0 
    ? `<div class="sales-amount">${item.sales_amount.toLocaleString()}</div>`
    : '';
  
  return `
    <div class="award-card ${isChampion ? 'champion' : ''}">
      <span class="award-badge ${badgeClass}">${awardType}</span>
      ${photoHtml}
      <div class="employee-name">${item.name}</div>
      <div class="employee-dept">${item.department}</div>
      ${salesHtml}
    </div>
  `;
}

// 获取徽章样式类
function getBadgeClass(awardType) {
  if (awardType.includes('冠军')) return '';
  if (awardType.includes('亚军')) return 'silver';
  if (awardType.includes('季军')) return 'bronze';
  if (awardType.includes('团队') || awardType.includes('导师') || awardType.includes('战神')) return 'special';
  return '';
}
