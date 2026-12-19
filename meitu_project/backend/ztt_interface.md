# 接口文档（ztt_interface.md）

> 项目：美图秀秀主题网站 · 高级网页设计I 三级项目
> 作者：朱婷婷（24002120525）
> 统一响应格式：`{ "code": 0, "msg": "提示", "data": {} }`；`code=0` 成功，`401` 未登录，`403` 无权限。
> 需要登录的接口统一携带请求头：`Authorization: Bearer <token>`。
> 服务地址：`http://localhost:8525`
> 字段说明：指导书示例的统一响应提示字段写作 `message`，本项目为保持前后端内部一致，统一使用 `msg`（含义与 `message` 完全相同），所有接口均统一为此字段。

## 一、公共接口

### 1. 健康检查

- 路径：`GET /api/health`
- 参数：无
- 响应示例：

```json
{ "code": 0, "msg": "服务正常", "data": { "port": 8525, "db": "connected" } }
```

### 2. 作品列表（分页 + 分类 + 关键词）

- 路径：`GET /api/works`
- 参数：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 6，最大 50 |
| category_id | number | 否 | 分类 id |
| keyword | string | 否 | 标题 / 简介 / 作者关键词 |

- 响应示例：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "page": 1,
    "size": 6,
    "total": 8,
    "list": [
      {
        "id": 7,
        "title": "海边日落情侣剪影",
        "description": "逆光剪影 + 暖橙天空，旅行照片的氛围密码。",
        "cover_img": "/images/works/ztt_work_07.jpg",
        "category_id": 1,
        "category_name": "人像美容",
        "author_name": "婷婷",
        "likes": 478,
        "views": 3520,
        "is_featured": 1,
        "created_at": "2026-12-04 14:37:55"
      }
    ]
  }
}
```

### 3. 作品详情

- 路径：`GET /api/works/detail?id=1`
- 说明：详情页使用 `URLSearchParams` 读取 `id` 后调用；每次访问浏览量 +1；同时返回同分类相关推荐。
- 响应示例：

```json
{
  "code": 0,
  "data": {
    "detail": {
      "id": 1,
      "title": "奶油肌人像精修",
      "description": "三步调出通透奶油肌，保留皮肤质感不假面。",
      "content": "这张写真的重点在于“干净”……",
      "cover_img": "/images/works/ztt_work_01.jpg",
      "category_name": "人像美容",
      "author_name": "婷婷",
      "likes": 268,
      "views": 1861,
      "is_featured": 1,
      "created_at": "2026-12-04 14:37:55"
    },
    "related": []
  }
}
```

### 4. 分类列表

- 路径：`GET /api/categories`
- 响应示例：

```json
{ "code": 0, "data": { "list": [ { "id": 1, "name": "人像美容", "icon": "fa-solid fa-user", "sort_no": 10 } ] } }
```

## 二、用户接口

### 5. 注册

- 路径：`POST /api/user/register`
- 请求体：

```json
{ "username": "ztt_test", "nickname": "测试用户", "phone": "13800001111", "password": "ztt123456" }
```

- 成功响应：`{ "code": 0, "msg": "注册成功，请登录", "data": { "id": 5, "username": "ztt_test" } }`
- 校验：用户名 4-20 位字母开头；密码 6-20 位；昵称 1-20 字；密码使用 scrypt 加盐哈希入库。

### 6. 登录

- 路径：`POST /api/user/login`
- 请求体：`{ "username": "ztt_admin", "password": "ztt123456" }`
- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": 1, "username": "ztt_admin", "nickname": "美图管理员", "role": "admin" }
  }
}
```

### 7. 查询个人资料

- 路径：`GET /api/user/profile`
- 鉴权：需要 token
- 响应：`data.user` 为脱敏用户信息。

### 8. 修改个人资料

- 路径：`PUT /api/user/profile`
- 鉴权：需要 token
- 请求体：`{ "nickname": "新昵称", "phone": "13800001111", "email": "a@b.com" }`

## 三、AI 接口

### 9. AI 修图建议

- 路径：`POST /api/ai/suggest`
- 请求体：

```json
{ "title": "夏日人像", "category": "人像美容", "style": "日系胶片" }
```

- 响应示例：

