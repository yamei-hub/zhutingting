/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 文件：作品相关接口控制器
 */
const { ztt_ok, ztt_fail, ztt_async, ztt_pageParams } = require('../utils/ztt_helpers');
const {
  ztt_findWorks,
  ztt_findWorkById,
  ztt_incWorkViews,
  ztt_findRelated
} = require('../models/ztt_workModel');
const { ztt_findCategories } = require('../models/ztt_categoryModel');

// 函数功能：GET /api/works 分页查询作品列表，支持分类与关键词
const ztt_listWorks = ztt_async(async (req, res) => {
  const { page, size, offset } = ztt_pageParams(req.query);
  const categoryId = req.query.category_id ? Number(req.query.category_id) : null;
  const keyword = (req.query.keyword || '').trim();
  const data = await ztt_findWorks({ offset, size, categoryId, keyword });
  console.log(`[作品列表] page=${page} size=${size} category=${categoryId || 'all'} total=${data.total}`);
  ztt_ok(res, { page, size, total: data.total, list: data.list });
});

// 函数功能：GET /api/works/detail 按 id 查询作品详情并累计浏览量
const ztt_workDetail = ztt_async(async (req, res) => {
  const id = Number(req.query.id);
  if (!id) return ztt_fail(res, 400, '缺少作品 id');
  const work = await ztt_findWorkById(id);
  if (!work) return ztt_fail(res, 404, '作品不存在或已下架');
  await ztt_incWorkViews(id);
  const related = await ztt_findRelated(id, work.category_id);
  ztt_ok(res, { detail: { ...work, views: work.views + 1 }, related });
});

// 函数功能：GET /api/categories 查询前台上架分类
const ztt_listCategories = ztt_async(async (req, res) => {
  const list = await ztt_findCategories();
  ztt_ok(res, { list });
});

module.exports = { ztt_listWorks, ztt_workDetail, ztt_listCategories };
