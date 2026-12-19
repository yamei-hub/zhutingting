/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 作者：朱婷婷
 * 建立时间：2026-12-19
 * 使用大模型：DeepSeek-V4.1-Flash
 * 文件说明：登录页脚本（短信用验证码校验与倒计时、密码登录切换、真实登录接口、协议弹层、注册入口）
 * 标识：ztt-525
 */

// 登录页状态：是否同意协议、短信倒计时定时器、当前登录模式
const ZTT_LOGIN_STATE = {
  agreed: true,
  timer: null,
  mode: 'sms'
};

// 函数功能：校验中国大陆 11 位手机号格式
function ztt_loginIsPhone(phone) {
  return /^1[3-9]\d{9}$/.test(String(phone || '').trim());
}

// 函数功能：根据手机号输入是否合法，切换“获取短信验证码”按钮的禁用与高亮状态
function ztt_loginSyncPhone() {
  const input = document.getElementById('ztt_login_phone');
  const btn = document.getElementById('ztt_login_sms_btn');
  if (!input || !btn) return;
  input.value = input.value.replace(/\D/g, '').slice(0, 11);
  const ok = ztt_loginIsPhone(input.value);
  if (ZTT_LOGIN_STATE.timer) return;
  btn.disabled = !ok;
  btn.classList.toggle('ztt_login-primary--ready', ok);
}

// 函数功能：启动 60 秒短信验证码倒计时（演示环境不真实发送短信）
function ztt_loginStartCountdown() {
  const btn = document.getElementById('ztt_login_sms_btn');
  if (!btn) return;
  let left = 60;
  btn.disabled = true;
  btn.classList.remove('ztt_login-primary--ready');
  btn.textContent = '重新获取 (' + left + 's)';
  ZTT_LOGIN_STATE.timer = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearInterval(ZTT_LOGIN_STATE.timer);
      ZTT_LOGIN_STATE.timer = null;
      btn.textContent = '获取短信验证码';
      ztt_loginSyncPhone();
      return;
    }
    btn.textContent = '重新获取 (' + left + 's)';
  }, 1000);
}

// 函数功能：处理“获取短信验证码”点击，校验协议与手机号后开始倒计时
function ztt_loginSendSms() {
  const phone = (document.getElementById('ztt_login_phone').value || '').trim();
  if (!ZTT_LOGIN_STATE.agreed) {
    ztt_toast('请先阅读并同意用户协议、个人信息保护政策', 'error');
    return;
  }
  if (!ztt_loginIsPhone(phone)) {
    ztt_toast('请输入正确的 11 位手机号码', 'error');
    const field = document.getElementById('ztt_login_phone_field');
    if (field) {
      field.classList.remove('ztt_login-shake');
      void field.offsetWidth;
      field.classList.add('ztt_login-shake');
    }
    return;
  }
  ztt_toast('验证码已发送（演示环境未接入短信，请使用密码登录）');
  ztt_loginStartCountdown();
}

// 函数功能：在“短信验证码登录”与“密码登录”两个面板之间切换
function ztt_loginSwitchMode(mode) {
  const sms = document.getElementById('ztt_login_sms_panel');
  const pwd = document.getElementById('ztt_login_pwd_panel');
  const title = document.getElementById('ztt_login_title');
  if (!sms || !pwd) return;
  ZTT_LOGIN_STATE.mode = mode === 'pwd' ? 'pwd' : 'sms';
  const isPwd = ZTT_LOGIN_STATE.mode === 'pwd';
  sms.hidden = isPwd;
  pwd.hidden = !isPwd;
  if (title) title.textContent = isPwd ? '密码登录' : '短信验证码登录';
  if (isPwd) {
    const u = document.getElementById('ztt_login_username');
    if (u) setTimeout(() => u.focus(), 180);
  }
}

