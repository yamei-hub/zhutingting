# 数据库文档（ztt_database.md）

> 项目：美图秀秀主题网站 · 高级网页设计I 三级项目
> 作者：朱婷婷（24002120525）
> 数据库：MySQL 9.0 · 库名 `ztt_meitu` · 字符集 `utf8mb4`
> 完整可执行脚本：[backend/sql/ztt_init.sql](sql/ztt_init.sql)（复制到新机器执行即可完整重建数据库）

## 一、重建步骤

1. 启动 MySQL 服务。
2. 执行建库脚本（任选一种）：
   - 命令行：`mysql -uroot -p < backend/sql/ztt_init.sql`
   - Navicat / MySQL Workbench 打开 `backend/sql/ztt_init.sql` 后运行。
3. 确认 `backend/.env` 中 `DB_NAME=ztt_meitu`、`DB_USER`、`DB_PASSWORD` 与本机一致。
4. 启动后端：`cd backend && npm install && npm start`，访问 `http://localhost:8525/api/health` 看到 `db: connected` 即成功。

脚本可重复执行：会先 `DROP TABLE`（作品 → 分类 → 用户）再重新建表与写入数据。

## 二、数据表结构

### 1. ztt_users 用户表

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INT UNSIGNED | PK, AUTO_INCREMENT | 用户 ID |
| username | VARCHAR(50) | UNIQUE, NOT NULL | 登录账号 |
| password | VARCHAR(255) | NOT NULL | scrypt 加盐哈希（格式 `scrypt$salt$hash`） |
| nickname | VARCHAR(50) | NOT NULL | 昵称 |
| avatar | VARCHAR(255) | 默认头像 | 头像路径 |
| phone | VARCHAR(20) | NULL | 手机号 |
| email | VARCHAR(100) | NULL | 邮箱 |
| role | ENUM('user','admin') | 默认 user | 角色 |
| status | TINYINT | 默认 1 | 1 正常 / 0 禁用 |
| created_at | DATETIME | 默认当前时间 | 注册时间 |

### 2. ztt_categories 分类表

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INT UNSIGNED | PK, AUTO_INCREMENT | 分类 ID |
| name | VARCHAR(50) | UNIQUE, NOT NULL | 分类名称 |
| icon | VARCHAR(100) | 默认魔法棒 | Font Awesome 图标类名 |
| sort_no | INT | 默认 100 | 排序值，越小越靠前 |
| status | TINYINT | 默认 1 | 1 启用 / 0 停用 |
| created_at | DATETIME | 默认当前时间 | 创建时间 |

### 3. ztt_works 作品表

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INT UNSIGNED | PK, AUTO_INCREMENT | 作品 ID |
| title | VARCHAR(100) | NOT NULL | 标题 |
| description | VARCHAR(500) | NOT NULL | 一句话简介 |
| content | TEXT | NOT NULL | 修图思路（详情页展示） |
| cover_img | VARCHAR(255) | NOT NULL | 封面图路径 |
| category_id | INT UNSIGNED | FK → ztt_categories.id | 分类 |
| author_name | VARCHAR(50) | NOT NULL | 作者昵称 |
| likes | INT UNSIGNED | 默认 0 | 点赞数 |
| views | INT UNSIGNED | 默认 0 | 浏览量 |
| is_featured | TINYINT | 默认 0 | 1 精选 / 0 普通 |
| status | TINYINT | 默认 1 | 1 上架 / 0 下架 |
| created_at | DATETIME | 默认当前时间 | 创建时间 |
| updated_at | DATETIME | 自动更新 | 更新时间 |

索引：`idx_ztt_works_category(category_id)`、`idx_ztt_works_status(status)`。

## 三、初始化数据

### 用户（密码均为 `ztt123456`）

| 用户名 | 昵称 | 角色 | 说明 |
|---|---|---|---|
| ztt_admin | 美图管理员 | admin | 后台演示账号 |
| ztt_ting | 婷婷 | user | 普通用户 |
| ztt_man | 小满 | user | 普通用户 |
| ztt_lu | 鹿鹿 | user | 普通用户 |

> 密码哈希使用 Node.js `crypto.scryptSync(密码, 随机盐, 64)` 生成，登录时用 `timingSafeEqual` 比对；数据库中不保存明文。

### 分类

人像美容、风景调色、美食滤镜、萌宠日常、拼图模板、潮流滤镜（共 6 个）。

### 作品

共 8 条，覆盖 6 个分类，封面位于 `frontend/images/works/ztt_work_01.jpg` ~ `ztt_work_08.jpg`，包含标题、简介、修图思路、作者、点赞、浏览、精选、上架状态。

