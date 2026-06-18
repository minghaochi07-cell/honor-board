const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DB_FILE = path.join(__dirname, 'db.json');

// 确保上传目录存在
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// 简易 JSON 数据库
function loadDB() {
  if (fs.existsSync(DB_FILE)) {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  }
  return { employees: [], monthly: [], quarterly: [], nextId: 1 };
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function getNextId(db) {
  return db.nextId++;
}

// MIME 类型
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// 解析 multipart/form-data
function parseMultipart(buffer, boundary) {
  const result = {};
  const boundaryStr = '--' + boundary;
  const content = buffer.toString('binary');
  const parts = content.split(boundaryStr);

  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith('--')) break;

    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd === -1) continue;

    const header = part.substring(0, headerEnd);
    const body = part.substring(headerEnd + 4, part.length - 2);

    const nameMatch = header.match(/name="([^"]+)"/);
    const filenameMatch = header.match(/filename="([^"]+)"/);

    if (nameMatch) {
      const name = nameMatch[1];
      if (filenameMatch) {
        const filename = filenameMatch[1];
        const ext = path.extname(filename).toLowerCase();
        const uniqueName = Date.now() + '-' + crypto.randomBytes(4).toString('hex') + ext;
        const filePath = path.join(UPLOADS_DIR, uniqueName);
        fs.writeFileSync(filePath, Buffer.from(body, 'binary'));
        result[name] = { filename: uniqueName, filepath: '/uploads/' + uniqueName };
      } else {
        result[name] = body.trim();
      }
    }
  }
  return result;
}

// 读取请求体
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

// 发送 JSON 响应
function sendJSON(res, data, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

// 静态文件服务
function serveStatic(req, res) {
  let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
  
  // 处理 /admin 路径
  if (req.url === '/admin' || req.url === '/admin/') {
    filePath = path.join(__dirname, 'public', 'admin.html');
  }

  const ext = path.extname(filePath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

// API 路由处理
async function handleAPI(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;
  const method = req.method;

  // CORS 预检
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  const db = loadDB();

  // === 员工 API ===
  if (pathname === '/api/employees' && method === 'GET') {
    sendJSON(res, db.employees);
    return;
  }

  if (pathname === '/api/employees' && method === 'POST') {
    const buffer = await readBody(req);
    const contentType = req.headers['content-type'] || '';
    
    let name, department, photoPath = null;

    if (contentType.includes('multipart/form-data')) {
      const boundary = contentType.split('boundary=')[1];
      const parsed = parseMultipart(buffer, boundary);
      name = parsed.name;
      department = parsed.department;
      if (parsed.photo) {
        photoPath = parsed.photo.filepath;
      }
    } else {
      const body = JSON.parse(buffer.toString());
      name = body.name;
      department = body.department;
    }

    if (!name || !department) {
      sendJSON(res, { error: '姓名和分部不能为空' }, 400);
      return;
    }

    const employee = {
      id: getNextId(db),
      name,
      photo: photoPath,
      department,
      created_at: new Date().toISOString()
    };
    db.employees.push(employee);
    saveDB(db);
    sendJSON(res, employee, 201);
    return;
  }

  if (pathname.match(/^\/api\/employees\/\d+$/) && method === 'DELETE') {
    const id = parseInt(pathname.split('/').pop());
    db.employees = db.employees.filter(e => e.id !== id);
    db.monthly = db.monthly.filter(m => m.employee_id !== id);
    db.quarterly = db.quarterly.filter(q => q.employee_id !== id);
    saveDB(db);
    sendJSON(res, { success: true });
    return;
  }

  // === 月度记录 API ===
  if (pathname === '/api/monthly' && method === 'GET') {
    let records = db.monthly.map(m => {
      const emp = db.employees.find(e => e.id === m.employee_id);
      return emp ? { ...m, name: emp.name, photo: emp.photo, department: emp.department } : null;
    }).filter(Boolean);

    if (query.department) records = records.filter(r => r.department === query.department);
    if (query.year) records = records.filter(r => r.year === parseInt(query.year));
    if (query.month) records = records.filter(r => r.month === parseInt(query.month));

    records.sort((a, b) => (b.sales_amount || 0) - (a.sales_amount || 0));
    sendJSON(res, records);
    return;
  }

  if (pathname === '/api/monthly' && method === 'POST') {
    const buffer = await readBody(req);
    const body = JSON.parse(buffer.toString());

    const record = {
      id: getNextId(db),
      employee_id: parseInt(body.employee_id),
      year: parseInt(body.year),
      month: parseInt(body.month),
      award_type: body.award_type,
      sales_amount: parseFloat(body.sales_amount) || 0,
      created_at: new Date().toISOString()
    };
    db.monthly.push(record);
    saveDB(db);
    sendJSON(res, record, 201);
    return;
  }

  if (pathname.match(/^\/api\/monthly\/\d+$/) && method === 'DELETE') {
    const id = parseInt(pathname.split('/').pop());
    db.monthly = db.monthly.filter(m => m.id !== id);
    saveDB(db);
    sendJSON(res, { success: true });
    return;
  }

  // === 季度记录 API ===
  if (pathname === '/api/quarterly' && method === 'GET') {
    let records = db.quarterly.map(q => {
      const emp = db.employees.find(e => e.id === q.employee_id);
      return emp ? { ...q, name: emp.name, photo: emp.photo, department: emp.department } : null;
    }).filter(Boolean);

    if (query.department) records = records.filter(r => r.department === query.department);
    if (query.year) records = records.filter(r => r.year === parseInt(query.year));
    if (query.quarter) records = records.filter(r => r.quarter === query.quarter);

    records.sort((a, b) => (b.sales_amount || 0) - (a.sales_amount || 0));
    sendJSON(res, records);
    return;
  }

  if (pathname === '/api/quarterly' && method === 'POST') {
    const buffer = await readBody(req);
    const body = JSON.parse(buffer.toString());

    const record = {
      id: getNextId(db),
      employee_id: parseInt(body.employee_id),
      year: parseInt(body.year),
      quarter: body.quarter,
      award_type: body.award_type,
      sales_amount: parseFloat(body.sales_amount) || 0,
      created_at: new Date().toISOString()
    };
    db.quarterly.push(record);
    saveDB(db);
    sendJSON(res, record, 201);
    return;
  }

  if (pathname.match(/^\/api\/quarterly\/\d+$/) && method === 'DELETE') {
    const id = parseInt(pathname.split('/').pop());
    db.quarterly = db.quarterly.filter(q => q.id !== id);
    saveDB(db);
    sendJSON(res, { success: true });
    return;
  }

  // 404
  sendJSON(res, { error: 'Not Found' }, 404);
}

// 创建服务器
const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = url.parse(req.url, true);
    
    // 上传文件静态服务
    if (parsedUrl.pathname.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, parsedUrl.pathname);
      const ext = path.extname(filePath);
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
      });
      return;
    }

    // API 路由
    if (parsedUrl.pathname.startsWith('/api/')) {
      await handleAPI(req, res);
      return;
    }

    // 静态文件
    serveStatic(req, res);
  } catch (error) {
    console.error('服务器错误:', error);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal Server Error' }));
  }
});

server.listen(PORT, () => {
  console.log('');
  console.log('========================================');
  console.log('  🏆 欣芝妍荣誉激励看板系统已启动');
  console.log('========================================');
  console.log('');
  console.log(`  📺 前台看板: http://localhost:${PORT}`);
  console.log(`  ⚙️  后台管理: http://localhost:${PORT}/admin`);
  console.log('');
  console.log('  按 Ctrl+C 停止服务器');
  console.log('========================================');
  console.log('');
});