// 函数功能：校验协议勾选并调用 POST /api/user/login 完成密码登录
async function ztt_loginSubmit() {
  const username = (document.getElementById('ztt_login_username').value || '').trim();
  const password = (document.getElementById('ztt_login_password').value || '').trim();
  const btn = document.getElementById('ztt_login_submit');
  if (!ZTT_LOGIN_STATE.agreed) {
    ztt_toast('请先勾选同意用户协议后再登录', 'error');
    return;
  }
  if (!username) {
    ztt_toast('请输入登录账号', 'error');
    document.getElementById('ztt_login_username').focus();
    return;
  }
  if (!password) {
    ztt_toast('请输入登录密码', 'error');
    document.getElementById('ztt_login_password').focus();
    return;
  }
  if (btn) {
    btn.disabled = true;
    btn.textContent = '登录中…';
  }
  const res = await ztt_request('/user/login', {
    method: 'POST',
    body: JSON.stringify({ username: username, password: password })
  });
  if (btn) {
    btn.disabled = false;
    btn.textContent = '登录';
  }
  if (!res || res.code !== 0 || !res.data || !res.data.token) {
    ztt_toast((res && res.msg) || '登录失败，请检查账号或密码', 'error');
    const field = document.getElementById('ztt_login_pass_field');
    if (field) {
      field.classList.remove('ztt_login-shake');
      void field.offsetWidth;
      field.classList.add('ztt_login-shake');
    }
    return;
  }
  ztt_setLogin(res.data.token, res.data.user);
  ztt_toast('登录成功，欢迎回来 ' + (res.data.user.nickname || username));
  const redirect = ztt_getQuery('redirect');
  const target = redirect && redirect.indexOf('://') < 0 ? decodeURIComponent(redirect) : 'profile.html';
  setTimeout(() => { location.href = target; }, 620);
}

// 函数功能：切换密码输入框的明文/密文显示与眼睛图标
function ztt_loginToggleEye() {
  const input = document.getElementById('ztt_login_password');
  const eye = document.querySelector('#ztt_login_eye i');
  if (!input || !eye) return;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  eye.className = show ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
}

// 函数功能：打开指定弹层（更多登录方式 / 协议说明）
function ztt_loginOpenSheet(id) {
  const sheet = document.getElementById(id);
  if (sheet) sheet.classList.add('ztt_login-sheet--open');
}

// 函数功能：关闭全部登录弹层
function ztt_loginCloseSheets() {
  document.querySelectorAll('.ztt_login-sheet').forEach(sheet => sheet.classList.remove('ztt_login-sheet--open'));
}

// 函数功能：展示用户协议、个人信息保护政策、账号规则的本地说明内容
function ztt_loginShowDoc(name) {
  const map = {
    '用户协议': [
      '欢迎使用美图秀秀主题网站（高级网页设计 I 三级项目，作者：朱婷婷 24002120525）。',
      '本页面仅用于课程作业演示，提供图片美化配方浏览、收藏与在线滤镜体验等功能。',
      '使用本页面即表示你同意遵守课程演示规范，不将演示数据用于商业用途。'
    ],
    '个人信息保护政策': [
      '我们仅在你主动登录时保存账号、昵称与 Token 到浏览器本地（localStorage）。',
      '登录密码在后端使用 Node.js crypto.scrypt 加盐哈希存储，不会以明文形式保存。',
      '收藏与搜索历史仅保存在你的浏览器本地，可随时清除浏览器数据移除。'
    ],
    '账号规则': [
      '请使用课程提供的演示账号（ztt_ting）或自行注册新账号登录。',
      '请勿在公共设备上保存登录状态，演示结束后可到「我」页面退出登录。',
      '管理员账号仅用于后台作品、分类、用户管理演示。'
    ]
  };
  const title = document.getElementById('ztt_login_doc_title');
  const body = document.getElementById('ztt_login_doc_body');
  if (title) title.textContent = name;
  if (body) {
    body.innerHTML = (map[name] || ['暂无说明']).map(text => '<p>' + ztt_escapeHtml(text) + '</p>').join('');
  }
  ztt_loginOpenSheet('ztt_login_doc_sheet');
}

