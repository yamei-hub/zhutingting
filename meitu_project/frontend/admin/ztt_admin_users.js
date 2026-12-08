/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：后台用户管理脚本（CRUD + 搜索 + 分页）
 */

const ztt_usersState = { page: 1, size: 8, keyword: '' };

// 函数功能：渲染用户表格
function ztt_renderUsers(data) {
  const tbody = document.getElementById('ztt_userTbody');
  if (!data.list.length) {
    tbody.innerHTML = '<tr><td colspan="9" class="ztt_text-center ztt_muted">暂无用户数据</td></tr>';
  } else {
    tbody.innerHTML = data.list.map(item => `
      <tr>
        <td>${item.id}</td>
        <td>${ztt_escapeHtml(item.username)}</td>
        <td>${ztt_escapeHtml(item.nickname)}</td>
        <td>${ztt_escapeHtml(item.phone || '-')}</td>
        <td>${ztt_escapeHtml(item.email || '-')}</td>
        <td><span class="ztt_badge ${item.role === 'admin' ? 'ztt_badge--admin' : ''}">${item.role === 'admin' ? '管理员' : '普通用户'}</span></td>
        <td><span class="ztt_badge ${item.status === 1 ? 'ztt_badge--on' : 'ztt_badge--off'}">${item.status === 1 ? '正常' : '禁用'}</span></td>
        <td>${String(item.created_at || '').slice(0, 10)}</td>
        <td>
          <div class="ztt_op">
            <button type="button" data-action="edit" data-id="${item.id}"><i class="fa-solid fa-pen"></i> 编辑</button>
            <button type="button" class="ztt_op-del" data-action="del" data-id="${item.id}"><i class="fa-solid fa-trash"></i> 删除</button>
          </div>
        </td>
      </tr>`).join('');
  }
  ztt_adminPager('ztt_userPager', ztt_usersState.page, ztt_usersState.size, data.total, page => {
    ztt_usersState.page = page;
    ztt_loadUsers();
  });
  tbody.querySelectorAll('button[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      if (btn.dataset.action === 'edit') {
        ztt_openUserModal(data.list.find(item => item.id === id));
      } else {
        ztt_deleteUser(id);
      }
    });
  });
}

// 函数功能：分页加载用户列表
async function ztt_loadUsers() {
  const params = new URLSearchParams({ page: ztt_usersState.page, size: ztt_usersState.size });
  if (ztt_usersState.keyword) params.set('keyword', ztt_usersState.keyword);
  const res = await ztt_request('/admin/users?' + params.toString());
  if (res.code !== 0) return ztt_toast(res.msg || '加载失败', 'error');
  ztt_renderUsers(res.data);
}

// 函数功能：打开新增/编辑用户弹窗
function ztt_openUserModal(item) {
  document.getElementById('ztt_userModalTitle').textContent = item ? '编辑用户' : '新增用户';
  document.getElementById('ztt_userId').value = item ? item.id : '';
  document.getElementById('ztt_userUsername').value = item ? item.username : '';
  document.getElementById('ztt_userUsername').disabled = !!item;
  document.getElementById('ztt_userNickname').value = item ? item.nickname : '';
  document.getElementById('ztt_userPhone').value = item ? item.phone || '' : '';
  document.getElementById('ztt_userEmail').value = item ? item.email || '' : '';
  document.getElementById('ztt_userRole').value = item ? item.role : 'user';
  document.getElementById('ztt_userStatus').value = item ? String(item.status) : '1';
  document.getElementById('ztt_userPassword').value = '';
  ztt_openModal('ztt_userModal');
}

// 函数功能：保存用户（新增或编辑）
async function ztt_saveUser(event) {
  event.preventDefault();
  const id = document.getElementById('ztt_userId').value;
  const password = document.getElementById('ztt_userPassword').value;
  const payload = {
    username: document.getElementById('ztt_userUsername').value.trim(),
    nickname: document.getElementById('ztt_userNickname').value.trim(),
    phone: document.getElementById('ztt_userPhone').value.trim(),
    email: document.getElementById('ztt_userEmail').value.trim(),
    role: document.getElementById('ztt_userRole').value,
    status: Number(document.getElementById('ztt_userStatus').value),
    password
  };
  if (!id && (!/^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(payload.username))) {
    return ztt_toast('用户名需以字母开头，4-20 位', 'error');
  }
  if (!payload.nickname) return ztt_toast('请填写昵称', 'error');
  if (!id && password.length < 6) return ztt_toast('新增用户密码至少 6 位', 'error');
  const btn = document.getElementById('ztt_userSaveBtn');
  btn.disabled = true;
  const res = await ztt_request(id ? '/admin/users/' + id : '/admin/users', {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(payload)
  });
  btn.disabled = false;
  if (res.code !== 0) return ztt_toast(res.msg || '保存失败', 'error');
  ztt_closeModal('ztt_userModal');
  ztt_toast(id ? '用户已更新' : '用户已新增');
  ztt_loadUsers();
}

// 函数功能：删除用户（二次确认）
async function ztt_deleteUser(id) {
  if (!confirm('确定删除该用户吗？内置管理员与当前登录账号不可删除。')) return;
  const res = await ztt_request('/admin/users/' + id, { method: 'DELETE' });
  if (res.code !== 0) return ztt_toast(res.msg || '删除失败', 'error');
  ztt_toast('用户已删除');
  ztt_loadUsers();
}

// 函数功能：用户管理页初始化入口
function ztt_usersInit() {
  if (!ztt_adminInit()) return;
  document.getElementById('ztt_userSearchBtn').addEventListener('click', () => {
    ztt_usersState.keyword = document.getElementById('ztt_userSearch').value.trim();
    ztt_usersState.page = 1;
    ztt_loadUsers();
  });
  document.getElementById('ztt_userAddBtn').addEventListener('click', () => ztt_openUserModal(null));
  document.getElementById('ztt_userForm').addEventListener('submit', ztt_saveUser);
  ztt_loadUsers();
}

document.addEventListener('DOMContentLoaded', ztt_usersInit);
