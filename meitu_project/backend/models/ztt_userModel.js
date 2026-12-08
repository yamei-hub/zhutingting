/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：用户数据访问层
 */
const { ztt_pool } = require('../config/ztt_db');

// 函数功能：按用户名查询用户（登录用），返回完整记录或 null
async function ztt_findUserByUsername(username) {
  const [rows] = await ztt_pool.query('SELECT * FROM ztt_users WHERE username = ? LIMIT 1', [username]);
  return rows[0] || null;
}

// 函数功能：按 id 查询用户，返回脱敏后的公开信息
async function ztt_findUserById(id) {
  const [rows] = await ztt_pool.query(
    'SELECT id, username, nickname, avatar, phone, email, role, status, created_at FROM ztt_users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

// 函数功能：新增注册用户，返回新用户 id
async function ztt_createUser(data) {
  const [result] = await ztt_pool.query(
    `INSERT INTO ztt_users (username, password, nickname, avatar, phone, email, role, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.username, data.password, data.nickname,
      data.avatar || '/images/ui/ztt_avatar.svg',
      data.phone || null, data.email || null,
      data.role === 'admin' ? 'admin' : 'user',
      data.status === 0 ? 0 : 1
    ]
  );
  return result.insertId;
}

// 函数功能：更新用户资料（昵称、手机、邮箱），返回受影响行数
async function ztt_updateProfile(id, data) {
  const [result] = await ztt_pool.query(
    'UPDATE ztt_users SET nickname = ?, phone = ?, email = ? WHERE id = ?',
    [data.nickname, data.phone || null, data.email || null, id]
  );
  return result.affectedRows;
}

// 函数功能：后台分页查询用户（支持用户名/昵称关键词）
async function ztt_adminFindUsers({ offset, size, keyword }) {
  const where = ['1 = 1'];
  const params = [];
  if (keyword) {
    where.push('(username LIKE ? OR nickname LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const [countRows] = await ztt_pool.query(`SELECT COUNT(*) AS total FROM ztt_users ${whereSql}`, params);
  const [rows] = await ztt_pool.query(
    `SELECT id, username, nickname, phone, email, role, status, created_at
     FROM ztt_users ${whereSql} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  return { total: countRows[0].total, list: rows };
}

// 函数功能：后台编辑用户（可改昵称、手机、邮箱、角色、状态，密码可选），返回受影响行数
async function ztt_adminUpdateUser(id, data) {
  if (data.password) {
    const [result] = await ztt_pool.query(
      `UPDATE ztt_users SET nickname = ?, phone = ?, email = ?, role = ?, status = ?, password = ? WHERE id = ?`,
      [data.nickname, data.phone || null, data.email || null, data.role === 'admin' ? 'admin' : 'user',
        data.status === 0 ? 0 : 1, data.password, id]
    );
    return result.affectedRows;
  }
  const [result] = await ztt_pool.query(
    `UPDATE ztt_users SET nickname = ?, phone = ?, email = ?, role = ?, status = ? WHERE id = ?`,
    [data.nickname, data.phone || null, data.email || null, data.role === 'admin' ? 'admin' : 'user',
      data.status === 0 ? 0 : 1, id]
  );
  return result.affectedRows;
}

// 函数功能：后台删除用户，返回受影响行数
async function ztt_removeUser(id) {
  const [result] = await ztt_pool.query('DELETE FROM ztt_users WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  ztt_findUserByUsername,
  ztt_findUserById,
  ztt_createUser,
  ztt_updateProfile,
  ztt_adminFindUsers,
  ztt_adminUpdateUser,
  ztt_removeUser
};
