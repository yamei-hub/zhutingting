# AGENTS.md — 美图秀秀主题网站（三级项目）项目规则

> 本文件是 AI 与开发者共同遵守的项目宪法。每次开发前先读本文件；规则未覆盖处，以《高级网页设计I 三级项目实验指导书》与任课教师要求为准。

## 一、项目定位

- 课程：高级网页设计I · 三级项目（网站设计与实现）
- 主题：**美图秀秀**（移动端图片美化 App 风格网站），选题与前期四级项目保持一致
- 实现：一人一题、独立完成；前端原生 HTML5 + CSS3 + ES6+，后端 Node.js + Express + MySQL
- 端与路径：**移动端**（不要求响应式，桌面端居中显示手机宽度容器）；后端走**路径 A（真实后端 + 真实 MySQL 数据库）**
- 端口：固定 `8525`（学号 24002120525 后三位 525）
- 运行环境：Node.js 24+；安装依赖前建议先设置国内镜像 `npm config set registry https://registry.npmmirror.com`
- 数据库：MySQL，库名 `ztt_meitu`；凭据只写入 `backend/.env`

## 二、项目结构与技术栈

```
meitu_project/
├── AGENTS.md                 # 本规则文件
├── README.md                 # 项目概况、技术架构、本地运行步骤、发布链接
├── zhutingting_prompt.md     # 提示词记录（只追加）
├── start.bat                 # 一键启动后端
├── frontend/                 # 前端静态资源
│   ├── index.html            # 首页（一级）
│   ├── list.html             # 栏目/列表页（二级）
│   ├── detail.html           # 内容/详情页（三级，URL 传参）
│   ├── search.html           # 搜索页
│   ├── login.html            # 登录页
│   ├── register.html         # 注册页
│   ├── profile.html          # 个人中心（我的）
│   ├── editor.html           # 在线图片编辑器（扩展功能）
│   ├── about.html            # 关于/帮助
│   ├── admin/                # 后台管理（单独计算，不计入 8 页）
│   ├── css/zhutingting.css   # 全站唯一外部样式（文件名为本人姓名全拼）
│   ├── js/                   # 公共脚本 + 各页面脚本 + vendor 本地库
│   ├── fonts/                # 本地图标字体（Font Awesome / iconfont）
│   └── images/               # 本地图片素材
└── backend/
    ├── app.js                # Express 入口
    ├── package.json
    ├── .env                  # 数据库/LLM 凭据（不进 git）
    ├── .env.example          # 变量名示例（不含真实值）
    ├── config/ztt_db.js      # MySQL 连接池
    ├── middleware/ztt_auth.js# token 校验与后台鉴权
    ├── models/               # 数据访问层（ztt_ 前缀）
    ├── controllers/          # 业务控制层
    ├── routes/               # 路由层
    ├── sql/ztt_init.sql      # 建库建表 + 测试数据
    ├── ztt_interface.md      # 接口文档（只追加）
    └── ztt_database.md       # 数据库文档（只追加，可据此重建）
```

- 前端禁止使用 Vue、React、jQuery、Bootstrap 及任何 UI/CSS 框架。
- 所有资源（图片、图标、字体、ECharts、Swiper）必须**本地化**，页面中禁止出现任何 CDN 链接。
- 使用 `express.static` 托管 `frontend/`，页面统一通过 `http://localhost:8525/页面名.html` 访问，前端 fetch 使用同源相对路径 `/api/...`。
- 后端通过 `cors` 开放跨域（仅课程作业），统一返回：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code=0` 成功；非 0 失败；未登录 `code=401`；无权限 `code=403`。

## 三、命名与注释（强制）

- CSS 类名、id、JS 变量名、JS 函数名、数据库表名及字段前缀，一律以 `ztt_` 开头（如 `ztt_card`、`ztt_loadList`、`ztt_works`）。
- 所有文件名、目录名使用英文小写或小驼峰，**禁止汉字文件名/目录名**。
- 每个 HTML 文件顶部必须有注释块：

```html
<!--
  姓名：朱婷婷 | 学号：24002120525
  作者：朱婷婷
  建立时间：yyyy-mm-dd
  使用大模型：DeepSeek-V4.1-Flash
  功能名称：页面名称 / 功能说明