// 函数功能：绑定登录页所有按钮、输入框、弹层与键盘事件
function ztt_loginInitEvents() {
  const phone = document.getElementById('ztt_login_phone');
  if (phone) {
    phone.addEventListener('input', ztt_loginSyncPhone);
    phone.addEventListener('keydown', event => {
      if (event.key === 'Enter') ztt_loginSendSms();
    });
  }
  const smsBtn = document.getElementById('ztt_login_sms_btn');
  if (smsBtn) smsBtn.addEventListener('click', ztt_loginSendSms);

  const toPwd = document.getElementById('ztt_login_to_pwd');
  if (toPwd) toPwd.addEventListener('click', () => ztt_loginSwitchMode('pwd'));
  const toSms = document.getElementById('ztt_login_to_sms');
  if (toSms) toSms.addEventListener('click', () => ztt_loginSwitchMode('sms'));

  const eye = document.getElementById('ztt_login_eye');
  if (eye) eye.addEventListener('click', ztt_loginToggleEye);
  const submit = document.getElementById('ztt_login_submit');
  if (submit) submit.addEventListener('click', ztt_loginSubmit);

  ['ztt_login_username', 'ztt_login_password'].forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') ztt_loginSubmit();
    });
  });

  const check = document.getElementById('ztt_login_check');
  if (check) {
    check.addEventListener('click', () => {
      ZTT_LOGIN_STATE.agreed = !ZTT_LOGIN_STATE.agreed;
      check.classList.toggle('ztt_login-check--on', ZTT_LOGIN_STATE.agreed);
      check.setAttribute('aria-checked', ZTT_LOGIN_STATE.agreed ? 'true' : 'false');
    });
  }

  const back = document.getElementById('ztt_login_back');
  if (back) {
    back.addEventListener('click', () => {
      if (document.referrer && history.length > 1) history.back();
      else location.href = 'index.html';
    });
  }
  const help = document.getElementById('ztt_login_help');
  if (help) help.addEventListener('click', () => ztt_toast('收不到验证码？请检查手机号，或点击「密码登录」'));
  const area = document.getElementById('ztt_login_area');
  if (area) area.addEventListener('click', () => ztt_toast('当前地区：中国大陆 +86'));
  const unusable = document.getElementById('ztt_login_unusable');
  if (unusable) unusable.addEventListener('click', () => ztt_toast('手机号不可用？请尝试密码登录或注册新账号'));

  const more = document.getElementById('ztt_login_more');
  if (more) more.addEventListener('click', () => ztt_loginOpenSheet('ztt_login_more_sheet'));
  const sheetPwd = document.getElementById('ztt_login_sheet_pwd');
  if (sheetPwd) {
    sheetPwd.addEventListener('click', () => {
      ztt_loginCloseSheets();
      ztt_loginSwitchMode('pwd');
    });
  }

  document.querySelectorAll('[data-ztt-sheet-close]').forEach(btn => btn.addEventListener('click', ztt_loginCloseSheets));
  document.querySelectorAll('.ztt_login-sheet').forEach(sheet => {
    sheet.addEventListener('click', event => {
      if (event.target === sheet) ztt_loginCloseSheets();
    });
  });
  document.querySelectorAll('[data-ztt-doc]').forEach(btn => {
    btn.addEventListener('click', () => ztt_loginShowDoc(btn.dataset.zttDoc));
  });
  document.querySelectorAll('[data-ztt-sheet-demo]').forEach(btn => {
    btn.addEventListener('click', () => {
      ztt_loginCloseSheets();
      ztt_toast(btn.dataset.zttSheetDemo + '为课程演示占位，请使用密码登录');
    });
  });
}

// 函数功能：登录页脚本入口
function ztt_loginBoot() {
  ztt_loginInitEvents();
  ztt_loginSyncPhone();
}

document.addEventListener('DOMContentLoaded', ztt_loginBoot);
