/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：后台管理接口控制器（作品 / 分类 / 用户 / 统计）
 */
const {
  ztt_ok,
  ztt_fail,
  ztt_async,
  ztt_pageParams,
  ztt_hashPassword
} = require('../utils/ztt_helpers');
const {
  ztt_adminFindWorks,
  ztt_createWork,
  ztt_updateWork,
  ztt_removeWork
} = require('../models/ztt_workModel');
const {
  ztt_adminFindCategories,
  ztt_createCategory,
  ztt_updateCategory,
  ztt_removeCategory
} = require('../models/ztt_categoryModel');
const {
  ztt_adminFindUsers,
  ztt_findUserByUsername,
  ztt_createUser,
  ztt_adminUpdateUser,
  ztt_removeUser
} = require('../models/ztt_userModel');
const { ztt_statOverview } = require('../models/ztt_statModel');

// 函数功能：校验作品表单必填项，返回错误提示或空字符串
function ztt_checkWork(body) {
  if (!body.title || !String(body.title).trim()) return '请填写作品标题';
  if (!body.description || !String(body.description).trim()) return '请填写作品简介';
  if (!body.content || !String(body.content).trim()) return '请填写修图思路';
  if (!body.cover_img || !String(body.cover_img).trim()) return '请填写封面图路径';
  if (!body.category_id) return '请选择作品分类';
  if (!body.author_name || !String(body.author_name).trim()) return '请填写作者昵称';
  return '';
}

// 函数功能：后台作品列表
const ztt_adminWorks = ztt_async(async (req, res) => {
  const { page, size, offset } = ztt_pageParams(req.query);
  const data = await ztt_adminFindWorks({
    offset, size,
    keyword: (req.query.keyword || '').trim(),
    status: req.query.status
  });
  ztt_ok(res, { page, size, total: data.total, list: data.list });
});

// 函数功能：后台新增作品
const ztt_adminWorkCreate = ztt_async(async (req, res) => {
  const msg = ztt_checkWork(req.body || {});
  if (msg) return ztt_fail(res, 400, msg);
  const id = await ztt_createWork({
    ...req.body,
    category_id: Number(req.body.category_id),
    title: String(req.body.title).trim(),
    author_name: String(req.body.author_name).trim()
  });
  console.log(`[后台新增作品] id=${id}`);
  ztt_ok(res, { id }, '作品已新增');
});

// 函数功能：后台编辑作品
const ztt_adminWorkUpdate = ztt_async(async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return ztt_fail(res, 400, '作品 id 不合法');
  const msg = ztt_checkWork(req.body || {});
  if (msg) return ztt_fail(res, 400, msg);
  const rows = await ztt_updateWork(id, { ...req.body, category_id: Number(req.body.category_id) });
  if (!rows) return ztt_fail(res, 404, '作品不存在');
  console.log(`[后台编辑作品] id=${id}`);
  ztt_ok(res, { id }, '作品已更新');
});

// 函数功能：后台删除作品
const ztt_adminWorkRemove = ztt_async(async (req, res) => {
  const id = Number(req.params.id);
  const rows = await ztt_removeWork(id);
  if (!rows) return ztt_fail(res, 404, '作品不存在');
  console.log(`[后台删除作品] id=${id}`);
  ztt_ok(res, { id }, '作品已删除');
});

// 函数功能：后台分类列表
const ztt_adminCategories = ztt_async(async (req, res) => {
  const list = await ztt_adminFindCategories();
  ztt_ok(res, { list });
});

// 函数功能：后台新增分类
const ztt_adminCategoryCreate = ztt_async(async (req, res) => {
  const name = (req.body.name || '').trim();
  if (!name) return ztt_fail(res, 400, '请填写分类名称');
  const id = await ztt_createCategory({ ...req.body, name });
  console.log(`[后台新增分类] id=${id}`);
  ztt_ok(res, { id }, '分类已新增');
});

// 函数功能：后台编辑分类
const ztt_adminCategoryUpdate = ztt_async(async (req, res) => {
  const id = Number(req.params.id);
  const name = (req.body.name || '').trim();
  if (!name) return ztt_fail(res, 400, '请填写分类名称');
  const rows = await ztt_updateCategory(id, { ...req.body, name });
  if (!rows) return ztt_fail(res, 404, '分类不存在');
  console.log(`[后台编辑分类] id=${id}`);
  ztt_ok(res, { id }, '分类已更新');
});

