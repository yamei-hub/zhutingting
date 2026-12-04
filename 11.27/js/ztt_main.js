/* ==========================================================
   作者：朱婷婷
   课程：商务网站前端设计
   文件：ztt_main.js —— 美图秀秀 · 作品广场逻辑
   说明：原生 JavaScript，通过 Supabase REST 接口取数并渲染页面
   规则：所有 JS 变量、函数名、id 统一以 ztt_ 开头
   ========================================================== */

/* ---------- 朱婷婷：接口配置 ---------- */
const ztt_API_URL = 'https://ifogjwabeyxkhgulolmn.supabase.co';
const ztt_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlmb2dqd2FiZXl4a2hndWxvbG1uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3NTMwOTksImV4cCI6MjExMTMyOTA5OX0.ODCtaxSqBaFiL8ACKeIBnHQoVF0bbojosQverNs1OqA';

const ztt_HEADERS = {
  apikey: ztt_ANON_KEY,
  Authorization: 'Bearer ' + ztt_ANON_KEY
};

/* ---------- 朱婷婷：本地演示数据（云端接口不可用时兜底展示） ---------- */
const ztt_DEMO_TEMPLATES = [
  { id: 1, title: '奶油人像', category: '人像美容', is_vip: true, downloads: 12800 },
  { id: 2, title: '胶片港风', category: '胶片滤镜', is_vip: false, downloads: 9600 },
  { id: 3, title: '九宫格拼图', category: '拼图', is_vip: false, downloads: 7400 },
  { id: 4, title: '一键证件照', category: '证件照', is_vip: true, downloads: 15200 },
  { id: 5, title: '清透水光', category: '人像美容', is_vip: false, downloads: 6800 }
];

const ztt_DEMO_WORKS = [
  { title: '春日奶油人像', likes: 1286, status: '已发布', published_at: '2026-11-20', users: { nickname: '小鹿', city: '杭州', member_level: 'VIP' }, templates: { title: '奶油人像', category: '人像美容', is_vip: true, cover_gradient: 'linear-gradient(135deg,#ffd6e6,#d9c7ff)' } },
  { title: '港风夜景胶片', likes: 968, status: '已发布', published_at: '2026-11-21', users: { nickname: '阿May', city: '广州', member_level: '超级VIP' }, templates: { title: '胶片港风', category: '胶片滤镜', is_vip: false, cover_gradient: 'linear-gradient(135deg,#f7c59f,#5f6caf)' } },
  { title: '周末九宫格', likes: 742, status: '已发布', published_at: '2026-11-22', users: { nickname: '橙子', city: '成都', member_level: '普通' }, templates: { title: '九宫格拼图', category: '拼图', is_vip: false, cover_gradient: 'linear-gradient(135deg,#c1f0d9,#a8d8ff)' } },
  { title: '求职证件照', likes: 658, status: '已发布', published_at: '2026-11-23', users: { nickname: '林同学', city: '南京', member_level: 'VIP' }, templates: { title: '一键证件照', category: '证件照', is_vip: true, cover_gradient: 'linear-gradient(135deg,#dbe9ff,#f5f7ff)' } },
  { title: '水光肌自拍', likes: 531, status: '已发布', published_at: '2026-11-24', users: { nickname: '小满', city: '上海', member_level: '普通' }, templates: { title: '清透水光', category: '人像美容', is_vip: false, cover_gradient: 'linear-gradient(135deg,#ffe3f1,#e3f0ff)' } },
  { title: '雨天氛围感', likes: 407, status: '草稿', published_at: '', users: { nickname: '十七', city: '武汉', member_level: '超级VIP' }, templates: { title: '胶片港风', category: '胶片滤镜', is_vip: false, cover_gradient: 'linear-gradient(135deg,#cfd9ff,#9fb3c8)' } }
];

/* ---------- 朱婷婷：全局状态 ---------- */
let ztt_works = [];              // 作品数据（已联表用户与模板）
let ztt_templates = [];          // 模板数据
let ztt_activeCategory = '全部'; // 当前选中的分类

