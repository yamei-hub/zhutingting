/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：后台公共脚本（管理员鉴权、头部信息、弹窗工具）
 */

// 函数功能：后台登录校验，非管理员跳转登录页并携带回跳地址
function ztt_adminGuard() {
  const user = ztt_getUser();
  if (!ztt_getToken() || !user || user.role !== 'admin') {
    ztt_toast('请使用管理员账号登录', 'error');
    setTimeout(() => {
      location.href = '../login.html?redirect=' + encodeURIComponent('admin/index.html');
    }, 700);
    return false;
  }
  return true;
}

// 函数功能：初始化后台头部管理员信息与退出按钮
function ztt_adminInitHeader() {
  const user = ztt_getUser() || {};
  const nameEl = document.getElementById('ztt_adminName');
  if (nameEl) nameEl.textContent = user.nickname || user.username || '管理员';
  const logout = document.getElementById('ztt_adminLogout');
  if (logout) {
    logout.addEventListener('click', () => {
      if (confirm('确定退出后台吗？')) {
        ztt_logout(false);
        location.href = '../login.html';
      }
    });
  }
  const nav = document.body.dataset.page;
  document.querySelectorAll('.ztt_admin-tabs a').forEach(link => {
    link.classList.toggle('active', link.dataset.nav === nav);
  });
}

// 函数功能：打开指定 id 的弹窗
function ztt_openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('show');
}

// 函数功能：关闭指定 id 的弹窗
function ztt_closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}

// 函数功能：初始化弹窗遮罩点击与关闭按钮
function ztt_initModalClose() {
  document.querySelectorAll('.ztt_modal-mask').forEach(mask => {
    mask.addEventListener('click', event => {
      if (event.target === mask) mask.classList.remove('show');
    });
  });
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.closeModal;
      ztt_closeModal(id);
    });
  });
}

// 函数功能：渲染后台分页按钮，回调接收目标页码
function ztt_adminPager(boxId, page, size, total, onGo) {
  const box = document.getElementById(boxId);
  const pages = Math.max(1, Math.ceil(total / size));
  box.innerHTML = `
    <button class="ztt_page-btn" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>上一页</button>
    <span class="ztt_page-tip" style="margin:0 6px">${page} / ${pages}（共 ${total} 条）</span>
    <button class="ztt_page-btn" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>下一页</button>`;
  box.querySelectorAll('button[data-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.page);
      if (target >= 1 && target <= pages && target !== page) onGo(target);
    });
  });
}

// 函数功能：后台页面初始化入口（鉴权 + 头部 + 弹窗）
function ztt_adminInit() {
  if (!ztt_adminGuard()) return false;
  ztt_adminInitHeader();
  ztt_initModalClose();
  return true;
}
