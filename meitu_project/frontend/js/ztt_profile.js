/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 作者：朱婷婷
 * 建立时间：2026-12-19
 * 使用大模型：DeepSeek-V4.1-Flash
 * 文件说明：个人中心「我」页脚本（登录态、资料编辑、我的收藏 localStorage、专属功能入口、VIP、退出登录）
 * 标识：ztt-525
 */

// 当前登录用户缓存
let ztt_profileUser = null;

// 函数功能：根据用户对象渲染头部登录态（未登录显示立即登录 / 登录查看个人主页）
function ztt_profileRenderUser(user) {
  ztt_profileUser = user || null;
  const nameNode = document.getElementById('ztt_profile_name');
  const subNode = document.getElementById('ztt_profile_sub');
  const roleNode = document.getElementById('ztt_profile_role');
  const logoutText = document.getElementById('ztt_profile_logout_text');
  if (!nameNode || !subNode) return;
  if (user) {
    nameNode.textContent = user.nickname || user.username || '美图用户';
    subNode.textContent = '@' + (user.username || 'ztt_user') + ' · 已登录，点击可编辑资料';
    if (roleNode) {
      roleNode.style.display = user.role === 'admin' ? 'inline-block' : 'none';
      roleNode.textContent = '管理员';
    }
    if (logoutText) logoutText.textContent = '退出登录';
  } else {
    nameNode.textContent = '立即登录';
    subNode.textContent = '登录查看个人主页';
    if (roleNode) roleNode.style.display = 'none';
    if (logoutText) logoutText.textContent = '退出登录';
  }
}

// 函数功能：页面加载时读取本地登录态，并向后端拉取最新用户资料
async function ztt_profileLoadUser() {
  const cached = ztt_getUser();
  if (ztt_isLogin() && cached) ztt_profileRenderUser(cached);
  if (!ztt_isLogin()) {
    ztt_profileRenderUser(null);
    return;
  }
  const res = await ztt_request('/user/profile');
  if (res && res.code === 0 && res.data && res.data.user) {
    ztt_profileRenderUser(res.data.user);
    ztt_setLogin(ztt_getToken(), res.data.user);
  } else if (res && res.code === 401) {
    ztt_profileRenderUser(null);
  }
}

// 函数功能：渲染我的收藏（读取 localStorage 的 ztt_fav），支持删除与跳转详情
function ztt_profileRenderFav() {
  const grid = document.getElementById('ztt_profile_fav_grid');
  const count = document.getElementById('ztt_profile_fav_count');
  if (!grid) return;
  const list = ztt_favList();
  if (count) count.textContent = list.length + ' 个';
  if (!list.length) {
    grid.innerHTML = '<div class="ztt_profile-fav-empty" style="grid-column:1 / -1"><i class="fa-regular fa-star"></i>还没有收藏的配方，去图库逛逛吧</div>';
    return;
  }
  grid.innerHTML = list.map(item => {
    const id = Number(item.id);
    const title = ztt_escapeHtml(item.title || '收藏配方');
    const cover = ztt_escapeHtml(item.cover_img || '/images/ui/ztt_placeholder.svg');
    return `
      <a class="ztt_profile-fav-card ztt_reveal ztt_in" href="detail.html?id=${id}" aria-label="查看${title}">
        <img src="${cover}" alt="${title}" loading="lazy" onerror="ztt_imgError(this)">
        <span>${title}</span>
        <button class="ztt_profile-fav-del" type="button" data-ztt-unfav="${id}" data-ztt-title="${title}" data-ztt-cover="${cover}" aria-label="取消收藏${title}">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </a>`;
  }).join('');
}

// 函数功能：绑定收藏卡片的取消收藏按钮（事件委托）
function ztt_profileInitFav() {
  const grid = document.getElementById('ztt_profile_fav_grid');
  if (!grid) return;
  grid.addEventListener('click', event => {
    const del = event.target.closest('[data-ztt-unfav]');
    if (!del) return;
    event.preventDefault();
    event.stopPropagation();
    ztt_favToggle({
      id: Number(del.dataset.zttUnfav),
      title: del.dataset.zttTitle || '',
      cover_img: del.dataset.zttCover || ''
    });
    ztt_profileRenderFav();
    ztt_toast('已取消收藏');
  });
}

// 函数功能：打开编辑资料底部弹层并回填当前用户信息
function ztt_profileOpenSheet() {
  const sheet = document.getElementById('ztt_profile_sheet');
  if (!sheet) return;
  const user = ztt_profileUser || ztt_getUser() || {};
  const nick = document.getElementById('ztt_profile_nickname');
  const phone = document.getElementById('ztt_profile_phone');
  const email = document.getElementById('ztt_profile_email');
  if (nick) nick.value = user.nickname || '';
  if (phone) phone.value = user.phone || '';
  if (email) email.value = user.email || '';
  sheet.classList.add('ztt_profile-sheet--open');
}

// 函数功能：关闭编辑资料底部弹层
function ztt_profileCloseSheet() {
  const sheet = document.getElementById('ztt_profile_sheet');
  if (sheet) sheet.classList.remove('ztt_profile-sheet--open');
}

