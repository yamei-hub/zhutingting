/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：作品数据访问层
 */
const { ztt_pool } = require('../config/ztt_db');

const ZTT_WORK_FIELDS = `w.id, w.title, w.description, w.cover_img, w.category_id,
  w.author_name, w.likes, w.views, w.is_featured, w.status, w.created_at, c.name AS category_name`;

// 函数功能：按条件查询上架作品列表（分页 + 分类 + 关键词），返回总数与列表
async function ztt_findWorks({ offset, size, categoryId, keyword }) {
  const where = ['w.status = 1'];
  const params = [];
  if (categoryId) {
    where.push('w.category_id = ?');
    params.push(categoryId);
  }
  if (keyword) {
    where.push('(w.title LIKE ? OR w.description LIKE ? OR w.author_name LIKE ?)');
    const like = `%${keyword}%`;
    params.push(like, like, like);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const [countRows] = await ztt_pool.query(`SELECT COUNT(*) AS total FROM ztt_works w ${whereSql}`, params);
  const [rows] = await ztt_pool.query(
    `SELECT ${ZTT_WORK_FIELDS} FROM ztt_works w
     JOIN ztt_categories c ON c.id = w.category_id
     ${whereSql}
     ORDER BY w.is_featured DESC, w.id DESC
     LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  return { total: countRows[0].total, list: rows };
}

// 函数功能：按 id 查询作品详情（含分类名与修图思路），不存在返回 null
async function ztt_findWorkById(id) {
  const [rows] = await ztt_pool.query(
    `SELECT ${ZTT_WORK_FIELDS}, w.content FROM ztt_works w
     JOIN ztt_categories c ON c.id = w.category_id
     WHERE w.id = ? AND w.status = 1 LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

// 函数功能：增加作品浏览量
async function ztt_incWorkViews(id) {
  await ztt_pool.query('UPDATE ztt_works SET views = views + 1 WHERE id = ?', [id]);
}

// 函数功能：查询同分类的相关推荐作品（排除当前作品，最多 4 条）
async function ztt_findRelated(id, categoryId) {
  const [rows] = await ztt_pool.query(
    `SELECT ${ZTT_WORK_FIELDS} FROM ztt_works w
     JOIN ztt_categories c ON c.id = w.category_id
     WHERE w.status = 1 AND w.category_id = ? AND w.id <> ?
     ORDER BY w.is_featured DESC, w.views DESC LIMIT 4`,
    [categoryId, id]
  );
  return rows;
}

// 函数功能：后台作品列表（含下架数据，支持关键词与状态筛选）
async function ztt_adminFindWorks({ offset, size, keyword, status }) {
  const where = ['1 = 1'];
  const params = [];
  if (keyword) {
    where.push('(w.title LIKE ? OR w.author_name LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`);
  }
  if (status === '0' || status === '1') {
    where.push('w.status = ?');
    params.push(Number(status));
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const [countRows] = await ztt_pool.query(`SELECT COUNT(*) AS total FROM ztt_works w ${whereSql}`, params);
  const [rows] = await ztt_pool.query(
    `SELECT ${ZTT_WORK_FIELDS} FROM ztt_works w
     JOIN ztt_categories c ON c.id = w.category_id
     ${whereSql} ORDER BY w.id DESC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  return { total: countRows[0].total, list: rows };
}

// 函数功能：后台新增作品，返回新作品 id
async function ztt_createWork(data) {
  const [result] = await ztt_pool.query(
    `INSERT INTO ztt_works
     (title, description, content, cover_img, category_id, author_name, likes, views, is_featured, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.title, data.description, data.content, data.cover_img,
      data.category_id, data.author_name, data.likes || 0, data.views || 0,
      data.is_featured ? 1 : 0, data.status === 0 ? 0 : 1
    ]
  );
  return result.insertId;
}

// 函数功能：后台编辑作品，返回受影响行数
async function ztt_updateWork(id, data) {
  const [result] = await ztt_pool.query(
    `UPDATE ztt_works SET title = ?, description = ?, content = ?, cover_img = ?,
     category_id = ?, author_name = ?, is_featured = ?, status = ? WHERE id = ?`,
    [
      data.title, data.description, data.content, data.cover_img,
      data.category_id, data.author_name, data.is_featured ? 1 : 0,
      data.status === 0 ? 0 : 1, id
    ]
  );
  return result.affectedRows;
}

// 函数功能：后台删除作品，返回受影响行数
async function ztt_removeWork(id) {
  const [result] = await ztt_pool.query('DELETE FROM ztt_works WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  ztt_findWorks,
  ztt_findWorkById,
  ztt_incWorkViews,
  ztt_findRelated,
  ztt_adminFindWorks,
  ztt_createWork,
  ztt_updateWork,
  ztt_removeWork
};
