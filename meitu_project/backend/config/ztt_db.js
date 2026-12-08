/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：MySQL 连接池配置
 */
const mysql = require('mysql2/promise');

// MySQL 连接池：统一从 .env 读取配置，避免在代码中硬编码密码
const ztt_pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ztt_meitu',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  dateStrings: true
});

// 函数功能：测试数据库连通性，供启动时打印状态使用
async function ztt_testConnection() {
  const conn = await ztt_pool.getConnection();
  await conn.query('SELECT 1');
  conn.release();
}

module.exports = { ztt_pool, ztt_testConnection };