// 函数功能：保存资料（校验昵称/手机号/邮箱后调用 PUT /api/user/profile）
async function ztt_profileSave() {
  const nick = (document.getElementById('ztt_profile_nickname').value || '').trim();
  const phone = (document.getElementById('ztt_profile_phone').value || '').trim();
  const email = (document.getElementById('ztt_profile_email').value || '').trim();
  if (nick.length < 1 || nick.length > 20) {
    ztt_toast('昵称长度需为 1-20 个字符', 'error');
    return;
  }
  if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
    ztt_toast('请输入正确的 11 位手机号', 'error');
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    ztt_toast('请输入正确的邮箱地址', 'error');
    return;
  }
  const btn = document.getElementById('ztt_profile_save_btn');
  if (btn) btn.disabled = true;
  const res = await ztt_request('/user/profile', {
    method: 'PUT',
    body: JSON.stringify({ nickname: nick, phone: phone, email: email })
  });
  if (btn) btn.disabled = false;
  if (!res || res.code !== 0) {
    ztt_toast((res && res.msg) || '资料保存失败', 'error');
    return;
  }
  const user = res.data && res.data.user ? res.data.user : Object.assign({}, ztt_profileUser, { nickname: nick, phone: phone, email: email });
  ztt_setLogin(ztt_getToken(), user);
  ztt_profileRenderUser(user);
  ztt_profileCloseSheet();
  ztt_toast('资料已更新');
}

// 函数功能：跳转到收藏区块并给出轻提示
function ztt_profileScrollFav() {
  const anchor = document.getElementById('ztt_profile_fav_anchor');
  if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
  ztt_toast('已定位到我的收藏');
}

// 函数功能：统一处理“任务列表 / 钱包 / 专属工具 / 更多服务”等功能入口点击
function ztt_profileHandleAction(act) {
  const mapGo = {
    material: 'list.html?tab=material',
    draft: 'editor.html',
    recipe: 'list.html',
    trial: 'design.html',
    fix: 'editor.html',
    idphoto: 'editor.html?tool=idphoto',
    design: 'design.html?prompt=' + encodeURIComponent('帮我设计一张简约高级的宣传海报'),
    ai: 'design.html?prompt=' + encodeURIComponent('帮我生成一套冬日氛围感 AI 写真'),
    about: 'about.html'
  };
  const mapToast = {
    task: '任务列表：今日暂无新任务，去完成一次修图吧',
    message: '消息：暂无新消息',
    log: '修图日志：本周已记录 3 条作品',
    theater: '免费剧场即将上线，敬请期待',
    birthday: '生日月可领取粉钻体验券一张',
    zodiac: '今日运势：适合拍一组冬日写真 ✨',
    wallet: '我的钱包余额：¥0.00（课程演示）',
    help: '帮助与反馈：可在「关于」页查看说明，或联系 ztt_ting'
  };
  if (act === 'fav' || act === 'myfav') return ztt_profileScrollFav();
  if (act === 'edit') {
    if (!ztt_isLogin()) {
      location.href = 'login.html?redirect=' + encodeURIComponent('profile.html');
      return;
    }
    return ztt_profileOpenSheet();
  }
  if (act === 'admin') {
    const user = ztt_profileUser || ztt_getUser();
    if (user && user.role === 'admin') {
      location.href = 'admin/index.html';
    } else {
      ztt_toast('仅管理员可进入后台管理', 'error');
    }
    return;
  }
  if (act === 'logout') {
    if (!ztt_isLogin()) {
      ztt_toast('当前未登录，无需退出');
      return;
    }
    ztt_logout(false);
    ztt_profileRenderUser(null);
    ztt_toast('已退出登录');
    return;
  }
  if (mapGo[act]) {
    location.href = mapGo[act];
    return;
  }
  if (mapToast[act]) ztt_toast(mapToast[act]);
}

// 函数功能：绑定用户信息行、快捷入口、专属宫格、VIP 卡片与编辑弹层事件
function ztt_profileInitEvents() {
  const userRow = document.getElementById('ztt_profile_user');
  if (userRow) {
    const ztt_open = () => {
      if (ztt_isLogin()) ztt_profileOpenSheet();
      else location.href = 'login.html?redirect=' + encodeURIComponent('profile.html');
    };
    userRow.addEventListener('click', ztt_open);
    userRow.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        ztt_open();
      }
    });
  }

  document.querySelectorAll('[data-ztt-profile-act]').forEach(btn => {
    btn.addEventListener('click', () => ztt_profileHandleAction(btn.dataset.zttProfileAct));
  });

  const scan = document.getElementById('ztt_profile_scan');
  if (scan) scan.addEventListener('click', () => ztt_toast('扫一扫：课程演示暂未接入相机权限'));
  const setting = document.getElementById('ztt_profile_setting');
  if (setting) setting.addEventListener('click', () => ztt_toast('设置：已开启深色模式与消息提醒'));

  const vipBtn = document.getElementById('ztt_profile_vip_btn');
  if (vipBtn) vipBtn.addEventListener('click', () => ztt_toast('已领取粉钻 VIP 立减 ¥20 优惠券'));
  const vipStrip = document.getElementById('ztt_profile_vip_strip');
  if (vipStrip) vipStrip.addEventListener('click', () => ztt_toast('开年卡即赠定制 AI 冰箱贴，先到先得！'));

  const close = document.getElementById('ztt_profile_sheet_close');
  if (close) close.addEventListener('click', ztt_profileCloseSheet);
  const sheet = document.getElementById('ztt_profile_sheet');
  if (sheet) {
    sheet.addEventListener('click', event => {
      if (event.target === sheet) ztt_profileCloseSheet();
    });
  }
  const save = document.getElementById('ztt_profile_save_btn');
  if (save) save.addEventListener('click', ztt_profileSave);
}

// 函数功能：个人中心脚本入口
function ztt_profileBoot() {
  ztt_profileInitEvents();
  ztt_profileInitFav();
  ztt_profileRenderFav();
  ztt_profileLoadUser();
  ztt_initTilt('.ztt_tilt');
}

document.addEventListener('DOMContentLoaded', ztt_profileBoot);
