/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：登录鉴权中间件（token 签发、校验、管理员校验）
 */
const jwt = require('jsonwebtoken');

// 函数功能：为登录用户签发 token，有效期 7 天
function ztt_signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role, nickname: user.nickname },
    process.env.JWT_SECRET || 'ztt_meitu_secret',
    { expiresIn: '7d' }
  );
}

// 函数功能：从请求头解析 Bearer token 并返回用户信息，失败返回 null
function ztt_parseToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(header.slice(7), process.env.JWT_SECRET || 'ztt_meitu_secret');
  } catch (err) {
    return null;
  }
}

// 函数功能：登录校验中间件，未携带有效 token 时返回 401
function ztt_requireAuth(req, res, next) {
  const user = ztt_parseToken(req);
  if (!user) {
    return res.json({ code: 401, msg: '登录已过期，请重新登录', data: null });
  }
  req.ztt_user = user;
  next();
}

// 函数功能：管理员校验中间件，非 admin 角色返回 403
function ztt_requireAdmin(req, res, next) {
  const user = ztt_parseToken(req);
  if (!user) {
    return res.json({ code: 401, msg: '登录已过期，请重新登录', data: null });
  }
  if (user.role !== 'admin') {
    return res.json({ code: 403, msg: '无后台访问权限', data: null });
  }
  req.ztt_user = user;
  next();
}

module.exports = { ztt_signToken, ztt_parseToken, ztt_requireAuth, ztt_requireAdmin };