/* ---------- 朱婷婷：DOM 引用 ---------- */
const ztt_statsBox = document.getElementById('ztt_stats');
const ztt_filterBox = document.getElementById('ztt_filters');
const ztt_grid = document.getElementById('ztt_grid');
const ztt_tip = document.getElementById('ztt_tip');
const ztt_updateTime = document.getElementById('ztt_update_time');

/* ---------- 朱婷婷：会员等级对应的徽标样式 ---------- */
const ztt_levelClass = {
  'VIP': 'ztt_level--vip',
  '超级VIP': 'ztt_level--svip',
  '普通': 'ztt_level--normal'
};

/**
 * 朱婷婷：统一封装的 GET 请求
 * @param {string} ztt_path 例如 /rest/v1/works?select=*
 */
async function ztt_get(ztt_path) {
  const ztt_res = await fetch(ztt_API_URL + ztt_path, { headers: ztt_HEADERS });

  // 朱婷婷：接口不通时抛出明确错误，页面会显示错误提示
  if (!ztt_res.ok) {
    throw new Error('接口返回 HTTP ' + ztt_res.status);
  }
  return ztt_res.json();
}

/**
 * 朱婷婷：加载作品与模板数据
 * works 联表查询 users 与 templates，拿到作者和模板信息
 */
async function ztt_loadData() {
  ztt_tip.className = 'ztt_tip';
  ztt_tip.textContent = '正在加载作品数据…';

  try {
    const ztt_result = await Promise.all([
      ztt_get('/rest/v1/works?select=title,likes,status,published_at,users(nickname,city,member_level),templates(title,category,is_vip,cover_gradient)&order=likes.desc'),
      ztt_get('/rest/v1/templates?select=id,title,category,is_vip,downloads')
    ]);

    ztt_works = ztt_result[0];
    ztt_templates = ztt_result[1];

    ztt_renderStats();
    ztt_renderFilters();
    ztt_renderCards();

    ztt_updateTime.textContent = '数据更新时间：' + new Date().toLocaleString('zh-CN');
  } catch (ztt_err) {
    // 朱婷婷：云端接口不可用时改用本地演示数据，保证页面仍可完整展示
    ztt_works = ztt_DEMO_WORKS;
    ztt_templates = ztt_DEMO_TEMPLATES;

    ztt_renderStats();
    ztt_renderFilters();
    ztt_renderCards();

    ztt_tip.className = 'ztt_tip ztt_tip--demo';
    ztt_tip.textContent = '云端接口暂不可用，当前展示本地演示数据';
    ztt_updateTime.textContent = '数据来源：本地演示数据';
  }
}

/**
 * 朱婷婷：渲染顶部统计条
 */
function ztt_renderStats() {
  const ztt_published = ztt_works.filter(function (ztt_item) {
    return ztt_item.status === '已发布';
  }).length;

  const ztt_likes = ztt_works.reduce(function (ztt_sum, ztt_item) {
    return ztt_sum + (Number(ztt_item.likes) || 0);
  }, 0);

  const ztt_vipTemplates = ztt_templates.filter(function (ztt_item) {
    return ztt_item.is_vip;
  }).length;

  ztt_statsBox.innerHTML = ''
    + ztt_statHtml('作品总数', ztt_works.length, '')
    + ztt_statHtml('已发布', ztt_published, '')
    + ztt_statHtml('总点赞', ztt_likes, 'ztt_stat__value--purple')
    + ztt_statHtml('模板总数', ztt_templates.length, '');
}

// 朱婷婷：拼接单个统计卡片
function ztt_statHtml(ztt_label, ztt_value, ztt_modifier) {
  return ''
    + '<div class="ztt_stat">'
    + '  <p class="ztt_stat__label">' + ztt_label + '</p>'
    + '  <p class="ztt_stat__value ' + (ztt_modifier || '') + '">' + ztt_value + '</p>'
    + '</div>';
}

/**
 * 朱婷婷：根据模板分类生成筛选按钮
 */
