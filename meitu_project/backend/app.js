/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：Express 服务入口（静态资源 + API + 错误处理）
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { ztt_pool, ztt_testConnection, ztt_testCustomConnection } = require('./config/ztt_db');

const app = express();
const PORT = Number(process.env.PORT) || 8525;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// 静态资源：直接托管 frontend 目录，页面与后端同源
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 健康检查：同时验证数据库连通性
app.get('/api/health', async (req, res) => {
  try {
    await ztt_pool.query('SELECT 1');
    res.json({ code: 0, msg: '服务正常', data: { port: PORT, db: 'connected' } });
  } catch (err) {
    res.json({ code: 500, msg: '数据库连接失败', data: { error: err.message } });
  }
});

// 数据库连接测试（database.html 验收页）：用前端传入的凭据尝试连接，成功返回版本，失败返回错误
app.post('/api/db/test-connection', async (req, res) => {
  try {
    const result = await ztt_testCustomConnection(req.body || {});
    res.json({ code: 0, msg: '数据库连接成功', data: result });
  } catch (err) {
    res.json({ code: 500, msg: '数据库连接失败：' + (err.message || err), data: { connected: false } });
  }
});

app.use('/api', require('./routes/ztt_workRoutes'));
app.use('/api', require('./routes/ztt_userRoutes'));
app.use('/api', require('./routes/ztt_adminRoutes'));
app.use('/api', require('./routes/ztt_aiRoutes'));

// 接口 404
app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 全局错误处理：业务错误返回可读提示，其余返回 500
app.use((err, req, res, next) => {
  console.error('[服务异常]', err.message);
  if (err.ztt_biz) {
    return res.json({ code: 400, msg: err.message, data: null });
  }
  if (err.code === 'ER_DUP_ENTRY') {
    return res.json({ code: 409, msg: '名称或账号已存在，请更换后重试', data: null });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.json({ code: 400, msg: '该数据仍被其他数据引用，暂时无法删除', data: null });
  }
  res.status(500).json({ code: 500, msg: '服务器内部错误：' + err.message, data: null });
});

// 函数功能：启动 HTTP 服务并检测 MySQL 连接
async function ztt_start() {
  try {
    await ztt_testConnection();
    console.log('✅ MySQL 连接成功：' + (process.env.DB_NAME || 'ztt_meitu'));
  } catch (err) {
    console.error('❌ MySQL 连接失败：' + err.message);
    console.error('   请检查 backend/.env 中的数据库配置，并确认 MySQL 服务已启动。');
  }
  app.listen(PORT, () => {
    console.log('✅ 美图秀秀项目已启动：http://localhost:' + PORT + '/index.html');
    console.log('✅ 后台入口：http://localhost:' + PORT + '/admin/index.html');
  });
}

ztt_start();
