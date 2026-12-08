/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：后台管理接口路由（统一管理员鉴权）
 */
const express = require('express');
const router = express.Router();
const c = require('../controllers/ztt_adminController');
const { ztt_requireAdmin } = require('../middleware/ztt_auth');

router.use('/admin', ztt_requireAdmin);

router.get('/admin/stat/overview', c.ztt_adminStat);

router.get('/admin/works', c.ztt_adminWorks);
router.post('/admin/works', c.ztt_adminWorkCreate);
router.put('/admin/works/:id', c.ztt_adminWorkUpdate);
router.delete('/admin/works/:id', c.ztt_adminWorkRemove);

router.get('/admin/categories', c.ztt_adminCategories);
router.post('/admin/categories', c.ztt_adminCategoryCreate);
router.put('/admin/categories/:id', c.ztt_adminCategoryUpdate);
router.delete('/admin/categories/:id', c.ztt_adminCategoryRemove);

router.get('/admin/users', c.ztt_adminUsers);
router.post('/admin/users', c.ztt_adminUserCreate);
router.put('/admin/users/:id', c.ztt_adminUserUpdate);
router.delete('/admin/users/:id', c.ztt_adminUserRemove);

module.exports = router;
