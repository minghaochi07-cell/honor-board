// 初始化
document.addEventListener('DOMContentLoaded', () => {
  initAdmin();
});

function initAdmin() {
  // Tab切换
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      const tabName = tab.dataset.tab;
      document.querySelectorAll('.admin-panel').forEach(panel => {
        panel.classList.add('hidden');
      });
      document.getElementById(`${tabName}-panel`).classList.remove('hidden');
      
      // 加载对应数据
      if (tabName === 'employees') loadEmployees();
      if (tabName === 'monthly') {
        loadMonthlyRecords();
        loadEmployeeSelect('monthly-employee-select');
      }
      if (tabName === 'quarterly') {
        loadQuarterlyRecords();
        loadEmployeeSelect('quarterly-employee-select');
      }
    });
  });
  
  // 员工管理
  document.getElementById('show-add-employee').addEventListener('click', () => {
    document.getElementById('add-employee-form').classList.remove('hidden');
  });
  
  document.getElementById('cancel-add-employee').addEventListener('click', () => {
    document.getElementById('add-employee-form').classList.add('hidden');
    document.getElementById('employee-form').reset();
    document.getElementById('photo-preview').classList.add('hidden');
  });
  
  // 照片预览
  document.querySelector('input[name="photo"]').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        const preview = document.getElementById('photo-preview');
        preview.src = e.target.result;
        preview.classList.remove('hidden');
      };
      reader.readAsDataURL(file);
    }
  });
  
  // 员工表单提交
  document.getElementById('employee-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
      const response = await fetch('/api/employees', {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        alert('员工添加成功！');
        e.target.reset();
        document.getElementById('add-employee-form').classList.add('hidden');
        document.getElementById('photo-preview').classList.add('hidden');
        loadEmployees();
      } else {
        alert('添加失败，请重试');
      }
    } catch (error) {
      console.error('添加员工失败:', error);
      alert('添加失败');
    }
  });
  
  // 月度记录管理
  document.getElementById('show-add-monthly').addEventListener('click', () => {
    document.getElementById('add-monthly-form').classList.remove('hidden');
    document.getElementById('monthly-year-input').value = new Date().getFullYear();
  });
  
  document.getElementById('cancel-add-monthly').addEventListener('click', () => {
    document.getElementById('add-monthly-form').classList.add('hidden');
    document.getElementById('monthly-form').reset();
  });
  
  document.getElementById('monthly-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
      const response = await fetch('/api/monthly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (response.ok) {
        alert('月度记录添加成功！');
        e.target.reset();
        document.getElementById('add-monthly-form').classList.add('hidden');
        loadMonthlyRecords();
      } else {
        alert('添加失败，请重试');
      }
    } catch (error) {
      console.error('添加月度记录失败:', error);
      alert('添加失败');
    }
  });
  
  document.getElementById('monthly-filter-btn').addEventListener('click', loadMonthlyRecords);
  
  // 季度记录管理
  document.getElementById('show-add-quarterly').addEventListener('click', () => {
    document.getElementById('add-quarterly-form').classList.remove('hidden');
    document.getElementById('quarterly-year-input').value = new Date().getFullYear();
  });
  
  document.getElementById('cancel-add-quarterly').addEventListener('click', () => {
    document.getElementById('add-quarterly-form').classList.add('hidden');
    document.getElementById('quarterly-form').reset();
  });
  
  document.getElementById('quarterly-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
      const response = await fetch('/api/quarterly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (response.ok) {
        alert('季度记录添加成功！');
        e.target.reset();
        document.getElementById('add-quarterly-form').classList.add('hidden');
        loadQuarterlyRecords();
      } else {
        alert('添加失败，请重试');
      }
    } catch (error) {
      console.error('添加季度记录失败:', error);
      alert('添加失败');
    }
  });
  
  document.getElementById('quarterly-filter-btn').addEventListener('click', loadQuarterlyRecords);
  
  // 初始加载
  loadEmployees();
}

// 加载员工列表
async function loadEmployees() {
  try {
    const response = await fetch('/api/employees');
    const employees = await response.json();
    
    const tbody = document.getElementById('employees-table');
    
    if (employees.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-row">暂无员工数据</td></tr>';
      return;
    }
    
    tbody.innerHTML = employees.map(emp => `
      <tr>
        <td>
          ${emp.photo 
            ? `<img src="${emp.photo}" class="photo-cell" alt="${emp.name}">`
            : `<div class="photo-placeholder">👤</div>`
          }
        </td>
        <td>${emp.name}</td>
        <td>${emp.department}</td>
        <td>${new Date(emp.created_at).toLocaleDateString('zh-CN')}</td>
        <td>
          <button class="delete-btn" onclick="deleteEmployee(${emp.id})">删除</button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('加载员工列表失败:', error);
  }
}

// 删除员工
async function deleteEmployee(id) {
  if (!confirm('确定要删除这个员工吗？相关的所有获奖记录也会被删除。')) {
    return;
  }
  
  try {
    const response = await fetch(`/api/employees/${id}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      alert('删除成功！');
      loadEmployees();
    } else {
      alert('删除失败');
    }
  } catch (error) {
    console.error('删除员工失败:', error);
    alert('删除失败');
  }
}

