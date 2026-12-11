/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：MySQL 连接池配置
 */
const mysql = require('mysql2/promise');

// 函数功能：读取布尔型环境变量，默认为 true（启用数据库）
function ztt_envBool(name, def = true) {
  const v = process.env[name];
  if (v === undefined || v === '') return def;
  return !['0', 'false', 'off', 'no'].includes(String(v).toLowerCase());
}

// 数据库可用标志：可通过环境变量 DB_DISABLED=1 强制关闭（公网部署时自动降级 mock）
let ztt_dbEnabled = ztt_envBool('DB_ENABLED', true);
let ztt_dbOk = false;

// MySQL 连接池：统一从 .env 读取配置，避免在代码中硬编码密码
const ztt_pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ztt_meitu',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  dateStrings: true,
  // MySQL 8/9 默认 caching_sha2_password，非 TLS 连接需允许获取服务器公钥才能通过密码校验
  allowPublicKeyRetrieval: true,
  // 远程托管数据库（如 TiDB Cloud）强制走 TLS：设置 DB_SSL=true 时启用证书校验
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined
});

// 函数功能：测试数据库连通性，供启动时打印状态使用
async function ztt_testConnection() {
  if (!ztt_dbEnabled) {
    console.log('[数据库] 已通过 DB_ENABLED 关闭，走 mock 数据');
    ztt_dbOk = false;
    return false;
  }
  try {
    const conn = await ztt_pool.getConnection();
    await conn.query('SELECT 1');
    conn.release();
    ztt_dbOk = true;
    return true;
  } catch (err) {
    console.warn('[数据库] 连接失败，走 mock 数据：' + err.message);
    ztt_dbOk = false;
    return false;
  }
}

// 函数功能：判断数据库当前是否可用，供 controller 按需降级
function ztt_isDbReady() {
  return ztt_dbEnabled && ztt_dbOk;
}

// 函数功能：用前端传入的自定义凭据测试 MySQL 连通性（用于 database.html 验收页），成功返回版本号，失败抛出错误
async function ztt_testCustomConnection(cfg) {
  const conn = await mysql.createConnection({
    host: (cfg && cfg.host) || 'localhost',
    port: Number((cfg && cfg.port) || 3306),
    user: (cfg && cfg.user) || '',
    password: (cfg && cfg.password) || '',
    database: (cfg && cfg.database) || '',
    charset: 'utf8mb4',
    // MySQL 8 默认 caching_sha2_password，需允许获取服务器公钥才能正确校验密码（本机验收页，安全可接受）
    allowPublicKeyRetrieval: true
  });
  try {
    const [rows] = await conn.query('SELECT VERSION() AS version');
    return { connected: true, version: rows[0].version };
  } finally {
    await conn.end();
  }
}

module.exports = { ztt_pool, ztt_testConnection, ztt_isDbReady, ztt_testCustomConnection };