```json
{ "code": 0, "data": { "source": "local", "content": "【AI 修图建议 · 本地规则】..." } }
```

- 说明：后端优先调用 `.env` 中配置的大模型；调用失败或未配置时自动降级为本地规则，接口始终可用。`source` 为 `llm` 或 `local`。

## 四、后台接口（均需管理员 token）

> 未登录返回 `code=401`，非管理员返回 `code=403`。

### 10. 仪表盘统计

- 路径：`GET /api/admin/stat/overview`
- 响应示例：

```json
{
  "code": 0,
  "data": {
    "overview": { "works": 8, "views": 22560, "likes": 2624, "categories": 6, "users": 4 },
    "categoryStat": [ { "name": "人像美容", "works": 2, "views": 5380 } ],
    "roleStat": [ { "role": "admin", "total": 1 } ],
    "recentStat": [ { "day": "12-04", "total": 8 } ]
  }
}
```

### 11. 作品管理

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/admin/works?page=1&size=8&keyword=&status=` | 列表（含下架） |
| POST | `/api/admin/works` | 新增 |
| PUT | `/api/admin/works/:id` | 编辑 |
| DELETE | `/api/admin/works/:id` | 删除 |

请求体字段：`title`、`description`、`content`、`cover_img`、`category_id`、`author_name`、`is_featured`、`status`。

### 12. 分类管理

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/admin/categories` | 列表（含作品数量） |
| POST | `/api/admin/categories` | 新增 |
| PUT | `/api/admin/categories/:id` | 编辑 |
| DELETE | `/api/admin/categories/:id` | 删除（分类下有作品时返回 400） |

请求体字段：`name`、`icon`、`sort_no`、`status`。