## 四、核心 SQL（与 ztt_init.sql 一致）

```sql
CREATE DATABASE IF NOT EXISTS ztt_meitu DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE ztt_meitu;

CREATE TABLE ztt_users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  username VARCHAR(50) NOT NULL COMMENT '登录账号',
  password VARCHAR(255) NOT NULL COMMENT 'scrypt 加盐哈希密码',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  avatar VARCHAR(255) NOT NULL DEFAULT '/images/ui/ztt_avatar.svg' COMMENT '头像',
  phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_ztt_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

CREATE TABLE ztt_categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(100) NOT NULL DEFAULT 'fa-solid fa-wand-magic-sparkles' COMMENT '图标类名',
  sort_no INT NOT NULL DEFAULT 100 COMMENT '排序值',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_ztt_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='作品分类表';

CREATE TABLE ztt_works (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '作品ID',
  title VARCHAR(100) NOT NULL COMMENT '作品标题',
  description VARCHAR(500) NOT NULL COMMENT '一句话简介',
  content TEXT NOT NULL COMMENT '修图思路',
  cover_img VARCHAR(255) NOT NULL COMMENT '封面图路径',
  category_id INT UNSIGNED NOT NULL COMMENT '分类ID',
  author_name VARCHAR(50) NOT NULL COMMENT '作者昵称',
  likes INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  is_featured TINYINT NOT NULL DEFAULT 0 COMMENT '是否精选',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '上架状态',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_ztt_works_category (category_id),
  KEY idx_ztt_works_status (status),
  CONSTRAINT fk_ztt_works_category FOREIGN KEY (category_id) REFERENCES ztt_categories (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='作品表';
```

> 完整的建表 + 初始化 INSERT 语句请直接执行 `backend/sql/ztt_init.sql`，该文件是本项目数据库的权威来源。

## 五、变更记录

- 2026-12-04 14:40 初版：创建 ztt_users、ztt_categories、ztt_works 三张表；写入 4 个用户、6 个分类、8 条作品；执行成功并验证前后端接口可读。
- 2026-12-09 补足测试数据至每表不少于 8 条（依据《三级项目实验指导书》与全栈课程"每表至少 8 条有意义测试数据"要求）。新增 SQL 如下（已同步写入 `backend/sql/ztt_init.sql`，该文件为权威可执行脚本）：

```sql
-- ztt_users 新增 4 条（密码均为 ztt123456，复用同一 scrypt 哈希）
INSERT INTO ztt_users (username, password, nickname, avatar, phone, email, role) VALUES
('ztt_yu',   'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '小鱼', '/images/ui/ztt_avatar.svg', '13866667777', 'yu@ztt-meitu.com',   'user'),
('ztt_qi',   'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '琪琪', '/images/ui/ztt_avatar.svg', '13877778888', 'qi@ztt-meitu.com',   'user'),
('ztt_feng', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '风风', '/images/ui/ztt_avatar.svg', '13888889999', 'feng@ztt-meitu.com', 'user'),
('ztt_chen', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '晨晨', '/images/ui/ztt_avatar.svg', '13899990000', 'chen@ztt-meitu.com', 'user');

-- ztt_categories 新增 2 条
INSERT INTO ztt_categories (name, icon, sort_no, status) VALUES
('黑白胶片', 'fa-solid fa-camera-retro', 70, 1),
('证件照',   'fa-solid fa-id-card',      80, 1);
```

> 至此三张表测试数据均为 8 条：ztt_users 8、ztt_categories 8、ztt_works 8，满足每表 ≥8 条要求。完整重建请直接执行 `backend/sql/ztt_init.sql`。

## 六、数据现状与完整初始化数据（2026-12-09 补充）

> 本节按《三级项目实验指导书》"建表 SQL 按执行顺序记录、每表含测试数据、仅凭文档可重建"要求补齐。上文第三节为初版（4 用户 / 6 分类）记录，以本节为当前准确数据。

当前数据量：用户 8 条、分类 8 条、作品 8 条，与后台仪表盘截图一致。

执行顺序：建库 → 建表（用户 → 分类 → 作品）→ 写入用户 → 写入分类 → 写入作品。

完整可执行脚本以 `backend/sql/ztt_init.sql` 为准；以下为该文件中的全部初始化数据语句。

