/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：分类数据访问层
 */
const { ztt_pool } = require('../config/ztt_db');

// 函数功能：查询前台上架分类列表，按排序值升序
async function ztt_findCategories() {
  const [rows] = await ztt_pool.query(
    'SELECT id, name, icon, sort_no FROM ztt_categories WHERE status = 1 ORDER BY sort_no ASC, id ASC'
  );
  return rows;
}

// 函数功能：后台查询全部分类（含停用），并统计每个分类下的作品数量
async function ztt_adminFindCategories() {
  const [rows] = await ztt_pool.query(
    `SELECT c.id, c.name, c.icon, c.sort_no, c.status, c.created_at,
       (SELECT COUNT(*) FROM ztt_works w WHERE w.category_id = c.id) AS work_count
     FROM ztt_categories c ORDER BY c.sort_no ASC, c.id ASC`
  );
  return rows;
}

// 函数功能：后台新增分类，返回新分类 id
async function ztt_createCategory(data) {
  const [result] = await ztt_pool.query(
    'INSERT INTO ztt_categories (name, icon, sort_no, status) VALUES (?, ?, ?, ?)',
    [data.name, data.icon || 'fa-solid fa-wand-magic-sparkles', data.sort_no || 100, data.status === 0 ? 0 : 1]
  );
  return result.insertId;
}

// 函数功能：后台编辑分类，返回受影响行数
async function ztt_updateCategory(id, data) {
  const [result] = await ztt_pool.query(
    'UPDATE ztt_categories SET name = ?, icon = ?, sort_no = ?, status = ? WHERE id = ?',
    [data.name, data.icon || 'fa-solid fa-wand-magic-sparkles', data.sort_no || 100, data.status === 0 ? 0 : 1, id]
  );
  return result.affectedRows;
}

// 函数功能：后台删除分类，若分类下仍有作品则抛出业务错误
async function ztt_removeCategory(id) {
  const [rows] = await ztt_pool.query('SELECT COUNT(*) AS total FROM ztt_works WHERE category_id = ?', [id]);
  if (rows[0].total > 0) {
    const err = new Error('该分类下仍有作品，请先移出或删除作品');
    err.ztt_biz = true;
    throw err;
  }
  const [result] = await ztt_pool.query('DELETE FROM ztt_categories WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  ztt_findCategories,
  ztt_adminFindCategories,
  ztt_createCategory,
  ztt_updateCategory,
  ztt_removeCategory
};