### 13. 用户管理

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/admin/users?page=1&size=8&keyword=` | 列表 |
| POST | `/api/admin/users` | 新增 |
| PUT | `/api/admin/users/:id` | 编辑（密码留空不修改） |
| DELETE | `/api/admin/users/:id` | 删除（禁删内置管理员与当前账号） |

请求体字段：`username`、`nickname`、`phone`、`email`、`role`、`status`、`password`。

---

修改记录：

- 2026-12-04 14:40 初版：完成前台作品/分类/用户/注册登录/AI 与后台三实体 CRUD、统计接口。
- 2026-12-09 新增数据库连接测试接口（用于 database.html 验收页），并在文档头部说明本项目统一响应提示字段为 `msg`。

### 14. 数据库连接测试（database.html 验收页）

- 路径：`POST /api/db/test-connection`
- 鉴权：否（公开，仅用于连接测试）
- 请求体（JSON）：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| host | string | 否 | 主机，默认 localhost |
| port | number | 否 | 端口，默认 3306 |
| database | string | 否 | 数据库名 |
| user | string | 是 | 用户名 |
| password | string | 否 | 密码 |

- 成功响应示例：

```json
{ "code": 0, "msg": "数据库连接成功", "data": { "connected": true, "version": "8.0.33" } }
```

- 失败响应示例：

```json
{ "code": 500, "msg": "数据库连接失败：Access denied for user 'root'@'localhost'", "data": { "connected": false } }
```

---

## 五、补充与更正（2026-12-09）

> 本节为按《三级项目实验指导书》"每个接口含路径、方法、请求参数与响应示例"要求补充的内容，仅追加，不改动上文历史记录。

### 15. 接口总清单（共 21 个业务接口 + 2 个基础接口）

| 序号 | 方法 | 路径 | 鉴权 |
|---|---|---|---|
| 1 | GET | /api/health | 否 |
| 2 | POST | /api/db/test-connection | 否 |
| 3 | GET | /api/works | 否 |
| 4 | GET | /api/works/detail | 否 |
| 5 | GET | /api/categories | 否 |
| 6 | POST | /api/user/register | 否 |
| 7 | POST | /api/user/login | 否 |
| 8 | GET | /api/user/profile | 是 |
| 9 | PUT | /api/user/profile | 是 |
| 10 | POST | /api/ai/suggest | 否 |
| 11 | GET | /api/admin/stat/overview | 管理员 |
| 12 | GET | /api/admin/works | 管理员 |
| 13 | POST | /api/admin/works | 管理员 |
| 14 | PUT | /api/admin/works/:id | 管理员 |
| 15 | DELETE | /api/admin/works/:id | 管理员 |
| 16 | GET | /api/admin/categories | 管理员 |
| 17 | POST | /api/admin/categories | 管理员 |
| 18 | PUT | /api/admin/categories/:id | 管理员 |
| 19 | DELETE | /api/admin/categories/:id | 管理员 |
| 20 | GET | /api/admin/users | 管理员 |
| 21 | POST | /api/admin/users | 管理员 |
| 22 | PUT | /api/admin/users/:id | 管理员 |
| 23 | DELETE | /api/admin/users/:id | 管理员 |

### 16. 上文缺失接口的请求参数与响应示例

查询个人资料：
- 请求参数：无（需请求头 `Authorization: Bearer <token>`）
- 响应示例：

```json
{ "code": 0, "msg": "操作成功", "data": { "user": { "id": 2, "username": "ztt_ting", "nickname": "婷婷", "avatar": "/images/ui/ztt_avatar.svg", "phone": "13800002222", "email": "ting@ztt-meitu.com", "role": "user" } } }
```

修改个人资料：
- 请求参数（JSON）：`nickname` 昵称、`phone` 手机号、`email` 邮箱（均可选）
- 响应示例：

```json
{ "code": 0, "msg": "资料已更新", "data": { "user": { "id": 2, "username": "ztt_ting", "nickname": "婷婷", "phone": "13800002222", "email": "ting@ztt-meitu.com" } } }
```

后台三实体管理接口的通用响应：
- 列表：`data` 含 `page`、`size`、`total`、`list`，其中 list 元素为对应实体字段
- 新增/编辑：`{ "code": 0, "msg": "新增成功" }` 或 `{ "code": 0, "msg": "保存成功" }`
- 删除：`{ "code": 0, "msg": "删除成功" }`
- 请求体字段：作品为 title、description、content、cover_img、category_id、author_name、is_featured、status；分类为 name、icon、sort_no、status；用户为 username、nickname、phone、email、role、status、password（编辑时留空不修改密码）

### 17. 统计接口示例数值更正

数据已补足为 8 个用户、8 个分类、8 条作品，上文章节 10 中示例的 `categories: 6`、`users: 4` 为初始版本数值，现应为：

```json
{ "code": 0, "data": { "overview": { "works": 8, "views": 22560, "likes": 2624, "categories": 8, "users": 8 } } }
```

---

## 2026-12-19 接口示例更正（ztt-525 / 朱婷婷 24002120525）

> 因 ztt_works 中 id=7、5、4、2 已更新为手机原图里的配方数据，前文「作品列表」「作品详情」的旧示例数值作废，以本小节为准。

### 更正：GET /api/works?page=1&size=4

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "page": 1,
    "size": 4,
    "total": 8,
    "list": [
      {
        "id": 7,
        "title": "6s古早味滤镜",
        "description": "暖调室内光加轻微磨皮，6 秒拍出古早味氛围感。",
        "cover_img": "/images/app/ztt_recipe_01.jpg",
        "category_id": 6,
        "category_name": "潮流滤镜",
        "author_name": "婷婷",
        "likes": 26800,
        "views": 49000,
        "is_featured": 1,
        "created_at": "2026-12-04 14:37:55"
      }
    ]
  }
}
```

### 更正：GET /api/works/detail?id=7

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "detail": {
      "id": 7,
      "title": "6s古早味滤镜",
      "description": "暖调室内光加轻微磨皮，6 秒拍出古早味氛围感。",
      "cover_img": "/images/app/ztt_recipe_01.jpg",
      "category_name": "潮流滤镜",
      "author_name": "婷婷",
      "likes": 26800,
      "views": 49001,
      "is_featured": 1
    },
    "related": []
  }
}
```

说明：图库页「热门」列表按 `is_featured DESC, id DESC` 返回，前 4 条依次为「6s古早味滤镜」「暗调增彩拍照滤镜」「圣诞节涂鸦plog」「复古感古早滤镜」；按 `category_id=6`（滤镜）筛选返回 3 条；`size=4` 时共 2 页，加载更多后共 8 条。