-->
```

- 每个 JS 文件顶部必须有文件注释块（姓名、学号、时间、大模型、文件用途）；**每个函数上方必须有一行或多行注释说明该函数的功能**。
- 每个页面必须设置 `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">`，包含页头、主体、页脚三部分。

## 四、页面要求（不少于 8 个前台页面）

必选：`index.html`（首页）、`list.html`（列表）、`detail.html`（详情）、`login.html`、`register.html`、`profile.html`；自选：`search.html`、`editor.html`、`about.html`。

- 首页：导航、轮播图、功能入口、推荐列表、页脚，含 Canvas 背景动画。
- 列表页：分类 tab 筛选、卡片列表、搜索、分页，数据由接口驱动。
- 详情页：**必须通过 URL 传参 `detail.html?id=xx`**，用 `URLSearchParams` 取 id 后调用详情接口；详情内容多于列表项。
- 登录/注册：自定义 CSS、正则校验、密码加密存储、token 登录态保持（localStorage）。
- 个人中心：用户信息、我的收藏（localStorage）、退出登录。
- 后台：登录鉴权、未登录跳转登录页、接口 401 拦截。

## 五、数据与接口（不少于 5 个前端接口）

- 主数据由 MySQL 提供，接口风格接近 RESTful，统一响应格式。
- 必备接口：列表（分页 total+list）、详情（按 id）、搜索（关键词+分页）、登录、注册。
- 每张业务表的初始化/测试数据 **不少于 8 条**，且具有真实业务意义（不得用无意义占位数据）；新增/修改数据时同步追加到 `backend/ztt_database.md`。
- 必须提供 `GET /api/health` 健康检查接口，返回统一格式 `{code,msg,data}`，用于验收服务与数据库连通性。
- 后台每个实体（作品、分类、用户，至少 3 个）具备：列表、搜索、分页、新增、编辑、删除；管理接口必须校验 token 与管理员角色。
- 仪表盘图表数据必须来自统计接口 `/api/admin/stat/overview`，**禁止写死**。
- 接口文档 `backend/ztt_interface.md` 必须包含路径、方法、请求参数示例、响应 JSON 示例、修改时间。

## 六、交互与动效

- JavaScript 效果不少于 6 个：轮播图、tab 选项卡、搜索过滤、滚动监听（吸顶/回到顶部）、本地存储（收藏/搜索历史）、表单校验、分页等，至少覆盖 3 种。
- 动画不少于 3 处，Canvas / transition / animation 至少覆盖 2 种：卡片 hover 过渡、指示点呼吸动画、首页 Canvas 粒子、编辑器实时滤镜。
- 动效不得干扰阅读与操作；每个效果在报告中标注用途、触发方式、时长与缓动。

## 七、登录、鉴权与安全

- 密码使用 Node.js `crypto.scrypt` 加盐哈希存储，禁止明文入库。
- 登录成功返回 token，前端存入 localStorage，后续请求头携带 `Authorization: Bearer <token>`。
- 后台页面加载先校验 token 与 `role=admin`，未登录/无权限跳转 `login.html?redirect=...`。
- 所有密钥（数据库密码、LLM API Key）只能放在 `backend/.env`，`.env` 必须写入 `.gitignore`；代码、文档、前端中不得出现真实密钥。

## 八、LLM 调用

- 至少接入 1 项大模型能力：**AI 修图建议 / AI 文案生成**（编辑器页与详情页）。
- 调用统一走后端代理 `/api/ai/suggest`，密钥只存在后端 `.env`（`LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`）。
- 未配置 Key 时必须优雅降级：返回本地规则生成的建议，页面可用、不报错、不白屏。
- 报告中说明调用目的、实现方式、效果与请求截图。

## 九、资源规范

- 图片、图标、字体全部本地；自定义图标（本地 Font Awesome / iconfont）不少于 3 处。
- 禁止使用带文字的截图充当页面图片；页面文字一律用 HTML + CSS 实现。
- 图片加载失败时用 `onerror` 显示本地占位图，不得出现破图图标。

