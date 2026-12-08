/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：全站公共脚本（接口请求、登录态、收藏、提示、回到顶部）
 */

// 全局接口前缀，所有页面统一走同源 /api
const ZTT_API = '/api';

// 函数功能：读取本地保存的 token
function ztt_getToken() {
  return localStorage.getItem('ztt_token') || '';
}

// 函数功能：读取本地保存的当前用户信息对象
function ztt_getUser() {
  try {
    return JSON.parse(localStorage.getItem('ztt_user') || 'null');
  } catch (err) {
    return null;
  }
}

// 函数功能：保存登录 token 与用户信息
function ztt_setLogin(token, user) {
  localStorage.setItem('ztt_token', token);
  localStorage.setItem('ztt_user', JSON.stringify(user));
}

// 函数功能：清除登录状态，可选择是否跳转登录页
function ztt_logout(ztt_redirect) {
  localStorage.removeItem('ztt_token');
  localStorage.removeItem('ztt_user');
  if (ztt_redirect !== false) {
    location.href = 'login.html';
  }
}

// 函数功能：判断当前是否已登录
function ztt_isLogin() {
  return !!ztt_getToken();
}

// 函数功能：统一接口请求，自动携带 token、打印日志、处理 401
async function ztt_request(url, options = {}) {
  const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
  const token = ztt_getToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  try {
    const response = await fetch(ZTT_API + url, Object.assign({}, options, { headers }));
    const json = await response.json();
    console.log('[接口响应]', url, json);
    if (json.code === 401) {
      ztt_logout(false);
      if (location.pathname.indexOf('/admin/') >= 0) {
        const redirect = location.pathname.replace(/^.*\/admin\//, 'admin/');
        setTimeout(() => {
          location.href = '../login.html?redirect=' + encodeURIComponent(redirect);
        }, 600);
      }
    }
    return json;
  } catch (err) {
    console.error('[接口异常]', url, err);
    return { code: -1, msg: '网络异常，请检查后端服务是否启动', data: null };
  }
}

// 函数功能：显示轻提示，type 为 error 时使用红色背景
function ztt_toast(message, type) {
  let box = document.querySelector('.ztt_toast');
  if (!box) {
    box = document.createElement('div');
    box.className = 'ztt_toast';
    document.body.appendChild(box);
  }
  box.textContent = message;
  box.className = 'ztt_toast' + (type === 'error' ? ' ztt_toast--error' : '');
  requestAnimationFrame(() => box.classList.add('show'));
  clearTimeout(box.ztt_timer);
  box.ztt_timer = setTimeout(() => box.classList.remove('show'), 2200);
}

// 函数功能：格式化数字，超过一万显示为 x.xw，超过一千显示为 x.xk
function ztt_fmtNum(num) {
  const n = Number(num) || 0;
  if (n >= 10000) return (n / 10000).toFixed(1).replace('.0', '') + 'w';
  if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'k';
  return String(n);
}

// 函数功能：转义 HTML 特殊字符，防止用户内容破坏页面结构
function ztt_escapeHtml(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 函数功能：读取 URL 查询参数
function ztt_getQuery(name) {
  return new URLSearchParams(location.search).get(name) || '';
}

// 函数功能：图片加载失败时替换为本地占位图
function ztt_imgError(img) {
  img.onerror = null;
  img.src = '/images/ui/ztt_placeholder.svg';
}

// 函数功能：读取收藏列表（本地存储）
function ztt_favList() {
  try {
    const list = JSON.parse(localStorage.getItem('ztt_fav') || '[]');
    return Array.isArray(list) ? list : [];
  } catch (err) {
    return [];
  }
}

// 函数功能：判断某个作品是否已收藏
function ztt_favHas(id) {
  return ztt_favList().some(item => Number(item.id) === Number(id));
}

// 函数功能：切换作品收藏状态并写入本地存储，返回切换后的状态
function ztt_favToggle(work) {
  const list = ztt_favList();
  const index = list.findIndex(item => Number(item.id) === Number(work.id));
  if (index >= 0) {
    list.splice(index, 1);
    localStorage.setItem('ztt_fav', JSON.stringify(list));
    return false;
  }
  list.unshift({
    id: work.id,
    title: work.title,
    cover_img: work.cover_img,
    category_name: work.category_name || ''
  });
  localStorage.setItem('ztt_fav', JSON.stringify(list.slice(0, 60)));
  return true;
}

// 函数功能：读取搜索历史
function ztt_historyGet() {
  try {
    const list = JSON.parse(localStorage.getItem('ztt_search_history') || '[]');
    return Array.isArray(list) ? list : [];
  } catch (err) {
    return [];
  }
}

// 函数功能：追加一条搜索历史（去重、最多 10 条）
function ztt_historyAdd(keyword) {
  const kw = String(keyword || '').trim();
  if (!kw) return;
  const list = ztt_historyGet().filter(item => item !== kw);
  list.unshift(kw);
  localStorage.setItem('ztt_search_history', JSON.stringify(list.slice(0, 10)));
}

// 函数功能：清空搜索历史
function ztt_historyClear() {
  localStorage.removeItem('ztt_search_history');
}

// 函数功能：创建并绑定“回到顶部”按钮，滚动超过 400px 时显示
function ztt_initBackTop() {
  if (document.querySelector('.ztt_top-btn') || document.querySelector('.ztt_app--admin')) return;
  const btn = document.createElement('button');
  btn.className = 'ztt_top-btn';
  btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  btn.title = '回到顶部';
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });
}

// 函数功能：初始化底部导航选中状态（根据 body 的 data-page）
function ztt_initNav() {
  const page = document.body.dataset.page;
  document.querySelectorAll('.ztt_nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.nav === page);
  });
}

// 函数功能：页面初始化，统一处理导航高亮与回到顶部
function ztt_initPage() {
  ztt_initNav();
  ztt_initBackTop();
}

window.ztt_imgError = ztt_imgError;
document.addEventListener('DOMContentLoaded', ztt_initPage);
