/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：AI 接口路由
 */
const express = require('express');
const router = express.Router();
const { ztt_aiSuggest } = require('../controllers/ztt_aiController');

router.post('/ai/suggest', ztt_aiSuggest);

module.exports = router;
