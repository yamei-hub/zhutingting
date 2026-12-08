/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：个人中心脚本（登录拦截、资料加载与修改、收藏渲染、退出）
 */

let ztt_profileUser = null;

// 函数功能：渲染我的收藏网格
function ztt_renderFav() {
  const list = ztt_favList();
  const grid = document.getElementById('ztt_favGrid');
  document.getElementById('ztt_favCount').textContent = list.length;
  if (!list.length) {
    grid.innerHTML = `<div class="ztt_empty" style="grid-column:1/-1">
      <img src="images/ui/ztt_empty.svg" alt="暂无收藏">
      还没有收藏，去模板库逛逛吧
      <p style="margin-top:10px"><a class="ztt_btn ztt_btn--sm" href="list.html">去逛逛</a></p>
    </div>`;
    return;
  }
  grid.innerHTML = list.map(item => `
    <a class="ztt_card" href="detail.html?id=${item.id}">
      <div class="ztt_card-cover">
        <img src="${ztt_escapeHtml(item.cover_img)}" alt="${ztt_escapeHtml(item.title)}" onerror="this.onerror=null;this.src='/images/ui/ztt_placeholder.svg'">
      </div>
      <div class="ztt_card-body">
        <h3 class="ztt_card-title">${ztt_escapeHtml(item.title)}</h3>
        <div class="ztt_card-meta">
          <span><i class="fa-solid fa-heart"></i>已收藏</span>
          <span>${ztt_escapeHtml(item.category_name || '')}</span>
        </div>
      </div>
    </a>`).join('');
}

// 函数功能：渲染用户资料到页面
function ztt_renderProfile(user) {
  ztt_profileUser = user;
  document.getElementById('ztt_profileName').textContent = user.nickname;
  document.getElementById('ztt_profileSub').textContent = '@' + user.username + ' · ' + String(user.created_at || '').slice(0, 10) + ' 加入';
  document.getElementById('ztt_profileRole').textContent = user.role === 'admin' ? '管理员' : '用户';
  document.getElementById('ztt_roleText').textContent = user.role === 'admin' ? '管理员' : '普通用户';
  const days = Math.max(1, Math.ceil((Date.now() - new Date(String(user.created_at).replace(/-/g, '/')).getTime()) / 86400000));
  document.getElementById('ztt_joinDays').textContent = days;
  document.getElementById('ztt_adminEntry').style.display = user.role === 'admin' ? 'flex' : 'none';
  document.getElementById('ztt_editNickname').value = user.nickname || '';
  document.getElementById('ztt_editPhone').value = user.phone || '';
  document.getElementById('ztt_editEmail').value = user.email || '';
}

// 函数功能：加载当前登录用户资料，未登录则跳转登录页
async function ztt_loadProfile() {
  if (!ztt_isLogin()) {
    location.href = 'login.html?redirect=profile.html';
    return;
  }
  const res = await ztt_request('/user/profile');
  if (res.code !== 0) {
    ztt_toast(res.msg || '请重新登录', 'error');
    setTimeout(() => ztt_logout(), 800);
    return;
  }
  localStorage.setItem('ztt_user', JSON.stringify(res.data.user));
  ztt_renderProfile(res.data.user);
}

// 函数功能：保存修改后的个人资料
async function ztt_saveProfile(event) {
  event.preventDefault();
  const nickname = document.getElementById('ztt_editNickname').value.trim();
  const phone = document.getElementById('ztt_editPhone').value.trim();
  const email = document.getElementById('ztt_editEmail').value.trim();
  if (!nickname) return ztt_toast('昵称不能为空', 'error');
  if (phone && !/^1[3-9]\d{9}$/.test(phone)) return ztt_toast('手机号格式不正确', 'error');
  if (email && !/^[\w.-]+@[\w-]+\.[\w.]+$/.test(email)) return ztt_toast('邮箱格式不正确', 'error');
  const btn = document.getElementById('ztt_saveBtn');
  btn.disabled = true;
  btn.textContent = '保存中…';
  const res = await ztt_request('/user/profile', {
    method: 'PUT',
    body: JSON.stringify({ nickname, phone, email })
  });
  btn.disabled = false;
  btn.textContent = '保存修改';
  if (res.code !== 0) return ztt_toast(res.msg || '保存失败', 'error');
  localStorage.setItem('ztt_user', JSON.stringify(res.data.user));
  ztt_renderProfile(res.data.user);
  document.getElementById('ztt_editPanel').classList.add('ztt_hidden');
  ztt_toast('资料已更新');
}

// 函数功能：绑定个人中心交互事件
function ztt_bindProfileEvents() {
  document.getElementById('ztt_editBtn').addEventListener('click', () => {
    document.getElementById('ztt_editPanel').classList.toggle('ztt_hidden');
  });
  document.getElementById('ztt_cancelBtn').addEventListener('click', () => {
    document.getElementById('ztt_editPanel').classList.add('ztt_hidden');
  });
  document.getElementById('ztt_profileForm').addEventListener('submit', ztt_saveProfile);
  document.getElementById('ztt_logoutBtn').addEventListener('click', () => {
    if (confirm('确定要退出登录吗？')) {
      ztt_logout();
    }
  });
}

// 函数功能：个人中心初始化入口
function ztt_profileInit() {
  ztt_renderFav();
  ztt_bindProfileEvents();
  ztt_loadProfile();
}

document.addEventListener('DOMContentLoaded', ztt_profileInit);
