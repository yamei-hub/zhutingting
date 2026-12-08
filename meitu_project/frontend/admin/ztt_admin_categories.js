/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：后台分类管理脚本（CRUD）
 */

let ztt_categoriesCache = [];

// 函数功能：渲染分类表格
function ztt_renderCategories(list) {
  ztt_categoriesCache = list;
  document.getElementById('ztt_categoryCount').textContent = list.length + ' 个分类';
  const tbody = document.getElementById('ztt_categoryTbody');
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="ztt_text-center ztt_muted">暂无分类</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(item => `
    <tr>
      <td>${item.id}</td>
      <td><i class="${ztt_escapeHtml(item.icon)} ztt_pink"></i></td>
      <td>${ztt_escapeHtml(item.name)}</td>
      <td>${item.sort_no}</td>
      <td>${item.work_count}</td>
      <td><span class="ztt_badge ${item.status === 1 ? 'ztt_badge--on' : 'ztt_badge--off'}">${item.status === 1 ? '启用' : '停用'}</span></td>
      <td>${String(item.created_at || '').slice(0, 10)}</td>
      <td>
        <div class="ztt_op">
          <button type="button" data-action="edit" data-id="${item.id}"><i class="fa-solid fa-pen"></i> 编辑</button>
          <button type="button" class="ztt_op-del" data-action="del" data-id="${item.id}"><i class="fa-solid fa-trash"></i> 删除</button>
        </div>
      </td>
    </tr>`).join('');
  tbody.querySelectorAll('button[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      if (btn.dataset.action === 'edit') {
        ztt_openCategoryModal(list.find(item => item.id === id));
      } else {
        ztt_deleteCategory(id);
      }
    });
  });
}

// 函数功能：加载分类列表
async function ztt_loadCategories() {
  const res = await ztt_request('/admin/categories');
  if (res.code !== 0) return ztt_toast(res.msg || '加载失败', 'error');
  ztt_renderCategories(res.data.list || []);
}

// 函数功能：打开新增/编辑分类弹窗
function ztt_openCategoryModal(item) {
  document.getElementById('ztt_categoryModalTitle').textContent = item ? '编辑分类' : '新增分类';
  document.getElementById('ztt_categoryId').value = item ? item.id : '';
  document.getElementById('ztt_categoryName').value = item ? item.name : '';
  document.getElementById('ztt_categoryIcon').value = item ? item.icon : 'fa-solid fa-wand-magic-sparkles';
  document.getElementById('ztt_categorySort').value = item ? item.sort_no : 100;
  document.getElementById('ztt_categoryStatus').value = item ? String(item.status) : '1';
  ztt_openModal('ztt_categoryModal');
}

// 函数功能：保存分类（新增或编辑）
async function ztt_saveCategory(event) {
  event.preventDefault();
  const id = document.getElementById('ztt_categoryId').value;
  const payload = {
    name: document.getElementById('ztt_categoryName').value.trim(),
    icon: document.getElementById('ztt_categoryIcon').value.trim(),
    sort_no: Number(document.getElementById('ztt_categorySort').value),
    status: Number(document.getElementById('ztt_categoryStatus').value)
  };
  if (!payload.name || !payload.icon) return ztt_toast('请填写分类名称与图标', 'error');
  const btn = document.getElementById('ztt_categorySaveBtn');
  btn.disabled = true;
  const res = await ztt_request(id ? '/admin/categories/' + id : '/admin/categories', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(payload)
  });
  btn.disabled = false;
  if (res.code !== 0) return ztt_toast(res.msg || '保存失败', 'error');
  ztt_closeModal('ztt_categoryModal');
  ztt_toast(id ? '分类已更新' : '分类已新增');
  ztt_loadCategories();
}

// 函数功能：删除分类（二次确认，失败时提示分类下有作品）
async function ztt_deleteCategory(id) {
  if (!confirm('确定删除该分类吗？分类下存在作品时无法删除。')) return;
  const res = await ztt_request('/admin/categories/' + id, { method: 'DELETE' });
  if (res.code !== 0) return ztt_toast(res.msg || '删除失败', 'error');
  ztt_toast('分类已删除');
  ztt_loadCategories();
}

// 函数功能：分类管理页初始化入口
function ztt_categoriesInit() {
  if (!ztt_adminInit()) return;
  document.getElementById('ztt_categoryAddBtn').addEventListener('click', () => ztt_openCategoryModal(null));
  document.getElementById('ztt_categoryForm').addEventListener('submit', ztt_saveCategory);
  ztt_loadCategories();
}

document.addEventListener('DOMContentLoaded', ztt_categoriesInit);
