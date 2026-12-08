/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：登录页脚本（校验、密码显隐、登录跳转）
 */

// 函数功能：设置某个字段的错误状态
function ztt_setFieldError(fieldId, hasError) {
  const field = document.getElementById(fieldId);
  if (field) field.classList.toggle('ztt_has-error', hasError);
}

// 函数功能：校验登录表单，返回是否通过
function ztt_checkLoginForm() {
  const username = document.getElementById('ztt_username').value.trim();
  const password = document.getElementById('ztt_password').value.trim();
  const userOk = /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(username);
  const passOk = password.length >= 6 && password.length <= 20;
  ztt_setFieldError('ztt_fieldUsername', !userOk);
  ztt_setFieldError('ztt_fieldPassword', !passOk);
  if (!userOk) ztt_toast('请输入正确的用户名', 'error');
  else if (!passOk) ztt_toast('密码长度需为 6-20 位', 'error');
  return userOk && passOk;
}

// 函数功能：执行登录请求并根据角色跳转页面
async function ztt_doLogin(event) {
  event.preventDefault();
  if (!ztt_checkLoginForm()) return;
  const btn = document.getElementById('ztt_loginBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner ztt_spin"></i> 登录中…';
  const res = await ztt_request('/user/login', {
    method: 'POST',
    body: JSON.stringify({
      username: document.getElementById('ztt_username').value.trim(),
      password: document.getElementById('ztt_password').value.trim()
    })
  });
  if (res.code !== 0) {
    ztt_toast(res.msg || '登录失败', 'error');
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i>登 录';
    return;
  }
  ztt_setLogin(res.data.token, res.data.user);
  ztt_toast('登录成功，正在跳转…');
  const redirect = ztt_getQuery('redirect');
  setTimeout(() => {
    if (redirect) {
      location.href = redirect;
    } else if (res.data.user.role === 'admin') {
      location.href = 'admin/index.html';
    } else {
      location.href = 'profile.html';
    }
  }, 600);
}

// 函数功能：绑定密码显隐切换
function ztt_bindEye() {
  const input = document.getElementById('ztt_password');
  const btn = document.getElementById('ztt_eyeBtn');
  btn.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.innerHTML = `<i class="fa-regular ${show ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
  });
}

// 函数功能：登录页初始化入口
function ztt_loginInit() {
  document.getElementById('ztt_loginForm').addEventListener('submit', ztt_doLogin);
  ztt_bindEye();
  const prefill = ztt_getQuery('username');
  if (prefill) document.getElementById('ztt_username').value = prefill;
}

document.addEventListener('DOMContentLoaded', ztt_loginInit);
