/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：搜索页脚本（历史记录、热门词、分页搜索结果）
 */

const ztt_searchState = { page: 1, size: 6, keyword: ztt_getQuery('keyword') };

// 函数功能：渲染搜索历史标签
function ztt_renderHistory() {
  const list = ztt_historyGet();
  const box = document.getElementById('ztt_historyTags');
  document.getElementById('ztt_historyBox').style.display = list.length ? 'block' : 'none';
  box.innerHTML = list.map(kw => `<button class="ztt_tag ztt_history-tag" data-kw="${ztt_escapeHtml(kw)}">${ztt_escapeHtml(kw)}</button>`).join('');
  box.querySelectorAll('.ztt_history-tag').forEach(btn => {
    btn.addEventListener('click', () => ztt_doSearch(btn.dataset.kw));
  });
}

// 函数功能：渲染搜索结果的横排列表与分页
function ztt_renderSearchResult(data) {
  const box = document.getElementById('ztt_resultBox');
  const listBox = document.getElementById('ztt_searchList');
  box.style.display = 'block';
  document.getElementById('ztt_resultTitle').textContent = '搜索：' + ztt_searchState.keyword;
  document.getElementById('ztt_resultCount').textContent = '共 ' + data.total + ' 条';
  if (!data.list.length) {
    listBox.innerHTML = `<div class="ztt_empty">
      <img src="images/ui/ztt_empty.svg" alt="无结果">
      没有找到与「${ztt_escapeHtml(ztt_searchState.keyword)}」相关的内容</div>`;
    document.getElementById('ztt_searchPager').innerHTML = '';
    return;
  }
  listBox.innerHTML = data.list.map(item => `
    <a class="ztt_row ztt_reveal" href="detail.html?id=${item.id}">
      <div class="ztt_row-cover">
        <img src="${ztt_escapeHtml(item.cover_img)}" alt="${ztt_escapeHtml(item.title)}" onerror="this.onerror=null;this.src='/images/ui/ztt_placeholder.svg'">
      </div>
      <div class="ztt_row-body">
        <h3 class="ztt_row-title">${ztt_escapeHtml(item.title)}</h3>
        <p class="ztt_row-desc">${ztt_escapeHtml(item.description)}</p>
        <div class="ztt_row-meta">
          <span><i class="fa-solid fa-heart"></i>${ztt_fmtNum(item.likes)}</span>
          <span>${ztt_escapeHtml(item.category_name || '')}</span>
        </div>
      </div>
    </a>`).join('');

  const pages = Math.ceil(data.total / ztt_searchState.size);
  document.getElementById('ztt_searchPager').innerHTML = pages > 1 ? `
    <button class="ztt_page-btn" data-page="${ztt_searchState.page - 1}" ${ztt_searchState.page <= 1 ? 'disabled' : ''}>上一页</button>
    <span class="ztt_page-tip">${ztt_searchState.page} / ${pages}</span>
    <button class="ztt_page-btn" data-page="${ztt_searchState.page + 1}" ${ztt_searchState.page >= pages ? 'disabled' : ''}>下一页</button>` : '';
  document.querySelectorAll('#ztt_searchPager button[data-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      ztt_searchState.page = Number(btn.dataset.page);
      ztt_doSearch(ztt_searchState.keyword, true);
    });
  });
}

// 函数功能：执行搜索请求（keepPage 为 true 时保持当前页码）
async function ztt_doSearch(keyword, keepPage) {
  const kw = String(keyword || '').trim();
  if (!kw) {
    ztt_toast('请输入搜索关键词', 'error');
    return;
  }
  ztt_searchState.keyword = kw;
  if (!keepPage) ztt_searchState.page = 1;
  document.getElementById('ztt_searchInput').value = kw;
  ztt_historyAdd(kw);
  ztt_renderHistory();
  const listBox = document.getElementById('ztt_searchList');
  document.getElementById('ztt_resultBox').style.display = 'block';
  listBox.innerHTML = '<div class="ztt_skeleton" style="height:98px"></div><div class="ztt_skeleton" style="height:98px"></div>';
  const params = new URLSearchParams({
    page: ztt_searchState.page,
    size: ztt_searchState.size,
    keyword: kw
  });
  const res = await ztt_request('/works?' + params.toString());
  if (res.code !== 0) {
    listBox.innerHTML = '<div class="ztt_empty">搜索失败，请稍后重试</div>';
    return;
  }
  ztt_renderSearchResult(res.data);
  console.log('[搜索]', kw, '结果数', res.data.total);
}

// 函数功能：绑定搜索表单、热门词与清空历史事件
function ztt_bindSearch() {
  document.getElementById('ztt_searchForm').addEventListener('submit', event => {
    event.preventDefault();
    ztt_doSearch(document.getElementById('ztt_searchInput').value);
  });
  document.querySelectorAll('.ztt_hot-tag').forEach(btn => {
    btn.addEventListener('click', () => ztt_doSearch(btn.dataset.kw));
  });
  document.getElementById('ztt_clearHistory').addEventListener('click', () => {
    ztt_historyClear();
    ztt_renderHistory();
    ztt_toast('搜索历史已清空');
  });
}

// 函数功能：搜索页初始化入口
function ztt_searchInit() {
  ztt_bindSearch();
  ztt_renderHistory();
  if (ztt_searchState.keyword) {
    document.getElementById('ztt_searchInput').value = ztt_searchState.keyword;
    ztt_doSearch(ztt_searchState.keyword);
  }
}

document.addEventListener('DOMContentLoaded', ztt_searchInit);
