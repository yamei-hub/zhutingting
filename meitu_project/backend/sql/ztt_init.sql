-- =============================================================
-- 美图秀秀主题网站 数据库初始化脚本
-- 姓名：朱婷婷 | 学号：24002120525
-- 数据库：ztt_meitu | MySQL 8.0+
-- 说明：本脚本可重复执行（先删表后建表），仅用于本地课程项目
-- =============================================================

CREATE DATABASE IF NOT EXISTS ztt_meitu
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE ztt_meitu;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS ztt_works;
DROP TABLE IF EXISTS ztt_categories;
DROP TABLE IF EXISTS ztt_users;
SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------
-- 1. 用户表
-- -------------------------------------------------------------
CREATE TABLE ztt_users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  username VARCHAR(50) NOT NULL COMMENT '登录账号',
  password VARCHAR(255) NOT NULL COMMENT 'scrypt 加盐哈希密码',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  avatar VARCHAR(255) NOT NULL DEFAULT '/images/ui/ztt_avatar.svg' COMMENT '头像',
  phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1正常 0禁用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_ztt_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- -------------------------------------------------------------
-- 2. 作品分类表
-- -------------------------------------------------------------
CREATE TABLE ztt_categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(100) NOT NULL DEFAULT 'fa-solid fa-wand-magic-sparkles' COMMENT '图标类名',
  sort_no INT NOT NULL DEFAULT 100 COMMENT '排序值，越小越前',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1启用 0停用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_ztt_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='作品分类表';

