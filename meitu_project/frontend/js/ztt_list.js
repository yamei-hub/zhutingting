/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：图库列表页脚本（顶部配方标签、分类筛选、搜索、分页、同款使用）
 */

const ztt_listState = {
  page: 1,
  size: 6,
  categoryId: ztt_getQuery('category_id'),
  keyword: ztt_getQuery('keyword'),
  categoryName: '全部配方',
  view: ztt_getQuery('view') || 'recipe'
};

let ztt_categoriesCache = [];

const ztt_viewConfig = {
  recipe: { category: '', keyword: '', title: '全部配方' },
  material: { category: '美食滤镜', keyword: '', title: '素材库' },
  gallery: { category: '风景调色', keyword: '', title: '画廊' },
  new: { category: '潮流滤镜', keyword: '', title: '最新玩法' }
};

// 函数功能：切换图库顶部标签的选中状态
function ztt_setGalleryActive(view) {
  document.querySelectorAll('#ztt_galleryTabs button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
}

// 函数功能：按顶部标签切换图库内容并重新请求接口
function ztt_applyView(view) {
  const config = ztt_viewConfig[view] || ztt_viewConfig.recipe;
  ztt_listState.view = view;
  ztt_listState.page = 1;
  ztt_listState.keyword = config.keyword;
  const hit = ztt_categoriesCache.find(item => item.name === config.category);
  ztt_listState.categoryId = hit ? String(hit.id) : '';
  ztt_listState.categoryName = hit ? hit.name : config.title;
  ztt_setGalleryActive(view);
  ztt_renderCategoryTabs(ztt_categoriesCache);
  ztt_updateUrl();
  ztt_loadWorks();
}

// 函数功能：渲染分类筛选胶囊按钮
function ztt_renderCategoryTabs(categories) {
  const box = document.getElementById('ztt_categoryTabs');
  const all = `<button class="ztt_chip ${ztt_listState.categoryId ? '' : 'active'}" data-id="">
      <i class="fa-solid fa-border-all"></i>全部</button>`;
  const rest = categories.map(item => `
    <button class="ztt_chip ${String(item.id) === String(ztt_listState.categoryId) ? 'active' : ''}" data-id="${item.id}" data-name="${ztt_escapeHtml(item.name)}">
      <i class="${ztt_escapeHtml(item.icon)}"></i>${ztt_escapeHtml(item.name)}
    </button>`).join('');
  box.innerHTML = all + rest;
  box.querySelectorAll('.ztt_chip').forEach(btn => {
    btn.addEventListener('click', () => {
      ztt_listState.categoryId = btn.dataset.id;
      ztt_listState.page = 1;
      ztt_listState.categoryName = btn.dataset.name || '全部配方';
      ztt_listState.view = 'custom';
      ztt_setGalleryActive('');
      box.querySelectorAll('.ztt_chip').forEach(b => b.classList.toggle('active', b === btn));
      ztt_updateUrl();
      ztt_loadWorks();
    });
  });
}

// 函数功能：同步当前筛选条件到地址栏，方便刷新与分享
function ztt_updateUrl() {
  const params = new URLSearchParams();
  if (ztt_listState.categoryId) params.set('category_id', ztt_listState.categoryId);
  if (ztt_listState.keyword) params.set('keyword', ztt_listState.keyword);
  if (ztt_listState.view && ztt_listState.view !== 'recipe') params.set('view', ztt_listState.view);
  const qs = params.toString();
  history.replaceState(null, '', 'list.html' + (qs ? '?' + qs : ''));
}

// 函数功能：加载分类数据
async function ztt_loadCategories() {
  const res = await ztt_request('/categories');
  if (res.code === 0) {
    const list = res.data.list || [];
    ztt_categoriesCache = list;
    ztt_renderCategoryTabs(list);
    if (ztt_listState.categoryId) {
      const hit = list.find(item => String(item.id) === String(ztt_listState.categoryId));
      if (hit) ztt_listState.categoryName = hit.name;
    }
  }
}

// 函数功能：渲染分页按钮，支持上一页、下一页与页码
function ztt_renderPager(page, size, total) {
  const pager = document.getElementById('ztt_pager');
  const pages = Math.max(1, Math.ceil(total / size));
  if (total === 0) {
    pager.innerHTML = '';
    return;
  }
  const nums = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, start + 4);
  for (let i = start; i <= end; i += 1) nums.push(i);
  pager.innerHTML = `
    <button class="ztt_page-btn" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>
      <i class="fa-solid fa-chevron-left"></i>
    </button>
    ${nums.map(n => `<button class="ztt_page-btn ${n === page ? 'active' : ''}" data-page="${n}">${n}</button>`).join('')}
    <button class="ztt_page-btn" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>
      <i class="fa-solid fa-chevron-right"></i>
    </button>`;
  pager.querySelectorAll('button[data-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.page);
      if (target < 1 || target > pages || target === page) return;
      ztt_listState.page = target;
      ztt_loadWorks();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

// 函数功能：加载作品列表并渲染卡片与分页
async function ztt_loadWorks() {
  const grid = document.getElementById('ztt_workGrid');
  grid.innerHTML = '<div class="ztt_skeleton ztt_skeleton-card"></div><div class="ztt_skeleton ztt_skeleton-card"></div><div class="ztt_skeleton ztt_skeleton-card"></div><div class="ztt_skeleton ztt_skeleton-card"></div>';
  const params = new URLSearchParams({
    page: ztt_listState.page,
    size: ztt_listState.size
  });
  if (ztt_listState.categoryId) params.set('category_id', ztt_listState.categoryId);
  if (ztt_listState.keyword) params.set('keyword', ztt_listState.keyword);

  const res = await ztt_request('/works?' + params.toString());
  if (res.code !== 0) {
    grid.innerHTML = '<div class="ztt_empty">加载失败，请确认后端服务已启动</div>';
    ztt_toast(res.msg || '加载失败', 'error');
    return;
  }
  const { total, list } = res.data;
  document.getElementById('ztt_totalTip').textContent = '共 ' + total + ' 个';
  document.getElementById('ztt_listTitle').textContent = ztt_listState.keyword
    ? '搜索：' + ztt_listState.keyword
    : ztt_listState.categoryName;

  if (!list.length) {
    grid.innerHTML = `<div class="ztt_empty" style="grid-column:1/-1">
      <img src="images/ui/ztt_empty.svg" alt="暂无数据">
      暂时没有找到相关模板，换个关键词试试吧</div>`;
    document.getElementById('ztt_pager').innerHTML = '';
    return;
  }
  grid.innerHTML = list.map(item => `
    <article class="ztt_card ztt_reveal">
      <a class="ztt_card-link" href="detail.html?id=${item.id}">
        <div class="ztt_card-cover">
          <img src="${ztt_escapeHtml(item.cover_img)}" alt="${ztt_escapeHtml(item.title)}" onerror="this.onerror=null;this.src='/images/ui/ztt_placeholder.svg'">
          ${Number(item.is_featured) === 1 ? '<span class="ztt_card-badge">精选</span>' : ''}
        </div>
        <div class="ztt_card-body">
          <h3 class="ztt_card-title">${ztt_escapeHtml(item.title)}</h3>
          <div class="ztt_card-meta">
            <span><i class="fa-solid fa-heart"></i>${ztt_fmtNum(item.likes)}</span>
            <span>${ztt_escapeHtml(item.category_name || '')}</span>
          </div>
        </div>
      </a>
      <div class="ztt_card-foot">
        <button class="ztt_card-star" type="button" aria-label="收藏">
          <i class="fa-regular fa-star"></i>
        </button>
        <span class="ztt_card-use-num">${ztt_fmtNum(item.views || 0)} 人使用</span>
        <a class="ztt_card-use" href="editor.html?work=${item.id}">使用</a>
      </div>
    </article>`).join('');
  grid.querySelectorAll('.ztt_card-star').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      const active = btn.classList.contains('active');
      btn.querySelector('i').className = active ? 'fa-solid fa-star' : 'fa-regular fa-star';
      ztt_toast(active ? '已收藏，可在个人中心查看' : '已取消收藏');
    });
  });
  ztt_renderPager(ztt_listState.page, ztt_listState.size, total);
}

