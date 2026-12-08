/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：后台作品管理脚本（CRUD + 搜索 + 分页）
 */

const ztt_worksState = { page: 1, size: 8, keyword: '', status: '' };
let ztt_categoryOptions = [];

// 函数功能：加载分类下拉选项，供筛选与表单使用
async function ztt_loadCategoryOptions() {
  const res = await ztt_request('/admin/categories');
  if (res.code !== 0) return;
  ztt_categoryOptions = res.data.list || [];
  const select = document.getElementById('ztt_formCategory');
  select.innerHTML = ztt_categoryOptions
    .map(item => `<option value="${item.id}">${ztt_escapeHtml(item.name)}</option>`)
    .join('');
}

// 函数功能：渲染作品表格
function ztt_renderWorks(data) {
  const tbody = document.getElementById('ztt_workTbody');
  if (!data.list.length) {
    tbody.innerHTML = '<tr><td colspan="9" class="ztt_text-center ztt_muted">暂无作品数据</td></tr>';
  } else {
    tbody.innerHTML = data.list.map(item => `
      <tr>
        <td>${item.id}</td>
        <td class="ztt_td-cover"><img src="${ztt_escapeHtml(item.cover_img)}" alt="封面" onerror="this.onerror=null;this.src='/images/ui/ztt_placeholder.svg'"></td>
        <td>${ztt_escapeHtml(item.title)}</td>
        <td>${ztt_escapeHtml(item.category_name)}</td>
        <td>${ztt_escapeHtml(item.author_name)}</td>
        <td>${item.likes} / ${item.views}</td>
        <td><span class="ztt_badge ${item.status === 1 ? 'ztt_badge--on' : 'ztt_badge--off'}">${item.status === 1 ? '上架' : '下架'}</span></td>
        <td>${item.is_featured === 1 ? '<span class="ztt_badge ztt_badge--admin">精选</span>' : '<span class="ztt_badge">普通</span>'}</td>
        <td>
          <div class="ztt_op">
            <button type="button" data-action="edit" data-id="${item.id}"><i class="fa-solid fa-pen"></i> 编辑</button>
            <button type="button" class="ztt_op-del" data-action="del" data-id="${item.id}"><i class="fa-solid fa-trash"></i> 删除</button>
          </div>
        </td>
      </tr>`).join('');
  }
  ztt_adminPager('ztt_workPager', data.page || ztt_worksState.page, ztt_worksState.size, data.total, page => {
    ztt_worksState.page = page;
    ztt_loadWorks();
  });
  tbody.querySelectorAll('button[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      if (btn.dataset.action === 'edit') {
        const work = data.list.find(item => item.id === id);
        ztt_openWorkModal(work);
      } else {
        ztt_deleteWork(id);
      }
    });
  });
}

// 函数功能：分页加载作品列表
async function ztt_loadWorks() {
  const params = new URLSearchParams({ page: ztt_worksState.page, size: ztt_worksState.size });
  if (ztt_worksState.keyword) params.set('keyword', ztt_worksState.keyword);
  if (ztt_worksState.status !== '') params.set('status', ztt_worksState.status);
  const res = await ztt_request('/admin/works?' + params.toString());
  if (res.code !== 0) return ztt_toast(res.msg || '加载失败', 'error');
  res.data.page = ztt_worksState.page;
  ztt_renderWorks(res.data);
}

// 函数功能：打开新增/编辑作品弹窗并填充表单
function ztt_openWorkModal(work) {
  document.getElementById('ztt_workModalTitle').textContent = work ? '编辑作品' : '新增作品';
  document.getElementById('ztt_editId').value = work ? work.id : '';
  document.getElementById('ztt_formTitle').value = work ? work.title : '';
  document.getElementById('ztt_formCategory').value = work ? work.category_id : (ztt_categoryOptions[0] ? ztt_categoryOptions[0].id : '');
  document.getElementById('ztt_formAuthor').value = work ? work.author_name : '';
  document.getElementById('ztt_formCover').value = work ? work.cover_img : '/images/works/ztt_work_01.jpg';
  document.getElementById('ztt_formDesc').value = work ? work.description : '';
  document.getElementById('ztt_formContent').value = work ? work.content || '' : '';
  document.getElementById('ztt_formFeatured').value = work ? String(work.is_featured) : '1';
  document.getElementById('ztt_formStatus').value = work ? String(work.status) : '1';
  ztt_openModal('ztt_workModal');
}

// 函数功能：提交新增或编辑作品
async function ztt_saveWork(event) {
  event.preventDefault();
  const id = document.getElementById('ztt_editId').value;
  const payload = {
    title: document.getElementById('ztt_formTitle').value.trim(),
    category_id: Number(document.getElementById('ztt_formCategory').value),
    author_name: document.getElementById('ztt_formAuthor').value.trim(),
    cover_img: document.getElementById('ztt_formCover').value.trim(),
    description: document.getElementById('ztt_formDesc').value.trim(),
    content: document.getElementById('ztt_formContent').value.trim(),
    is_featured: Number(document.getElementById('ztt_formFeatured').value),
    status: Number(document.getElementById('ztt_formStatus').value)
  };
  if (!payload.title || !payload.description || !payload.content || !payload.cover_img || !payload.author_name) {
    return ztt_toast('请完整填写作品信息', 'error');
  }
  const btn = document.getElementById('ztt_workSaveBtn');
  btn.disabled = true;
  btn.textContent = '保存中…';
  const res = await ztt_request(id ? '/admin/works/' + id : '/admin/works', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(payload)
  });
  btn.disabled = false;
  btn.textContent = '保存';
  if (res.code !== 0) return ztt_toast(res.msg || '保存失败', 'error');
  ztt_closeModal('ztt_workModal');
  ztt_toast(id ? '作品已更新' : '作品已新增');
  ztt_loadWorks();
}

// 函数功能：删除作品（二次确认）
async function ztt_deleteWork(id) {
  if (!confirm('确定删除这篇作品吗？删除后不可恢复。')) return;
  const res = await ztt_request('/admin/works/' + id, { method: 'DELETE' });
  if (res.code !== 0) return ztt_toast(res.msg || '删除失败', 'error');
  ztt_toast('作品已删除');
  ztt_loadWorks();
}

// 函数功能：绑定作品管理页面事件
function ztt_bindWorks() {
  document.getElementById('ztt_workSearchBtn').addEventListener('click', () => {
    ztt_worksState.keyword = document.getElementById('ztt_workSearch').value.trim();
    ztt_worksState.status = document.getElementById('ztt_workStatus').value;
    ztt_worksState.page = 1;
    ztt_loadWorks();
  });
  document.getElementById('ztt_workAddBtn').addEventListener('click', () => ztt_openWorkModal(null));
  document.getElementById('ztt_workForm').addEventListener('submit', ztt_saveWork);
}

// 函数功能：作品管理页初始化入口
async function ztt_worksInit() {
  if (!ztt_adminInit()) return;
  ztt_bindWorks();
  await ztt_loadCategoryOptions();
  ztt_loadWorks();
}

document.addEventListener('DOMContentLoaded', ztt_worksInit);