-- -------------------------------------------------------------
-- 3. 作品表
-- -------------------------------------------------------------
CREATE TABLE ztt_works (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '作品ID',
  title VARCHAR(100) NOT NULL COMMENT '作品标题',
  description VARCHAR(500) NOT NULL COMMENT '一句话简介',
  content TEXT NOT NULL COMMENT '修图思路/详细介绍',
  cover_img VARCHAR(255) NOT NULL COMMENT '封面图路径',
  category_id INT UNSIGNED NOT NULL COMMENT '分类ID',
  author_name VARCHAR(50) NOT NULL COMMENT '作者昵称',
  likes INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  is_featured TINYINT NOT NULL DEFAULT 0 COMMENT '是否精选：1是 0否',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1上架 0下架',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_ztt_works_category (category_id),
  KEY idx_ztt_works_status (status),
  CONSTRAINT fk_ztt_works_category FOREIGN KEY (category_id) REFERENCES ztt_categories (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='作品表';

-- -------------------------------------------------------------
-- 4. 初始化数据：用户（密码均为 ztt123456）
-- -------------------------------------------------------------
INSERT INTO ztt_users (username, password, nickname, avatar, phone, email, role) VALUES
('ztt_admin', 'scrypt$6a3eadf8f678af0e6529baae0b6248ba$8e4146426582f14abf2aba192f16a20cc4dc0bd67786a4bdb12e046e5900a9c96513d18e7c4855679549a05000d4a4b3f73cdac6c21afec03640749ee5f8ae26', '美图管理员', '/images/ui/ztt_avatar.svg', '13800000000', 'admin@ztt-meitu.com', 'admin'),
('ztt_ting', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '婷婷', '/images/ui/ztt_avatar.svg', '13811112222', 'ting@ztt-meitu.com', 'user'),
('ztt_man', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '小满', '/images/ui/ztt_avatar.svg', '13833334444', 'man@ztt-meitu.com', 'user'),
('ztt_lu', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '鹿鹿', '/images/ui/ztt_avatar.svg', '13855556666', 'lu@ztt-meitu.com', 'user'),
('ztt_yu', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '小鱼', '/images/ui/ztt_avatar.svg', '13866667777', 'yu@ztt-meitu.com', 'user'),
('ztt_qi', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '琪琪', '/images/ui/ztt_avatar.svg', '13877778888', 'qi@ztt-meitu.com', 'user'),
('ztt_feng', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '风风', '/images/ui/ztt_avatar.svg', '13888889999', 'feng@ztt-meitu.com', 'user'),
('ztt_chen', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '晨晨', '/images/ui/ztt_avatar.svg', '13899990000', 'chen@ztt-meitu.com', 'user');

-- -------------------------------------------------------------
-- 5. 初始化数据：分类
-- -------------------------------------------------------------
INSERT INTO ztt_categories (name, icon, sort_no, status) VALUES
('人像美容', 'fa-solid fa-user', 10, 1),
('风景调色', 'fa-solid fa-mountain-sun', 20, 1),
('美食滤镜', 'fa-solid fa-mug-hot', 30, 1),
('萌宠日常', 'fa-solid fa-paw', 40, 1),
('拼图模板', 'fa-solid fa-table-cells-large', 50, 1),
('潮流滤镜', 'fa-solid fa-wand-magic-sparkles', 60, 1),
('黑白胶片', 'fa-solid fa-camera-retro', 70, 1),
('证件照', 'fa-solid fa-id-card', 80, 1);

-- -------------------------------------------------------------
-- 6. 初始化数据：作品
-- -------------------------------------------------------------
INSERT INTO ztt_works (title, description, content, cover_img, category_id, author_name, likes, views, is_featured, status) VALUES
('奶油肌人像精修', '三步调出通透奶油肌，保留皮肤质感不假面。',
 '这张写真的重点在于“干净”：先用人像美容里的磨皮保留纹理，强度控制在 35% 左右；再用肤色统一把脸颊泛红压下去；最后叠一层暖调柔光，让高光更通透。\n\n参数参考：磨皮 35、肤色 20、锐化 10、暖色滤镜 25。适合室内自然光人像，室外强光建议降低磨皮强度。',
 '/images/works/ztt_work_01.jpg', 1, '婷婷', 268, 1860, 1, 1),
('复古感古早滤镜', '复古胶片颗粒加暖黄色调，一秒回到千禧年。',
 '先降低整体饱和度 8，再把色温调暖 15、色调偏黄 5；加入 15 的胶片颗粒和轻暗角，最后把对比度压到 -10，复古感更柔和。\n\n参数参考：饱和 -8、暖色 15、颗粒 15、暗角 20。',
 '/images/app/ztt_recipe_04.jpg', 6, '小满', 89000, 1599000, 1, 1),
('草莓蛋糕甜品滤镜', '低饱和奶油粉，甜品照片温柔又高级。',
 '甜品图最怕颜色过艳。先把整体饱和度降低 10，再单独提升红色明度，让草莓更透亮；加一层奶油白滤镜，画面立刻柔和。\n\n建议搭配俯拍构图，留白多一点，高级感会更明显。',
 '/images/works/ztt_work_03.jpg', 3, '鹿鹿', 189, 1420, 0, 1),
('圣诞节涂鸦plog', '圣诞贴纸加手绘涂鸦，把日常照片做成节日 plog。',
 '选择深色背景照片，先叠加雪人、圣诞树与雪花贴纸，再用白色手绘笔刷勾勒边框；标题文字用奶油白花体，整体留白更通透。\n\n参数参考：贴纸 6 个、描边 2px、文字透明度 90%。',
 '/images/app/ztt_recipe_03.jpg', 5, '鹿鹿', 5203, 2553, 1, 1),
('暗调增彩拍照滤镜', '暗调场景提亮增彩，夜景人像也能通透有质感。',
 '夜景最怕又暗又糊。第一步把阴影提亮 30，再用增彩把高光饱和度拉回 15；第二步用暖色滤镜中和黄光；最后轻压高光避免灯牌过曝。\n\n参数参考：阴影 +30、增彩 +15、高光 -18、暖色 10。',
 '/images/app/ztt_recipe_02.jpg', 6, '小满', 153000, 34812000, 1, 1),
('春日花朵柔焦特写', '低对比柔焦，拍出日系杂志的呼吸感。',
 '原片已经很干净，只需要降低对比度 10、提高阴影 12，再叠一层柔光滤镜，花瓣的水珠会变得更梦幻。\n\n注意不要过度锐化，保留柔焦的空气感才是日系的关键。',
 '/images/works/ztt_work_06.jpg', 2, '鹿鹿', 233, 1670, 0, 1),
('6s古早味滤镜', '暖调室内光加轻微磨皮，6 秒拍出古早味氛围感。',
 '先选暖调室内滤镜把色温推暖 20，再打开人像磨皮 25 保留皮肤纹理，最后叠加 6 秒轻微颗粒，古早味瞬间到位。\n\n参数参考：暖色 20、磨皮 25、颗粒 12、暗角 15。适合室内暖光自拍与镜面人像。',
 '/images/app/ztt_recipe_01.jpg', 6, '婷婷', 26800, 49000, 1, 1),
('咖啡馆午后静物', '暖木色调 + 窗边光影，记录慢生活。',
 '静物照片讲究“光的方向”。这张保留窗边的斜射光，只把阴影略微提亮，木桌的纹理就更有层次。\n\n再叠一层低饱和的复古滤镜，降低绿色饱和度，画面会显得安静而有故事感。',
 '/images/works/ztt_work_08.jpg', 3, '小满', 167, 1180, 0, 1);
