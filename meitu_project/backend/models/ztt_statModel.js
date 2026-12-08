/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：后台统计查询
 */
const { ztt_pool } = require('../config/ztt_db');

// 函数功能：汇总后台仪表盘数据（总量、分类分布、角色分布、近 7 天新增作品）
async function ztt_statOverview() {
  const [[workRow]] = await ztt_pool.query(
    'SELECT COUNT(*) AS total, IFNULL(SUM(views),0) AS views, IFNULL(SUM(likes),0) AS likes FROM ztt_works'
  );
  const [[categoryRow]] = await ztt_pool.query('SELECT COUNT(*) AS total FROM ztt_categories');
  const [[userRow]] = await ztt_pool.query('SELECT COUNT(*) AS total FROM ztt_users');

  const [categoryStat] = await ztt_pool.query(
    `SELECT c.name, COUNT(w.id) AS works, IFNULL(SUM(w.views),0) AS views
     FROM ztt_categories c LEFT JOIN ztt_works w ON w.category_id = c.id
     GROUP BY c.id, c.name ORDER BY c.sort_no ASC`
  );

  const [roleStat] = await ztt_pool.query(
    'SELECT role, COUNT(*) AS total FROM ztt_users GROUP BY role'
  );

  const [recentStat] = await ztt_pool.query(
    `SELECT DATE_FORMAT(created_at, '%m-%d') AS day, COUNT(*) AS total
     FROM ztt_works
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE_FORMAT(created_at, '%m-%d') ORDER BY MIN(created_at) ASC`
  );

  return {
    overview: {
      works: workRow.total,
      views: Number(workRow.views),
      likes: Number(workRow.likes),
      categories: categoryRow.total,
      users: userRow.total
    },
    categoryStat,
    roleStat,
    recentStat
  };
}

module.exports = { ztt_statOverview };