// 函数功能：绑定列表页搜索表单
function ztt_bindListSearch() {
  const input = document.getElementById('ztt_keyword');
  input.value = ztt_listState.keyword;
  document.getElementById('ztt_listSearch').addEventListener('submit', event => {
    event.preventDefault();
    ztt_listState.keyword = input.value.trim();
    ztt_listState.page = 1;
    if (ztt_listState.keyword) ztt_historyAdd(ztt_listState.keyword);
    ztt_updateUrl();
    ztt_loadWorks();
  });
}

// 函数功能：绑定图库顶部配方、素材库、画廊、最新玩法标签
function ztt_bindGalleryTabs() {
  document.querySelectorAll('#ztt_galleryTabs button').forEach(btn => {
    btn.addEventListener('click', () => ztt_applyView(btn.dataset.view));
  });
}

// 函数功能：列表页初始化入口
async function ztt_listInit() {
  ztt_bindListSearch();
  ztt_bindGalleryTabs();
  await ztt_loadCategories();
  if (!ztt_listState.categoryId && !ztt_listState.keyword) {
    ztt_applyView(ztt_listState.view);
  } else {
    ztt_setGalleryActive('custom');
    ztt_loadWorks();
  }
}

document.addEventListener('DOMContentLoaded', ztt_listInit);
