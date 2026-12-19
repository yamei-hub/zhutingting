/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 作者：朱婷婷
 * 建立时间：2026-12-19
 * 使用大模型：DeepSeek-V4.1-Flash
 * 文件说明：图库「配方」页脚本（接口分页、分类筛选、收藏、栏目切换、加载更多、画廊渲染）
 * 标识：ztt-525
 */

// 图库页状态：当前页码、每页数量、分类、总数、已加载列表、是否正在请求
const ZTT_GALLERY_STATE = {
  page: 1,
  size: 4,
  categoryId: '',
  total: 0,
  list: [],
  loading: false,
  showcaseLoaded: false
};

// 函数功能：请求配方列表接口并返回统一 data，失败时给出提示
async function ztt_galleryFetch(page, categoryId) {
  const url = '/works?page=' + page + '&size=' + ZTT_GALLERY_STATE.size + (categoryId ? '&category_id=' + categoryId : '');
  const res = await ztt_request(url);
  if (!res || res.code !== 0 || !res.data) {
    console.error('[图库] 配方加载失败', res);
    return null;
  }
  return res.data;
}

// 函数功能：生成单张配方卡片的 HTML 结构
function ztt_galleryCardHtml(work) {
  const id = work.id;
  const title = ztt_escapeHtml(work.title || '未命名配方');
  const cover = ztt_escapeHtml(work.cover_img || '/images/ui/ztt_placeholder.svg');
  const usage = ztt_formatUsage(work.views);
  const favOn = ztt_favHas(id);
  const hotIcon = Number(work.views) >= 10000 ? '<i class="fa-solid fa-heart"></i>' : '';
  return `
    <article class="ztt_recipe-card ztt_reveal" data-ztt-work="${id}">
      <a class="ztt_recipe-cover" href="detail.html?id=${id}" aria-label="查看${title}">
        <img src="${cover}" alt="${title}" loading="lazy" onerror="ztt_imgError(this)">
        <span class="ztt_recipe-corner"><i class="fa-regular fa-image"></i></span>
        <span class="ztt_recipe-watermark"><i class="fa-solid fa-camera-retro"></i>美图秀秀</span>
      </a>
      <div class="ztt_recipe-body">
        <a class="ztt_recipe-title" href="detail.html?id=${id}">${title}</a>
        <div class="ztt_recipe-actions">
          <button class="ztt_recipe-fav ${favOn ? 'ztt_recipe-fav--on' : ''}" type="button" data-ztt-fav="${id}" data-ztt-title="${title}" data-ztt-cover="${cover}" aria-label="收藏${title}">
            <i class="${favOn ? 'fa-solid' : 'fa-regular'} fa-star"></i>
          </button>
          <a class="ztt_recipe-use ztt_ripple" href="detail.html?id=${id}">
            ${hotIcon}<span>使用</span><em>${usage}</em>
          </a>
        </div>
      </div>
    </article>`;
}

// 函数功能：把作品数组渲染到指定容器，append 为 true 时追加而不是覆盖
function ztt_galleryRender(gridId, list, append) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  const html = list.map(work => ztt_galleryCardHtml(work)).join('');
  if (append) {
    grid.insertAdjacentHTML('beforeend', html);
  } else {
    grid.innerHTML = html;
  }
  ztt_revealAgain(grid);
}

// 函数功能：更新“加载更多”按钮与计数文案（共 X 个配方 · 第 a/b 页）
function ztt_galleryUpdateFooter() {
  const btn = document.getElementById('ztt_recipe_load');
  const count = document.getElementById('ztt_recipe_count');
  const totalPage = Math.max(1, Math.ceil(ZTT_GALLERY_STATE.total / ZTT_GALLERY_STATE.size));
  if (count) {
    count.textContent = ZTT_GALLERY_STATE.total
      ? '共 ' + ZTT_GALLERY_STATE.total + ' 个配方 · 第 ' + ZTT_GALLERY_STATE.page + '/' + totalPage + ' 页'
      : '暂无配方';
  }
  if (btn) {
    const done = ZTT_GALLERY_STATE.page * ZTT_GALLERY_STATE.size >= ZTT_GALLERY_STATE.total;
    btn.disabled = done;
    btn.innerHTML = done
      ? '<i class="fa-solid fa-check"></i> 没有更多配方了'
      : '<i class="fa-solid fa-arrow-down"></i> 加载更多配方';
  }
}

