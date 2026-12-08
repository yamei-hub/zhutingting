/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：前台作品接口路由
 */
const express = require('express');
const router = express.Router();
const { ztt_listWorks, ztt_workDetail, ztt_listCategories } = require('../controllers/ztt_workController');

router.get('/works', ztt_listWorks);
router.get('/works/detail', ztt_workDetail);
router.get('/categories', ztt_listCategories);

module.exports = router;
