/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 文件：接口测试可视化页面脚本（逐个请求接口并展示状态码、耗时与返回 JSON）
 */

// 待测试的接口清单：method 请求方法，path 接口路径，body 请求体，needToken 是否需要管理员 token
const ZTT_API_ENDPOINTS = [
  { id: 'health', method: 'GET', path: '/api/health', desc: '健康检查：验证服务运行状态与 MySQL 是否连通' },
  { id: 'works', method: 'GET', path: '/api/works?page=1&size=5', desc: '作品列表：分页返回 total、page、list 等字段' },
  { id: 'detail', method: 'GET', path: '/api/works/detail?id=1', desc: '作品详情：按 id 查询，返回 detail 与相关推荐 related' },
  { id: 'categories', method: 'GET', path: '/api/categories', desc: '分类列表：返回前台上架的作品分类' },
  {
    id: 'ai', method: 'POST', path: '/api/ai/suggest',
    desc: 'AI 修图建议：调用大模型生成建议（未配置 Key 时本地降级，不报错）',
    body: { title: '奶油肌人像精修', category: '人像美容', style: '自然' }
  },
  {
    id: 'login', method: 'POST', path: '/api/user/login',
    desc: '用户登录：使用管理员账号换取 token（演示账号 ztt_admin）',
    body: { username: 'ztt_admin', password: 'ztt123456' }
  },
  {
    id: 'stat', method: 'GET', path: '/api/admin/stat/overview',
    desc: '后台统计：需要管理员 token，自动复用登录接口返回的 token',
    needToken: true
  }
];

// 页面运行状态：token 只保存在内存中，不写入 localStorage，避免影响真实登录状态
const ztt_apiState = {
  token: '',
  results: {},
  running: false
};

// 函数功能：转义 HTML 特殊字符，防止接口返回内容破坏页面结构
function ztt_apiEscapeHtml(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 函数功能：对 JSON 文本做语法着色，键为蓝色、字符串为黄色、数字为绿色、布尔为粉色
function ztt_apiHighlight(text) {
  const re = /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g;
  let out = '';
  let last = 0;
  let match;
  while ((match = re.exec(text)) !== null) {
    out += ztt_apiEscapeHtml(text.slice(last, match.index));
    let cls = 'n';
    if (/^"/.test(match[0])) {
      cls = /:$/.test(match[0]) ? 'k' : 's';
    } else if (/true|false|null/.test(match[0])) {
      cls = 'b';
    }
    out += '<span class="' + cls + '">' + ztt_apiEscapeHtml(match[0]) + '</span>';
    last = match.index + match[0].length;
  }
  out += ztt_apiEscapeHtml(text.slice(last));
  return out;
}

// 函数功能：渲染全部接口卡片，包含方法、路径、说明、运行按钮与结果占位
function ztt_apiRenderCards() {
  const box = document.getElementById('ztt_apiList');
  box.innerHTML = ZTT_API_ENDPOINTS.map(item => `
    <article class="ztt_api-card" data-api="${item.id}">
      <div class="ztt_api-card-head">
        <span class="ztt_api-method ztt_api-method--${item.method.toLowerCase()}">${item.method}</span>
        <code class="ztt_api-path">${ztt_apiEscapeHtml(item.path)}</code>
        <div class="ztt_api-card-actions">
          <button class="ztt_api-run" type="button" data-run="${item.id}">
            <i class="fa-solid fa-play"></i> 运行
          </button>
        </div>
      </div>
      <p class="ztt_api-desc">${ztt_apiEscapeHtml(item.desc)}</p>
      <div class="ztt_api-status" id="ztt_status_${item.id}"></div>
      <div class="ztt_api-json" id="ztt_json_${item.id}"><pre></pre></div>
    </article>
  `).join('');

  box.querySelectorAll('[data-run]').forEach(btn => {
    btn.addEventListener('click', () => ztt_apiRunOne(btn.dataset.run));
  });
}

// 函数功能：在卡片中展示请求结果，包括 HTTP 状态、业务 code、耗时与格式化 JSON
function ztt_apiShowResult(id, result) {
  const statusBox = document.getElementById('ztt_status_' + id);
  const jsonBox = document.getElementById('ztt_json_' + id);
  if (!statusBox || !jsonBox) return;

  const okClass = result.ok ? 'ztt_api-pill--ok' : 'ztt_api-pill--bad';
  const okText = result.ok ? '通过' : '失败';
  const codeText = result.json && typeof result.json.code !== 'undefined' ? result.json.code : '-';

  statusBox.innerHTML = `
    <span class="ztt_api-pill ${okClass}">${okText}</span>
    <span class="ztt_api-pill ztt_api-pill--info">HTTP ${result.httpStatus || '-'}</span>
    <span class="ztt_api-pill ztt_api-pill--info">code ${codeText}</span>
    <span class="ztt_api-pill ztt_api-pill--info">耗时 ${result.ms} ms</span>
    ${result.error ? '<span class="ztt_api-pill ztt_api-pill--bad">' + ztt_apiEscapeHtml(result.error) + '</span>' : ''}
  `;
  statusBox.classList.add('show');

  const text = result.json ? JSON.stringify(result.json, null, 2) : String(result.raw || '');
  jsonBox.querySelector('pre').innerHTML = ztt_apiHighlight(text);
  jsonBox.classList.add('show');
}

// 函数功能：重新统计通过数量与平均耗时，并更新工具栏汇总
function ztt_apiUpdateSummary() {
  const keys = Object.keys(ztt_apiState.results);
  const pass = keys.filter(k => ztt_apiState.results[k].ok).length;
  const totalMs = keys.reduce((sum, k) => sum + ztt_apiState.results[k].ms, 0);
  document.getElementById('ztt_passCount').textContent = pass;
  document.getElementById('ztt_totalCount').textContent = keys.length;
  document.getElementById('ztt_avgTime').textContent = keys.length ? Math.round(totalMs / keys.length) + ' ms' : '-';
}

// 函数功能：请求单个接口并记录耗时与返回内容
async function ztt_apiRequest(endpoint) {
  const options = { method: endpoint.method, headers: {} };
  if (endpoint.body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(endpoint.body);
  }
  if (endpoint.needToken && ztt_apiState.token) {
    options.headers.Authorization = 'Bearer ' + ztt_apiState.token;
  }

  const start = performance.now();
  const response = await fetch(endpoint.path, options);
  const ms = Math.round(performance.now() - start);
  const raw = await response.text();
  let json = null;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    json = null;
  }
  const ok = response.ok && json && json.code === 0;
  return { httpStatus: response.status, ms, json, raw, ok, error: ok ? '' : (json && json.msg) || '' };
}

