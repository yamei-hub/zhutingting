/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：作品详情页脚本（URL 传参、详情渲染、收藏、AI 建议）
 */

let ztt_detailWork = null;

// 函数功能：渲染相关推荐卡片
function ztt_renderRelated(related) {
  const box = document.getElementById('ztt_relatedGrid');
  if (!related || !related.length) {
    box.innerHTML = '<div class="ztt_empty" style="grid-column:1/-1">暂无相关推荐</div>';
    return;
  }
  box.innerHTML = related.map(item => `
    <a class="ztt_card ztt_reveal" href="detail.html?id=${item.id}">
      <div class="ztt_card-cover">
        <img src="${ztt_escapeHtml(item.cover_img)}" alt="${ztt_escapeHtml(item.title)}" onerror="this.onerror=null;this.src='/images/ui/ztt_placeholder.svg'">
      </div>
      <div class="ztt_card-body">
        <h3 class="ztt_card-title">${ztt_escapeHtml(item.title)}</h3>
        <div class="ztt_card-meta">
          <span><i class="fa-solid fa-heart"></i>${ztt_fmtNum(item.likes)}</span>
          <span>${ztt_escapeHtml(item.category_name || '')}</span>
        </div>
      </div>
    </a>`).join('');
}

// 函数功能：更新收藏按钮图标与高亮状态
function ztt_updateFavBtn() {
  const btn = document.getElementById('ztt_favBtn');
  if (!ztt_detailWork) return;
  const active = ztt_favHas(ztt_detailWork.id);
  btn.classList.toggle('active', active);
  btn.innerHTML = `<i class="${active ? 'fa-solid' : 'fa-regular'} fa-heart"></i>`;
}

// 函数功能：加载详情数据并渲染页面
async function ztt_loadDetail() {
  const id = ztt_getQuery('id');
  const main = document.getElementById('ztt_detailMain');
  if (!id) {
    main.innerHTML = '<div class="ztt_empty" style="padding-top:60px"><img src="images/ui/ztt_empty.svg" alt="缺少参数">缺少作品 id，请从列表进入</div>';
    return;
  }
  const res = await ztt_request('/works/detail?id=' + encodeURIComponent(id));
  if (res.code !== 0) {
    main.innerHTML = `<div class="ztt_empty" style="padding-top:60px">
      <img src="images/ui/ztt_empty.svg" alt="加载失败">${ztt_escapeHtml(res.msg || '作品不存在')}
      <p style="margin-top:14px"><a class="ztt_btn ztt_btn--sm" href="list.html">返回列表</a></p>
    </div>`;
    return;
  }
  const { detail, related } = res.data;
  ztt_detailWork = detail;
  document.title = detail.title + ' · 美图秀秀';
  document.getElementById('ztt_detailCover').innerHTML = `
    <img src="${ztt_escapeHtml(detail.cover_img)}" alt="${ztt_escapeHtml(detail.title)}" onerror="this.onerror=null;this.src='/images/ui/ztt_placeholder.svg'">
    ${Number(detail.is_featured) === 1 ? '<span class="ztt_detail-tag">编辑精选</span>' : '<span class="ztt_detail-tag">' + ztt_escapeHtml(detail.category_name) + '</span>'}`;
  document.getElementById('ztt_detailTitle').textContent = detail.title;
  document.getElementById('ztt_detailAuthor').textContent = detail.author_name;
  document.getElementById('ztt_detailDate').textContent = String(detail.created_at || '').slice(0, 10);
  document.getElementById('ztt_statLikes').textContent = ztt_fmtNum(detail.likes);
  document.getElementById('ztt_statViews').textContent = ztt_fmtNum(detail.views);
  document.getElementById('ztt_statCategory').textContent = detail.category_name;
  document.getElementById('ztt_detailDesc').textContent = detail.description;
  document.getElementById('ztt_detailContent').innerHTML = String(detail.content || '')
    .split('\n')
    .filter(line => line.trim())
    .map(line => `<p>${ztt_escapeHtml(line)}</p>`)
    .join('');
  document.getElementById('ztt_detailTags').innerHTML = [
    '#' + detail.category_name,
    '#美图秀秀',
    '#修图教程',
    Number(detail.is_featured) === 1 ? '#编辑精选' : '#日常分享'
  ].map(tag => `<span class="ztt_tag">${ztt_escapeHtml(tag)}</span>`).join('');
  document.getElementById('ztt_useBtn').href = 'editor.html?work=' + detail.id;
  ztt_updateFavBtn();
  ztt_renderRelated(related);
}

// 函数功能：绑定收藏按钮点击事件
function ztt_bindFav() {
  document.getElementById('ztt_favBtn').addEventListener('click', () => {
    if (!ztt_detailWork) return;
    const added = ztt_favToggle(ztt_detailWork);
    ztt_updateFavBtn();
    ztt_toast(added ? '已加入我的收藏' : '已取消收藏');
  });
}

// 函数功能：调用 AI 接口生成修图建议并展示
async function ztt_aiSuggest() {
  if (!ztt_detailWork) return;
  const btn = document.getElementById('ztt_aiBtn');
  const result = document.getElementById('ztt_aiResult');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner ztt_spin"></i> 正在生成…';
  result.classList.add('show');
  result.textContent = 'AI 正在分析这张作品的修图思路，请稍候…';
  const res = await ztt_request('/ai/suggest', {
    method: 'POST',
    body: JSON.stringify({
      title: ztt_detailWork.title,
      category: ztt_detailWork.category_name,
      style: Number(ztt_detailWork.is_featured) === 1 ? '杂志感' : '自然'
    })
  });
  result.textContent = res.code === 0
    ? (res.data.source === 'llm' ? '【大模型生成】\n' : '') + res.data.content
    : '生成失败：' + (res.msg || '请稍后重试');
  btn.disabled = false;
  btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> 重新生成建议';
}

// 函数功能：详情页初始化入口
function ztt_detailInit() {
  ztt_loadDetail();
  ztt_bindFav();
  document.getElementById('ztt_aiBtn').addEventListener('click', ztt_aiSuggest);
}

document.addEventListener('DOMContentLoaded', ztt_detailInit);
