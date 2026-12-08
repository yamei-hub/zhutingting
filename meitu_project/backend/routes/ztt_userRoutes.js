/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：用户接口路由
 */
const express = require('express');
const router = express.Router();
const { ztt_register, ztt_login, ztt_profile, ztt_updateMe } = require('../controllers/ztt_userController');
const { ztt_requireAuth } = require('../middleware/ztt_auth');

router.post('/user/register', ztt_register);
router.post('/user/login', ztt_login);
router.get('/user/profile', ztt_requireAuth, ztt_profile);
router.put('/user/profile', ztt_requireAuth, ztt_updateMe);

module.exports = router;
