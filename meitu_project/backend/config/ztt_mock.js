/**
 * 姓名：朱婷婷 | 学号：24002120525
 * 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
 * 文件：无 MySQL 时的内置 mock 数据（用于公网部署降级）
 */

const ztt_mockCategories = [
  { id: 1, name: '人像美容', icon: 'fa-user', sort: 1, count: 128 },
  { id: 2, name: '风景调色', icon: 'fa-mountain-sun', sort: 2, count: 96 },
  { id: 3, name: '美食滤镜', icon: 'fa-bowl-rice', sort: 3, count: 75 },
  { id: 4, name: '萌宠日常', icon: 'fa-cat', sort: 4, count: 58 },
  { id: 5, name: '拼图模板', icon: 'fa-border-all', sort: 5, count: 110 },
  { id: 6, name: '潮流滤镜', icon: 'fa-wand-magic-sparkles', sort: 6, count: 88 }
];

const ztt_mockWorks = [
  { id: 7, title: '6s古早味滤镜', description: '暖调室内光加轻微磨皮，6 秒拍出古早味氛围感。', cover_img: '/images/app/ztt_recipe_01.jpg', category_id: 6, author_name: '婷婷', likes: 26800, views: 49000, is_featured: 1, category_name: '潮流滤镜', created_at: '2026-12-04 14:37:55' },
  { id: 5, title: '暗调增彩拍照滤镜', description: '暗调场景提亮增彩，夜景人像也能通透有质感。', cover_img: '/images/app/ztt_recipe_02.jpg', category_id: 6, author_name: '小满', likes: 153000, views: 34812000, is_featured: 1, category_name: '潮流滤镜', created_at: '2026-12-04 14:37:55' },
  { id: 4, title: '圣诞节涂鸦plog', description: '圣诞贴纸加手绘涂鸦，把日常照片做成节日 plog。', cover_img: '/images/app/ztt_recipe_03.jpg', category_id: 5, author_name: '鹿鹿', likes: 5203, views: 2553, is_featured: 1, category_name: '拼图模板', created_at: '2026-12-04 14:37:55' },
  { id: 2, title: '复古感古早滤镜', description: '复古胶片颗粒加暖黄色调，一秒回到千禧年。', cover_img: '/images/app/ztt_recipe_04.jpg', category_id: 6, author_name: '小满', likes: 89000, views: 1599000, is_featured: 1, category_name: '潮流滤镜', created_at: '2026-12-04 14:37:55' },
  { id: 1, title: '奶油肌人像精修', description: '三步调出通透奶油肌，保留皮肤质感不假面。', cover_img: '/images/works/ztt_work_01.jpg', category_id: 1, author_name: '婷婷', likes: 268, views: 1866, is_featured: 1, category_name: '人像美容', created_at: '2026-12-04 14:37:55' },
  { id: 3, title: '日系胶片旅行拼图', description: '5 图 3 模板，手机一键套出杂志感。', cover_img: '/images/works/ztt_work_03.jpg', category_id: 5, author_name: '阿杰', likes: 389, views: 2910, is_featured: 0, category_name: '拼图模板', created_at: '2026-12-04 14:37:55' },
  { id: 6, title: '咖啡店暖光奶油滤镜', description: '柔焦 + 暖黄 + 暗角，ins 博主出片公式。', cover_img: '/images/works/ztt_work_06.jpg', category_id: 3, author_name: '婷婷', likes: 298, views: 2100, is_featured: 0, category_name: '美食滤镜', created_at: '2026-12-04 14:37:55' },
  { id: 8, title: '证件照一键换底色', description: '红/蓝/白底自动裁切，1 秒合格证件照。', cover_img: '/images/works/ztt_work_08.jpg', category_id: 5, author_name: '小满', likes: 156, views: 980, is_featured: 0, category_name: '拼图模板', created_at: '2026-12-05 09:20:00' }
];

// 函数功能：分页过滤 mock 作品，支持分类和关键词
function ztt_mockFilterWorks({ offset, size, categoryId, keyword }) {
  let list = ztt_mockWorks.slice();
  if (categoryId) list = list.filter(w => w.category_id === categoryId);
  if (keyword) {
    const kw = keyword.toLowerCase();
    list = list.filter(w =>
      w.title.toLowerCase().indexOf(kw) >= 0 ||
      (w.description || '').toLowerCase().indexOf(kw) >= 0 ||
      (w.category_name || '').toLowerCase().indexOf(kw) >= 0
    );
  }
  return {
    total: list.length,
    list: list.slice(offset, offset + size)
  };
}

// 函数功能：按 id 获取 mock 作品详情
function ztt_mockWorkById(id) {
  return ztt_mockWorks.find(w => w.id === Number(id)) || null;
}

// 函数功能：获取 mock 相关推荐（同分类不同 id）
function ztt_mockRelated(id, categoryId) {
  return ztt_mockWorks.filter(w => w.id !== Number(id) && w.category_id === Number(categoryId)).slice(0, 4);
}

module.exports = {
  ztt_mockCategories,
  ztt_mockWorks,
  ztt_mockFilterWorks,
  ztt_mockWorkById,
  ztt_mockRelated
};