function ztt_renderFilters() {
  const ztt_categories = ['全部'];

  ztt_templates.forEach(function (ztt_item) {
    if (ztt_categories.indexOf(ztt_item.category) === -1) {
      ztt_categories.push(ztt_item.category);
    }
  });

  ztt_filterBox.innerHTML = ztt_categories.map(function (ztt_cat, ztt_index) {
    const ztt_active = ztt_index === 0 ? ' is-active' : '';
    return '<button class="ztt_filter' + ztt_active + '" type="button" data-ztt-category="' + ztt_cat + '">' + ztt_cat + '</button>';
  }).join('');
}

/**
 * 朱婷婷：按分类渲染作品卡片
 */
function ztt_renderCards() {
  const ztt_list = ztt_activeCategory === '全部'
    ? ztt_works
    : ztt_works.filter(function (ztt_item) {
        return ztt_item.templates && ztt_item.templates.category === ztt_activeCategory;
      });

  // 朱婷婷：空数据时展示插画提示
  if (!ztt_list.length) {
    ztt_grid.innerHTML = '';
    ztt_tip.className = 'ztt_tip';
    ztt_tip.innerHTML = '<img class="ztt_tip__img" src="images/ztt_empty.svg" alt="暂无作品">该分类下暂无作品';
    return;
  }

  ztt_tip.textContent = '';
  ztt_grid.innerHTML = ztt_list.map(ztt_cardHtml).join('');
}

/**
 * 朱婷婷：拼接单个作品卡片
 * 封面用模板里的渐变字符串渲染，避免依赖外部图片
 */
function ztt_cardHtml(ztt_item) {
  const ztt_user = ztt_item.users || {};
  const ztt_tpl = ztt_item.templates || {};

  // 朱婷婷：只接受 linear-gradient 字符串，防止插入异常样式
  const ztt_gradient = (ztt_tpl.cover_gradient || '').indexOf('linear-gradient') === 0
    ? ztt_tpl.cover_gradient
    : 'linear-gradient(135deg,#ffd6e6,#d9c7ff)';

  const ztt_level = ztt_user.member_level || '普通';
  const ztt_levelStyle = ztt_levelClass[ztt_level] || 'ztt_level--normal';

  return ''
    + '<article class="ztt_card">'
    + '  <div class="ztt_card__cover" style="background-image:' + ztt_gradient + '">'
    + '    <span class="ztt_card__badge ztt_card__badge--cat">' + (ztt_tpl.category || '作品') + '</span>'
    + (ztt_tpl.is_vip ? '<span class="ztt_card__badge ztt_card__badge--vip">VIP 模板</span>' : '')
    + '  </div>'
    + '  <div class="ztt_card__body">'
    + '    <h2 class="ztt_card__title">' + ztt_item.title + '</h2>'
    + '    <div class="ztt_card__author">'
    + '      <img class="ztt_card__avatar" src="images/ztt_avatar.svg" alt="头像">'
    + '      <span class="ztt_card__name">' + (ztt_user.nickname || '匿名用户') + '</span>'
    + '      <span class="ztt_level ' + ztt_levelStyle + '">' + ztt_level + '</span>'
    + '    </div>'
    + '    <div class="ztt_card__meta">'
    + '      <span class="ztt_card__like">♥ ' + ztt_item.likes + '</span>'
    + '      <span>' + (ztt_item.published_at || '未发布') + '</span>'
    + '    </div>'
    + '  </div>'
    + '</article>';
}

/* ---------- 朱婷婷：分类按钮点击事件（事件委托） ---------- */
ztt_filterBox.addEventListener('click', function (ztt_event) {
  const ztt_btn = ztt_event.target.closest('.ztt_filter');
  if (!ztt_btn) return;

  ztt_filterBox.querySelectorAll('.ztt_filter').forEach(function (ztt_el) {
    ztt_el.classList.remove('is-active');
  });
  ztt_btn.classList.add('is-active');

  ztt_activeCategory = ztt_btn.dataset.zttCategory;
  ztt_renderCards();
});

/* ---------- 朱婷婷：页面初始化 ---------- */
ztt_loadData();