// 函数功能：按当前分类加载第一页并渲染配方网格
async function ztt_galleryLoad() {
  if (ZTT_GALLERY_STATE.loading) return;
  ZTT_GALLERY_STATE.loading = true;
  ZTT_GALLERY_STATE.page = 1;
  ZTT_GALLERY_STATE.list = [];
  const grid = document.getElementById('ztt_recipe_grid');
  if (grid) {
    grid.innerHTML = '<div class="ztt_recipe-skeleton ztt_shimmer"></div><div class="ztt_recipe-skeleton ztt_shimmer"></div><div class="ztt_recipe-skeleton ztt_shimmer"></div><div class="ztt_recipe-skeleton ztt_shimmer"></div>';
  }
  const data = await ztt_galleryFetch(1, ZTT_GALLERY_STATE.categoryId);
  ZTT_GALLERY_STATE.loading = false;
  if (!data) {
    if (grid) grid.innerHTML = '<div class="ztt_gallery-empty"><i class="fa-solid fa-cloud-arrow-down"></i>配方加载失败，请确认后端服务已启动</div>';
    return;
  }
  ZTT_GALLERY_STATE.total = data.total;
  ZTT_GALLERY_STATE.list = data.list || [];
  if (!ZTT_GALLERY_STATE.list.length) {
    if (grid) grid.innerHTML = '<div class="ztt_gallery-empty"><i class="fa-regular fa-face-smile"></i>该分类下暂时没有配方，换个分类看看吧</div>';
  } else {
    ztt_galleryRender('ztt_recipe_grid', ZTT_GALLERY_STATE.list, false);
  }
  ztt_galleryUpdateFooter();
}

// 函数功能：加载下一页配方并追加到网格底部
async function ztt_galleryLoadMore() {
  if (ZTT_GALLERY_STATE.loading) return;
  const nextPage = ZTT_GALLERY_STATE.page + 1;
  if ((nextPage - 1) * ZTT_GALLERY_STATE.size >= ZTT_GALLERY_STATE.total) return;
  ZTT_GALLERY_STATE.loading = true;
  const btn = document.getElementById('ztt_recipe_load');
  if (btn) btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 加载中…';
  const data = await ztt_galleryFetch(nextPage, ZTT_GALLERY_STATE.categoryId);
  ZTT_GALLERY_STATE.loading = false;
  if (!data) {
    ztt_galleryUpdateFooter();
    ztt_toast('加载失败，请稍后重试', 'error');
    return;
  }
  ZTT_GALLERY_STATE.page = nextPage;
  ZTT_GALLERY_STATE.total = data.total;
  const more = data.list || [];
  ZTT_GALLERY_STATE.list = ZTT_GALLERY_STATE.list.concat(more);
  if (more.length) ztt_galleryRender('ztt_recipe_grid', more, true);
  ztt_galleryUpdateFooter();
}

// 函数功能：切换分类胶囊，按新的分类重新请求第 1 页
function ztt_galleryPickChip(chip) {
  document.querySelectorAll('.ztt_gallery-chip').forEach(item => item.classList.remove('ztt_gallery-chip--active'));
  chip.classList.add('ztt_gallery-chip--active');
  ZTT_GALLERY_STATE.categoryId = chip.dataset.zttCat || '';
  ztt_toast('已筛选：' + chip.textContent.trim());
  ztt_galleryLoad();
}