```sql
-- 4. 初始化数据：用户（密码均为 ztt123456，scrypt 加盐哈希）
INSERT INTO ztt_users (username, password, nickname, avatar, phone, email, role) VALUES
('ztt_admin', 'scrypt$6a3eadf8f678af0e6529baae0b6248ba$8e4146426582f14abf2aba192f16a20cc4dc0bd67786a4bdb12e046e5900a9c96513d18e7c4855679549a05000d4a4b3f73cdac6c21afec03640749ee5f8ae26', '美图管理员', '/images/ui/ztt_avatar.svg', '13800000000', 'admin@ztt-meitu.com', 'admin'),
('ztt_ting', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '婷婷', '/images/ui/ztt_avatar.svg', '13811112222', 'ting@ztt-meitu.com', 'user'),
('ztt_man', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '小满', '/images/ui/ztt_avatar.svg', '13833334444', 'man@ztt-meitu.com', 'user'),
('ztt_lu', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '鹿鹿', '/images/ui/ztt_avatar.svg', '13855556666', 'lu@ztt-meitu.com', 'user'),
('ztt_yu', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '小鱼', '/images/ui/ztt_avatar.svg', '13866667777', 'yu@ztt-meitu.com', 'user'),
('ztt_qi', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '琪琪', '/images/ui/ztt_avatar.svg', '13877778888', 'qi@ztt-meitu.com', 'user'),
('ztt_feng', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '风风', '/images/ui/ztt_avatar.svg', '13888889999', 'feng@ztt-meitu.com', 'user'),
('ztt_chen', 'scrypt$67502f9a2689f7dd57579eb1f0c0e830$3a82bd16985b5bf0be3ef2b5e905523a6650bf3c07d9b9740085355be1b05d43e367e614a930dd65f88673119dd461f5c65f6633689ca5c119aa021751728248', '晨晨', '/images/ui/ztt_avatar.svg', '13899990000', 'chen@ztt-meitu.com', 'user');

-- 5. 初始化数据：分类（8 条）
INSERT INTO ztt_categories (name, icon, sort_no, status) VALUES
('人像美容', 'fa-solid fa-user', 10, 1),
('风景调色', 'fa-solid fa-mountain-sun', 20, 1),
('美食滤镜', 'fa-solid fa-mug-hot', 30, 1),
('萌宠日常', 'fa-solid fa-paw', 40, 1),
('拼图模板', 'fa-solid fa-table-cells-large', 50, 1),
('潮流滤镜', 'fa-solid fa-wand-magic-sparkles', 60, 1),
('黑白胶片', 'fa-solid fa-camera-retro', 70, 1),
('证件照', 'fa-solid fa-id-card', 80, 1);

-- 6. 初始化数据：作品（8 条，覆盖人像美容、风景调色、美食滤镜、萌宠日常、潮流滤镜）
INSERT INTO ztt_works (title, description, content, cover_img, category_id, author_name, likes, views, is_featured, status) VALUES
('奶油肌人像精修', '三步调出通透奶油肌，保留皮肤质感不假面。', '先用人像美容磨皮保留纹理，强度约 35%；肤色统一压制泛红；最后叠暖调柔光。参数：磨皮 35、肤色 20、锐化 10、暖色滤镜 25。', '/images/works/ztt_work_01.jpg', 1, '婷婷', 268, 1860, 1, 1),
('落日山湖电影感调色', '橙紫渐变天空，一键拥有电影截图质感。', '提高对比度找回层次，色温 +15、色调偏洋红 8，高光加柔焦，阴影提亮，暗角收拢视线。', '/images/works/ztt_work_02.jpg', 2, '小满', 412, 3260, 1, 1),
('草莓蛋糕甜品滤镜', '低饱和奶油粉，甜品照片温柔又高级。', '整体饱和度 -10，单独提升红色明度，叠奶油白滤镜，俯拍留白。', '/images/works/ztt_work_03.jpg', 3, '鹿鹿', 189, 1420, 0, 1),
('橘猫暖光氛围照', '暖调背景虚化，把主子拍成杂志封面。', '窗边逆光拍摄，色温调暖形成金色光斑，局部提亮眼睛高光，轻加颗粒。', '/images/works/ztt_work_04.jpg', 4, '婷婷', 356, 2780, 1, 1),
('赛博雨夜霓虹调色', '青洋红撞色，雨夜街头秒变赛博朋克。', '降曝光 15，阴影推青、高光推洋红，保留雨地反光并提高清晰度。', '/images/works/ztt_work_05.jpg', 6, '小满', 521, 4100, 1, 1),
('春日花朵柔焦特写', '低对比柔焦，拍出日系杂志的呼吸感。', '对比度 -10、阴影 +12，叠柔光滤镜，避免过度锐化。', '/images/works/ztt_work_06.jpg', 2, '鹿鹿', 233, 1670, 0, 1),
('海边日落情侣剪影', '逆光剪影 + 暖橙天空，旅行照片的氛围密码。', '逆光对焦天空形成剪影，压回高光保留云层，色温推暖，人物置于黄金分割点。', '/images/works/ztt_work_07.jpg', 1, '婷婷', 478, 3520, 1, 1),
('咖啡馆午后静物', '暖木色调 + 窗边光影，记录慢生活。', '保留窗边斜射光，略提亮阴影，叠低饱和复古滤镜，降低绿色饱和度。', '/images/works/ztt_work_08.jpg', 3, '小满', 167, 1180, 0, 1);
```