## 十、记录与版本管理（只追加，禁止覆盖）

- `zhutingting_prompt.md`（根目录）：每次向 AI 发出开发指令后追加：时间 | 提示词全文 | 大模型名称 | 产出/修改。
- `backend/ztt_interface.md`：每次新增/修改接口后追加接口说明。
- `backend/ztt_database.md`：每次建表/改表/写入数据后按执行顺序追加 SQL，要求仅凭此文件可在新机器完整重建数据库。
- Git：每完成一个功能提交一次，commit message 使用 `feat:`、`fix:`、`docs:`、`style:`、`refactor:` 前缀，提交不少于 3 次且粒度对应功能，禁止一次性 push。
- 提交源码时不得包含 `node_modules/`、`.env`、日志与无关文件。

## 十一、演示视频要求（本人录制）

- 格式 MP4，时长 1–3 分钟，文件命名 `24002120525-朱婷婷.mp4`。
- **必须本人出镜或本人语音讲解，声音清晰、无环境噪音**；建议使用手机/电脑录屏 + 麦克风同步录制。
- **出镜画面（人物头像/摄像头画面）固定在画面右下角**，不遮挡主要操作区域，全程保持一致。
- 内容包含：项目介绍 → 核心功能演示（首页/列表/详情/登录/后台/图表）→ 技术亮点（接口、鉴权、Canvas、LLM）→ AI 使用过程说明。
- 视频必须真实运行、一镜到底或连续录制，不得用剪辑拼接伪造功能；演示前先启动 `start.bat` 并确认接口正常。

## 十二、提交物清单

| 提交物 | 命名 |
|---|---|
| 源码包（不含 node_modules/.env） | `24002120525-朱婷婷.zip` |
| 提示词记录 | `24002120525-朱婷婷-prompt.md` |
| 接口文档 | `24002120525-朱婷婷-interface.md` |
| 数据库文档 | `24002120525-朱婷婷-database.md` |
| 数据库导出 | `24002120525-朱婷婷.sql` |
| 演示视频 | `24002120525-朱婷婷.mp4` |
| 项目报告 | `24002120525-朱婷婷.pdf` / `.docx` |

## 十三、前端约定补充

- 服务器返回数据与错误信息必须输出到浏览器控制台（`console.log` / `console.error`）。
- 新建 HTML 页面后，在 `frontend/index.html` 追加入口链接（详情页除外），同时按工作区规则在根目录 `index.html` 汇总页补入口。
- 页面主色：美图秀秀粉紫渐变（`#ff5c8a` → `#a06bff`）；圆角 16–24px、柔和阴影、留白充足；桌面端居中 `max-width: 480px` 手机容器。
- 所有页面引用同一个外部样式 `css/zhutingting.css`，不允许页内大段重复样式（页面特有样式可少量内联）。

## 十四、全栈课程补充规则与提交前自查

> 本节依据《高级网页设计I 三级项目实验指导书》及「全栈项目初始化」课程（fullstack-init-lesson）补充，与上文冲突时以指导书为准。

### 14.1 启动脚本与健康检查
- 根目录 `start.bat` 必须满足：① `chcp 65001` 切换 UTF-8 避免中文日志乱码；② `cd /d %~dp0backend` 切换到后端目录（双击不受当前路径影响）；③ 启动命令与 `backend/package.json` 脚本一致（`npm run dev` 或 `node app.js`）；④ 结尾加 `pause`，报错时窗口不关闭。
- 后端依赖固定为 `express`、`mysql2`、`cors`、`dotenv`、`jsonwebtoken`，全部写入 `backend/package.json`。
- `GET /api/health` 必须同时验证数据库连通性，成功返回 `data.db = connected`，失败返回可读错误。

