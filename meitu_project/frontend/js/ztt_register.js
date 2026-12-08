/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：注册页脚本（正则校验、密码强度、注册请求）
 */

// 函数功能：根据密码字符类型计算强度等级（0-3）并更新强度条
function ztt_updateStrength(password) {
  const box = document.getElementById('ztt_strength');
  let level = 0;
  if (password.length >= 6) level += 1;
  if (/[a-zA-Z]/.test(password) && /\d/.test(password)) level += 1;
  if (/[^a-zA-Z0-9]/.test(password) && password.length >= 8) level += 1;
  box.className = 'ztt_strength' + (level ? ' ztt_level-' + level : '');
}

// 函数功能：校验注册表单所有字段，返回是否通过
function ztt_checkRegisterForm() {
  const username = document.getElementById('ztt_regUsername').value.trim();
  const nickname = document.getElementById('ztt_regNickname').value.trim();
  const phone = document.getElementById('ztt_regPhone').value.trim();
  const password = document.getElementById('ztt_regPassword').value;
  const confirm = document.getElementById('ztt_regConfirm').value;

  const checks = {
    user: /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(username),
    nick: nickname.length >= 1 && nickname.length <= 20,
    phone: !phone || /^1[3-9]\d{9}$/.test(phone),
    pass: password.length >= 6 && password.length <= 20,
    confirm: confirm === password && confirm.length > 0
  };
  document.getElementById('ztt_fieldRegUsername').classList.toggle('ztt_has-error', !checks.user);
  document.getElementById('ztt_fieldNickname').classList.toggle('ztt_has-error', !checks.nick);
  document.getElementById('ztt_fieldPhone').classList.toggle('ztt_has-error', !checks.phone);
  document.getElementById('ztt_fieldRegPassword').classList.toggle('ztt_has-error', !checks.pass);
  document.getElementById('ztt_fieldConfirm').classList.toggle('ztt_has-error', !checks.confirm);

  if (!checks.user) ztt_toast('用户名格式不正确', 'error');
  else if (!checks.nick) ztt_toast('请填写 1-20 个字符的昵称', 'error');
  else if (!checks.phone) ztt_toast('手机号格式不正确', 'error');
  else if (!checks.pass) ztt_toast('密码长度需为 6-20 位', 'error');
  else if (!checks.confirm) ztt_toast('两次输入的密码不一致', 'error');
  return Object.values(checks).every(Boolean);
}

// 函数功能：提交注册请求，成功后跳转登录页并带入用户名
async function ztt_doRegister(event) {
  event.preventDefault();
  if (!ztt_checkRegisterForm()) return;
  const btn = document.getElementById('ztt_registerBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner ztt_spin"></i> 注册中…';
  const res = await ztt_request('/user/register', {
    method: 'POST',
    body: JSON.stringify({
      username: document.getElementById('ztt_regUsername').value.trim(),
      nickname: document.getElementById('ztt_regNickname').value.trim(),
      phone: document.getElementById('ztt_regPhone').value.trim(),
      password: document.getElementById('ztt_regPassword').value
    })
  });
  if (res.code !== 0) {
    ztt_toast(res.msg || '注册失败', 'error');
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-user-plus"></i>注 册';
    return;
  }
  ztt_toast('注册成功，正在前往登录…');
  setTimeout(() => {
    location.href = 'login.html?username=' + encodeURIComponent(document.getElementById('ztt_regUsername').value.trim());
  }, 800);
}

// 函数功能：绑定密码强度与显隐交互
function ztt_bindRegisterInputs() {
  const pass = document.getElementById('ztt_regPassword');
  pass.addEventListener('input', () => ztt_updateStrength(pass.value));
  document.getElementById('ztt_regEyeBtn').addEventListener('click', () => {
    const show = pass.type === 'password';
    pass.type = show ? 'text' : 'password';
    document.getElementById('ztt_regEyeBtn').innerHTML = `<i class="fa-regular ${show ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
  });
}

// 函数功能：注册页初始化入口
function ztt_registerInit() {
  document.getElementById('ztt_registerForm').addEventListener('submit', ztt_doRegister);
  ztt_bindRegisterInputs();
}

document.addEventListener('DOMContentLoaded', ztt_registerInit);