// 函数功能：运行指定接口，登录成功后自动保存 token 供统计接口使用
async function ztt_apiRunOne(id) {
  const endpoint = ZTT_API_ENDPOINTS.find(item => item.id === id);
  if (!endpoint) return;

  const btn = document.querySelector('[data-run="' + id + '"]');
  if (btn) btn.disabled = true;

  let result;
  try {
    result = await ztt_apiRequest(endpoint);
  } catch (err) {
    result = { httpStatus: 0, ms: 0, json: null, raw: '', ok: false, error: '请求失败：' + err.message };
    console.error('[接口测试异常]', endpoint.path, err);
  }

  if (id === 'login' && result.json && result.json.data && result.json.data.token) {
    ztt_apiState.token = result.json.data.token;
  }

  console.log('[接口测试]', endpoint.method, endpoint.path, result);
  ztt_apiState.results[id] = result;
  ztt_apiShowResult(id, result);
  ztt_apiUpdateSummary();

  if (btn) btn.disabled = false;
  return result;
}

// 函数功能：按清单顺序运行全部接口，登录接口先于统计接口执行
async function ztt_apiRunAll() {
  if (ztt_apiState.running) return;
  ztt_apiState.running = true;
  const allBtn = document.getElementById('ztt_runAll');
  allBtn.disabled = true;

  for (const endpoint of ZTT_API_ENDPOINTS) {
    await ztt_apiRunOne(endpoint.id);
  }

  ztt_apiState.running = false;
  allBtn.disabled = false;
  console.log('[接口测试] 全部执行完成', ztt_apiState.results);
}

// 函数功能：清空所有接口的测试结果与汇总数据
function ztt_apiClearAll() {
  ztt_apiState.results = {};
  ztt_apiState.token = '';
  ZTT_API_ENDPOINTS.forEach(item => {
    const statusBox = document.getElementById('ztt_status_' + item.id);
    const jsonBox = document.getElementById('ztt_json_' + item.id);
    if (statusBox) {
      statusBox.classList.remove('show');
      statusBox.innerHTML = '';
    }
    if (jsonBox) {
      jsonBox.classList.remove('show');
      jsonBox.querySelector('pre').innerHTML = '';
    }
  });
  ztt_apiUpdateSummary();
}

// 函数功能：页面初始化，渲染接口卡片并绑定工具栏按钮
function ztt_apiInit() {
  ztt_apiRenderCards();
  document.getElementById('ztt_runAll').addEventListener('click', ztt_apiRunAll);
  document.getElementById('ztt_clearAll').addEventListener('click', ztt_apiClearAll);
  ztt_apiUpdateSummary();
}

document.addEventListener('DOMContentLoaded', ztt_apiInit);