### 14.2 环境变量与密钥安全
- `backend/.env` 变量名固定为：`DB_HOST`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`、`JWT_SECRET`、`PORT`、`LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`；`backend/.env.example` 列出同名变量但不含真实值。
- **任何密钥（数据库密码、JWT 密钥、LLM API Key、Git Token 等）一律不得出现在代码、文档、提交记录或 Git 远程地址中**。Git 远程地址禁止嵌入 Token（应改用 SSH 或系统凭据管理器）；一旦发现泄露，立即在对应平台吊销/轮换，并清理本地 `.git/config`。
- `.env`、`node_modules/`、日志文件必须写入 `.gitignore`，提交前用 `git status` 确认未被跟踪。

### 14.3 页面与全栈课程验收项
- 全栈课程要求提供 `frontend/database.html`：输入用户名/密码测试 MySQL 连接，成功显示数据库版本、失败显示错误信息（页面不白屏、控制台输出详情），并在 `frontend/index.html` 加入口。
- 与课程网站无关的辅助调试页（`api-test.html`、`db-schema.html`、`git-log.html`）已隔离至 `frontend/devtools/`，通过 `about.html`「开发与验收」面板入口访问，不计入前台评分页、不混入前台根目录，避免被判定为"项目中有无关文件"。

### 14.4 提交前自查清单（对照 20 项评分标准逐项打钩）
- [ ] 前台 ≥8 页且含必选 6 页（首页/列表/详情/登录/注册/个人中心），每页 viewport 正确、含页头/主体/页脚、报告中配运行截图与说明。
- [ ] 详情页通过 `detail.html?id=xx` URL 传参加载，详情内容多于列表项。
- [ ] 无 CDN 链接、无 Vue/React/jQuery/Bootstrap；图片/图标/字体全部本地；自定义图标 ≥3 处。
- [ ] 命名统一 `ztt_` 前缀；文件头注释含姓名/学号/时间；无汉字文件名/目录名。
- [ ] 前端接口 ≥5 个且统一响应；后台 ≥3 实体各具备列表/搜索/分页/增/改/删；管理接口鉴权，未登录返回 401，前端统一拦截跳转登录页。
- [ ] 仪表盘图表数据来自 `/api/admin/stat/overview`，未写死。
- [ ] 密码 `crypto.scrypt` 加盐哈希；登录态 token 保持（localStorage）。
- [ ] LLM 走后端代理 `/api/ai/suggest`、密钥在 `.env`、未配置时本地降级不报错不白屏。
- [ ] 提示词 ≥10 条；接口文档含请求参数与响应示例；数据库文档可据此重建、每表 ≥8 条测试数据。
- [ ] Git 提交 ≥3 次且 message 用 `feat:/fix:/docs:/style:/refactor:` 前缀；源码包不含 `node_modules`/`.env`，大小 <50M。
- [ ] 演示视频 MP4、1–3 分钟、本人出镜或语音、出镜画面固定右下角、真实运行不剪辑拼接。
- [ ] 报告含 Git/发布链接、原型稿或参考截图、提示词截图；JS 效果与动画在报告中标注用途/触发方式/时长/缓动。
- [ ] 报告须用一段文字说明**创新点与实用价值**（评分项 19：未说明创新点或实用价值每项扣 1 分）。

### 14.5 文档与实现一致性（2026-12-09 补充）
- `README.md` 必须写入真实发布链接（GitHub/Gitee 地址 + 在线访问地址 + 本地地址），不得保留"待填写"；技术架构描述必须与代码一致（鉴权为 JWT，不是自定义 HMAC；Node.js 要求 24 及以上）。
- `backend/ztt_database.md` 中的初始化数据说明必须与数据库实际行数一致（当前用户 8、分类 8、作品 8），且正文须按"建库 → 建表 → 用户 → 分类 → 作品"顺序给出每表 INSERT，保证仅凭该文档可重建。
- `backend/ztt_interface.md` 必须为每个接口给出路径、方法、请求参数与响应示例；示例中的数值（如统计接口的 users/categories）必须与当前数据一致，历史过期示例须追加"更正"小节说明。
- 所有 `<img>`（含 logo、头像等静态图）必须带 `onerror` 本地占位图，不允许只给动态渲染的卡片图加 `onerror`。
- 后台截图、接口测试截图不得出现管理员账号密码、AI 对话窗口或个人书签等无关信息。
