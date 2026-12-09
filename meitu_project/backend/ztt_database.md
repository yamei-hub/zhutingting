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