// 函数功能：后台删除分类（分类下有作品时给出业务提示）
const ztt_adminCategoryRemove = ztt_async(async (req, res) => {
  const id = Number(req.params.id);
  await ztt_removeCategory(id);
  console.log(`[后台删除分类] id=${id}`);
  ztt_ok(res, { id }, '分类已删除');
});

// 函数功能：后台用户列表
const ztt_adminUsers = ztt_async(async (req, res) => {
  const { page, size, offset } = ztt_pageParams(req.query);
  const data = await ztt_adminFindUsers({ offset, size, keyword: (req.query.keyword || '').trim() });
  ztt_ok(res, { page, size, total: data.total, list: data.list });
});

// 函数功能：后台新增用户（管理员创建，可指定角色与初始密码）
const ztt_adminUserCreate = ztt_async(async (req, res) => {
  const username = (req.body.username || '').trim();
  const nickname = (req.body.nickname || '').trim();
  const password = (req.body.password || '').trim();
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,19}$/.test(username)) return ztt_fail(res, 400, '用户名格式不正确');
  if (!nickname) return ztt_fail(res, 400, '请填写昵称');
  if (password.length < 6) return ztt_fail(res, 400, '密码至少 6 位');
  if (await ztt_findUserByUsername(username)) return ztt_fail(res, 409, '用户名已存在');
  const id = await ztt_createUser({
    username, nickname, password: ztt_hashPassword(password),
    phone: (req.body.phone || '').trim(), email: (req.body.email || '').trim(),
    role: req.body.role, status: Number(req.body.status)
  });
  console.log(`[后台新增用户] id=${id}`);
  ztt_ok(res, { id }, '用户已新增');
});

// 函数功能：后台编辑用户（密码可选，留空表示不修改）
const ztt_adminUserUpdate = ztt_async(async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return ztt_fail(res, 400, '用户 id 不合法');
  const nickname = (req.body.nickname || '').trim();
  if (!nickname) return ztt_fail(res, 400, '请填写昵称');
  if (id === 1) {
    const role = req.body.role;
    if (role !== 'admin') return ztt_fail(res, 400, '内置管理员角色不可修改');
  }
  const rows = await ztt_adminUpdateUser(id, {
    nickname,
    phone: (req.body.phone || '').trim(),
    email: (req.body.email || '').trim(),
    role: req.body.role,
    status: Number(req.body.status),
    password: req.body.password ? ztt_hashPassword(req.body.password) : ''
  });
  if (!rows) return ztt_fail(res, 404, '用户不存在');
  console.log(`[后台编辑用户] id=${id}`);
  ztt_ok(res, { id }, '用户已更新');
});

// 函数功能：后台删除用户（禁止删除内置管理员与当前登录账号）
const ztt_adminUserRemove = ztt_async(async (req, res) => {
  const id = Number(req.params.id);
  if (id === 1) return ztt_fail(res, 400, '内置管理员不可删除');
  if (id === req.ztt_user.id) return ztt_fail(res, 400, '不能删除当前登录账号');
  const rows = await ztt_removeUser(id);
  if (!rows) return ztt_fail(res, 404, '用户不存在');
  console.log(`[后台删除用户] id=${id}`);
  ztt_ok(res, { id }, '用户已删除');
});

// 函数功能：后台仪表盘统计，返回总量、分类、角色、近 7 天数据
const ztt_adminStat = ztt_async(async (req, res) => {
  const data = await ztt_statOverview();
  ztt_ok(res, data);
});

module.exports = {
  ztt_adminWorks,
  ztt_adminWorkCreate,
  ztt_adminWorkUpdate,
  ztt_adminWorkRemove,
  ztt_adminCategories,
  ztt_adminCategoryCreate,
  ztt_adminCategoryUpdate,
  ztt_adminCategoryRemove,
  ztt_adminUsers,
  ztt_adminUserCreate,
  ztt_adminUserUpdate,
  ztt_adminUserRemove,
  ztt_adminStat
};