// 加载员工选择器
async function loadEmployeeSelect(selectId) {
  try {
    const response = await fetch('/api/employees');
    const employees = await response.json();
    
    const select = document.getElementById(selectId);
    select.innerHTML = '<option value="">请选择员工</option>';
    
    employees.forEach(emp => {
      const option = document.createElement('option');
      option.value = emp.id;
      option.textContent = `${emp.name} (${emp.department})`;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('加载员工列表失败:', error);
  }
}

// 加载月度记录
async function loadMonthlyRecords() {
  const department = document.getElementById('monthly-filter-dept').value;
  const year = document.getElementById('monthly-filter-year').value;
  const month = document.getElementById('monthly-filter-month').value;
  
  const params = new URLSearchParams();
  if (department) params.append('department', department);
  if (year) params.append('year', year);
  if (month) params.append('month', month);
  
  try {
    const response = await fetch(`/api/monthly?${params}`);
    const records = await response.json();
    
    const tbody = document.getElementById('monthly-table');
    
    if (records.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-row">暂无月度记录</td></tr>';
      return;
    }
    
    tbody.innerHTML = records.map(record => `
      <tr>
        <td>
          ${record.photo 
            ? `<img src="${record.photo}" class="photo-cell" alt="${record.name}">`
            : `<div class="photo-placeholder">👤</div>`
          }
        </td>
        <td>${record.name}</td>
        <td>${record.department}</td>
        <td>${record.year}年${record.month}月</td>
        <td>${record.award_type}</td>
        <td>${record.sales_amount > 0 ? '¥' + record.sales_amount.toLocaleString() : '-'}</td>
        <td>
          <button class="delete-btn" onclick="deleteMonthlyRecord(${record.id})">删除</button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('加载月度记录失败:', error);
  }
}

// 删除月度记录
async function deleteMonthlyRecord(id) {
  if (!confirm('确定要删除这条记录吗？')) {
    return;
  }
  
  try {
    const response = await fetch(`/api/monthly/${id}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      alert('删除成功！');
      loadMonthlyRecords();
    } else {
      alert('删除失败');
    }
  } catch (error) {
    console.error('删除月度记录失败:', error);
    alert('删除失败');
  }
}

// 加载季度记录
async function loadQuarterlyRecords() {
  const department = document.getElementById('quarterly-filter-dept').value;
  const year = document.getElementById('quarterly-filter-year').value;
  const quarter = document.getElementById('quarterly-filter-quarter').value;
  
  const params = new URLSearchParams();
  if (department) params.append('department', department);
  if (year) params.append('year', year);
  if (quarter) params.append('quarter', quarter);
  
  try {
    const response = await fetch(`/api/quarterly?${params}`);
    const records = await response.json();
    
    const tbody = document.getElementById('quarterly-table');
    
    if (records.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-row">暂无季度记录</td></tr>';
      return;
    }
    
    tbody.innerHTML = records.map(record => `
      <tr>
        <td>
          ${record.photo 
            ? `<img src="${record.photo}" class="photo-cell" alt="${record.name}">`
            : `<div class="photo-placeholder">👤</div>`
          }
        </td>
        <td>${record.name}</td>
        <td>${record.department}</td>
        <td>${record.year}年${record.quarter}</td>
        <td>${record.award_type}</td>
        <td>${record.sales_amount > 0 ? '¥' + record.sales_amount.toLocaleString() : '-'}</td>
        <td>
          <button class="delete-btn" onclick="deleteQuarterlyRecord(${record.id})">删除</button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    console.error('加载季度记录失败:', error);
  }
}

// 删除季度记录
async function deleteQuarterlyRecord(id) {
  if (!confirm('确定要删除这条记录吗？')) {
    return;
  }
  
  try {
    const response = await fetch(`/api/quarterly/${id}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      alert('删除成功！');
      loadQuarterlyRecords();
    } else {
      alert('删除失败');
    }
  } catch (error) {
    console.error('删除季度记录失败:', error);
    alert('删除失败');
  }
}