// 函数功能：绑定分类胶囊与“更多分类”展开按钮
function ztt_galleryInitChips() {
  document.querySelectorAll('.ztt_gallery-chip').forEach(chip => {
    chip.addEventListener('click', () => ztt_galleryPickChip(chip));
  });
  const moreBtn = document.getElementById('ztt_gallery_more_btn');
  const extra = document.getElementById('ztt_gallery_extra');
  if (moreBtn && extra) {
    moreBtn.addEventListener('click', () => {
      const opened = extra.classList.toggle('ztt_gallery-extra--open');
      moreBtn.classList.toggle('ztt_gallery-more--open', opened);
      moreBtn.setAttribute('aria-expanded', opened ? 'true' : 'false');
    });
  }
}

// 函数功能：事件委托处理收藏星标点击，写入 localStorage 并切换高亮与提示
function ztt_galleryInitFav() {
  document.body.addEventListener('click', event => {
    const btn = event.target.closest('[data-ztt-fav]');
    if (!btn) return;
    event.preventDefault();
    const work = {
      id: Number(btn.dataset.zttFav),
      title: btn.dataset.zttTitle,
      cover_img: btn.dataset.zttCover
    };
    const added = ztt_favToggle(work);
    btn.classList.toggle('ztt_recipe-fav--on', added);
    const icon = btn.querySelector('i');
    if (icon) icon.className = (added ? 'fa-solid' : 'fa-regular') + ' fa-star';
    ztt_toast(added ? '已收藏「' + work.title + '」' : '已取消收藏');
  });
}

// 函数功能：加载画廊面板数据（一次取 8 条作品并渲染）
async function ztt_galleryLoadShowcase() {
  if (ZTT_GALLERY_STATE.showcaseLoaded) return;
  ZTT_GALLERY_STATE.showcaseLoaded = true;
  const grid = document.getElementById('ztt_showcase_grid');
  if (grid) grid.innerHTML = '<div class="ztt_recipe-skeleton ztt_shimmer"></div><div class="ztt_recipe-skeleton ztt_shimmer"></div><div class="ztt_recipe-skeleton ztt_shimmer"></div><div class="ztt_recipe-skeleton ztt_shimmer"></div>';
  const res = await ztt_request('/works?page=1&size=8');
  if (!res || res.code !== 0 || !res.data) {
    if (grid) grid.innerHTML = '<div class="ztt_gallery-empty"><i class="fa-solid fa-cloud-arrow-down"></i>画廊加载失败</div>';
    ZTT_GALLERY_STATE.showcaseLoaded = false;
    return;
  }
  ztt_galleryRender('ztt_showcase_grid', res.data.list || [], false);
}

// 函数功能：绑定顶部栏目 tab 切换（配方 / 素材库 / 画廊 / 最新玩法）
function ztt_galleryInitTabs() {
  const tabs = document.querySelectorAll('.ztt_gallery-tab');
  const panels = document.querySelectorAll('.ztt_gallery-panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.zttTab;
      tabs.forEach(item => {
        const on = item === tab;
        item.classList.toggle('ztt_gallery-tab--active', on);
        item.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(panel => {
        panel.classList.toggle('ztt_gallery-panel--active', panel.id === 'ztt_panel_' + key);
      });
      if (key === 'gallery') ztt_galleryLoadShowcase();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

// 函数功能：图库页脚本入口
function ztt_galleryBoot() {
  ztt_galleryInitChips();
  ztt_galleryInitFav();
  ztt_galleryInitTabs();
  const loadBtn = document.getElementById('ztt_recipe_load');
  if (loadBtn) loadBtn.addEventListener('click', ztt_galleryLoadMore);
  ztt_galleryLoad();
  ztt_initTilt('.ztt_recipe-card');
  const tabKey = ztt_getQuery('tab');
  if (tabKey) {
    const targetTab = document.querySelector('.ztt_gallery-tab[data-ztt-tab="' + tabKey + '"]');
    if (targetTab) targetTab.click();
  }
}

document.addEventListener('DOMContentLoaded', ztt_galleryBoot);