说明：作品表中 category_id 取值 1 人像美容、2 风景调色、3 美食滤镜、4 萌宠日常、5 拼图模板、6 潮流滤镜、7 黑白胶片、8 证件照；黑白胶片与证件照暂无作品，故后台分类统计中该两项作品数为 0。

---

## 2026-12-19 作品数据更新（ztt-525 / 朱婷婷 24002120525）

> 为严格还原手机端「图库-配方」原图的 4 张配方卡片，将 ztt_works 中 id=7、5、4、2 的记录更新为「6s古早味滤镜 / 暗调增彩拍照滤镜 / 圣诞节涂鸦plog / 复古感古早滤镜」，封面改为本地 `frontend/images/app/ztt_recipe_01~04.jpg`，并按 `is_featured DESC, id DESC` 排序后位于列表最前。`backend/sql/ztt_init.sql` 已同步上述 4 条 INSERT，新机器重建时直接得到一致数据。

```sql
UPDATE ztt_works SET title='6s古早味滤镜', description='暖调室内光加轻微磨皮，6 秒拍出古早味氛围感。', content='先选暖调室内滤镜把色温推暖 20，再打开人像磨皮 25 保留皮肤纹理，最后叠加 6 秒轻微颗粒，古早味瞬间到位。\n\n参数参考：暖色 20、磨皮 25、颗粒 12、暗角 15。适合室内暖光自拍与镜面人像。', cover_img='/images/app/ztt_recipe_01.jpg', category_id=6, author_name='婷婷', likes=26800, views=49000, is_featured=1, status=1 WHERE id=7;
UPDATE ztt_works SET title='暗调增彩拍照滤镜', description='暗调场景提亮增彩，夜景人像也能通透有质感。', content='夜景最怕又暗又糊。第一步把阴影提亮 30，再用增彩把高光饱和度拉回 15；第二步用暖色滤镜中和黄光；最后轻压高光避免灯牌过曝。\n\n参数参考：阴影 +30、增彩 +15、高光 -18、暖色 10。', cover_img='/images/app/ztt_recipe_02.jpg', category_id=6, author_name='小满', likes=153000, views=34812000, is_featured=1, status=1 WHERE id=5;
UPDATE ztt_works SET title='圣诞节涂鸦plog', description='圣诞贴纸加手绘涂鸦，把日常照片做成节日 plog。', content='选择深色背景照片，先叠加雪人、圣诞树与雪花贴纸，再用白色手绘笔刷勾勒边框；标题文字用奶油白花体，整体留白更通透。\n\n参数参考：贴纸 6 个、描边 2px、文字透明度 90%。', cover_img='/images/app/ztt_recipe_03.jpg', category_id=5, author_name='鹿鹿', likes=5203, views=2553, is_featured=1, status=1 WHERE id=4;
UPDATE ztt_works SET title='复古感古早滤镜', description='复古胶片颗粒加暖黄色调，一秒回到千禧年。', content='先降低整体饱和度 8，再把色温调暖 15、色调偏黄 5；加入 15 的胶片颗粒和轻暗角，最后把对比度压到 -10，复古感更柔和。\n\n参数参考：饱和 -8、暖色 15、颗粒 15、暗角 20。', cover_img='/images/app/ztt_recipe_04.jpg', category_id=6, author_name='小满', likes=89000, views=1599000, is_featured=1, status=1 WHERE id=2;
```

更新后 ztt_works 实际 8 条记录顺序（默认列表顺序）：7 6s古早味滤镜 → 5 暗调增彩拍照滤镜 → 4 圣诞节涂鸦plog → 2 复古感古早滤镜 → 1 奶油肌人像精修 → 8 咖啡馆午后静物 → 6 春日花朵柔焦特写 → 3 草莓蛋糕甜品滤镜。