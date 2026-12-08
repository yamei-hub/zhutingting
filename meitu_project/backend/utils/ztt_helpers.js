/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：通用工具函数（统一响应、分页、密码哈希）
 */
const crypto = require('crypto');

// 函数功能：统一成功响应，格式为 { code:0, msg, data }
function ztt_ok(res, data = {}, msg = '操作成功') {
  res.json({ code: 0, msg, data });
}

// 函数功能：统一失败响应，code 非 0，msg 为错误提示
function ztt_fail(res, code = 500, msg = '服务器开小差了') {
  res.json({ code, msg, data: null });
}

// 函数功能：包装异步控制器，自动捕获异常并交给全局错误处理
function ztt_async(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

// 函数功能：解析分页参数，返回安全的 page、size 与 offset
function ztt_pageParams(query) {
  let page = parseInt(query.page, 10);
  let size = parseInt(query.size, 10);
  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(size) || size < 1) size = 6;
  if (size > 50) size = 50;
  return { page, size, offset: (page - 1) * size };
}

// 函数功能：使用 scrypt 生成带随机盐的密码哈希，格式 scrypt$salt$hash
function ztt_hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(plain), salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

// 函数功能：校验明文密码与数据库哈希是否一致，返回布尔值
function ztt_verifyPassword(plain, stored) {
  if (typeof stored !== 'string') return false;
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const salt = parts[1];
  const hash = parts[2];
  const calc = crypto.scryptSync(String(plain), salt, 64).toString('hex');
  const a = Buffer.from(calc, 'hex');
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = {
  ztt_ok,
  ztt_fail,
  ztt_async,
  ztt_pageParams,
  ztt_hashPassword,
  ztt_verifyPassword
};
