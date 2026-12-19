/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：用户注册、登录、个人资料接口控制器
 */
const { ztt_ok, ztt_fail, ztt_async, ztt_hashPassword, ztt_verifyPassword } = require('../utils/ztt_helpers');
const { ztt_isDbReady } = require('../config/ztt_db');
const {
  ztt_findUserByUsername,
  ztt_findUserById,
  ztt_createUser,
  ztt_updateProfile
} = require('../models/ztt_userModel');
const { ztt_signToken } = require('../middleware/ztt_auth');

// 函数功能：校验用户名、密码、昵称的基本格式，非法时返回错误提示
function ztt_checkRegister(body) {
  const username = (body.username || '').trim();
  const password = (body.password || '').trim();
  const nickname = (body.nickname || '').trim();
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(username)) {
    return '用户名需以字母开头，4-20 位字母、数字或下划线';
  }
  if (password.length < 6 || password.length > 20) {
    return '密码长度需为 6-20 位';
  }
  if (nickname.length < 1 || nickname.length > 20) {
    return '昵称长度需为 1-20 个字符';
  }
  return '';
}

// 函数功能：POST /api/user/register 注册新用户，密码加密后入库
const ztt_register = ztt_async(async (req, res) => {
  const msg = ztt_checkRegister(req.body || {});
  if (msg) return ztt_fail(res, 400, msg);

  const username = req.body.username.trim();

  if (!ztt_isDbReady()) {
    // mock 模式下模拟注册成功，返回虚拟 id 与 token
    const mockUser = {
      id: 100,
      username,
      nickname: req.body.nickname.trim(),
      avatar: '',
      role: 'user',
      status: 1
    };
    const token = ztt_signToken(mockUser);
    console.log(`[注册·mock] username=${username}`);
    return ztt_ok(res, { id: mockUser.id, username, token, user: mockUser }, '注册成功，请登录');
  }

  const exists = await ztt_findUserByUsername(username);
  if (exists) return ztt_fail(res, 409, '该用户名已被注册');

  const id = await ztt_createUser({
    username,
    password: ztt_hashPassword(req.body.password.trim()),
    nickname: req.body.nickname.trim(),
    phone: (req.body.phone || '').trim(),
    email: (req.body.email || '').trim()
  });
  console.log(`[注册成功] id=${id} username=${username}`);
  ztt_ok(res, { id, username }, '注册成功，请登录');
});

// 函数功能：POST /api/user/login 校验账号密码并签发 token
const ztt_login = ztt_async(async (req, res) => {
  const username = (req.body.username || '').trim();
  const password = (req.body.password || '').trim();
  if (!username || !password) return ztt_fail(res, 400, '请输入用户名和密码');

  if (!ztt_isDbReady()) {
    // mock 模式下直接放行，返回虚拟用户与 token
    const mockUser = {
      id: 1,
      username,
      nickname: username === 'admin' ? '管理员' : '我的昵称',
      avatar: '',
      role: username === 'admin' ? 'admin' : 'user',
      status: 1
    };
    const token = ztt_signToken(mockUser);
    console.log(`[登录·mock] username=${username}`);
    return ztt_ok(res, {
      token,
      user: { id: mockUser.id, username: mockUser.username, nickname: mockUser.nickname, avatar: mockUser.avatar, role: mockUser.role }
    }, '登录成功');
  }

  const user = await ztt_findUserByUsername(username);
  if (!user || !ztt_verifyPassword(password, user.password)) {
    return ztt_fail(res, 401, '用户名或密码错误');
  }
  if (user.status === 0) return ztt_fail(res, 403, '账号已被禁用，请联系管理员');

  const token = ztt_signToken(user);
  console.log(`[登录成功] id=${user.id} username=${user.username} role=${user.role}`);
  ztt_ok(res, {
    token,
    user: { id: user.id, username: user.username, nickname: user.nickname, avatar: user.avatar, role: user.role }
  }, '登录成功');
});

// 函数功能：GET /api/user/profile 查询当前登录用户资料
const ztt_profile = ztt_async(async (req, res) => {
  if (!ztt_isDbReady()) {
    return ztt_ok(res, { user: { id: req.ztt_user.id, username: req.ztt_user.username, nickname: req.ztt_user.nickname, avatar: '', role: req.ztt_user.role } });
  }
  const user = await ztt_findUserById(req.ztt_user.id);
  if (!user) return ztt_fail(res, 404, '用户不存在');
  ztt_ok(res, { user });
});

// 函数功能：PUT /api/user/profile 修改当前用户昵称、手机号、邮箱
const ztt_updateMe = ztt_async(async (req, res) => {
  const nickname = (req.body.nickname || '').trim();
  if (nickname.length < 1 || nickname.length > 20) return ztt_fail(res, 400, '昵称长度需为 1-20 个字符');

  if (!ztt_isDbReady()) {
    console.log(`[资料更新·mock] id=${req.ztt_user.id}`);
    return ztt_ok(res, { user: { ...req.ztt_user, nickname } }, '资料已更新');
  }

  await ztt_updateProfile(req.ztt_user.id, {
    nickname,
    phone: (req.body.phone || '').trim(),
    email: (req.body.email || '').trim()
  });
  const user = await ztt_findUserById(req.ztt_user.id);
  console.log(`[资料更新] id=${req.ztt_user.id}`);
  ztt_ok(res, { user }, '资料已更新');
});

module.exports = { ztt_register, ztt_login, ztt_profile, ztt_updateMe };
