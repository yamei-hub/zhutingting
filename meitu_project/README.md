# 美图秀秀 · 移动端图片美化网站（三级项目）

- 姓名：朱婷婷
- 学号：24002120525
- 班级项目：高级网页设计I 三级项目（网站设计与实现）
- 主题：美图秀秀（移动端图片美化 App 风格网站）

## 项目概况

本站以“美图秀秀”为模仿对象，完成一个移动端图片美化社区网站：用户可浏览配方/图库作品、查看作品详情、搜索与收藏作品，在 AI 修图页上传图片、用一句话获取修图建议并实时调滤镜，也可在设计室选择创作工具与模板；管理员可在后台管理作品、分类与用户，并在仪表盘查看统计图表。

- 前端页面：首页、图库列表页、详情页、搜索页、登录页、注册页、个人中心、AI 修图页、设计室、关于页（共 10 个前台页面）
- 后台管理：仪表盘、作品管理、分类管理、用户管理（4 个后台页面）
- 后端：Node.js + Express + MySQL（路径 A）
- 端口：8525

## 技术架构

| 层 | 技术 |
|---|---|
| 表现层 | 原生 HTML5 + CSS3（Flex/Grid）+ 原生 JavaScript（ES6+） |
| 数据交互 | fetch + JSON，统一响应 `{ code, msg, data }` |
| 后端 | Node.js + Express，RESTful 风格，MVC 分层 |
| 数据库 | MySQL 9.0，库名 `ztt_meitu`，表前缀 `ztt_` |
| 鉴权 | scrypt 密码哈希 + JWT（jsonwebtoken）+ localStorage 登录态 |
| 图表 | 本地 ECharts（`frontend/js/vendor/echarts.min.js`） |
| AI 能力 | 后端代理调用大模型，未配置 Key 时本地降级 |

## 本地运行步骤

1. 安装 Node.js（24 及以上）与 MySQL，启动 MySQL 服务。
2. 进入 `backend/`，复制 `.env.example` 为 `.env`，填写本机数据库密码与 LLM Key（可选）。
3. 初始化数据库（任选一种）：
   - 命令行：`mysql -uroot -p < backend/sql/ztt_init.sql`
   - 或用 Navicat / MySQL Workbench 执行 `backend/sql/ztt_init.sql`
4. 安装依赖并启动：

```bash
cd backend
npm install
npm start
```

5. 浏览器访问：`http://localhost:8525/index.html`
6. 后台入口：`http://localhost:8525/admin/index.html`（管理员账号见 `backend/ztt_database.md`）
7. Windows 下也可直接双击根目录 `start.bat` 一键启动。

## 目录结构

详见 `AGENTS.md` 第二节。

## 发布链接

- GitHub：https://github.com/yamei-hub/zhutingting （公开仓库，含完整提交记录）
- 在线访问地址：https://37ongflqex1y8q9r0yl.traesite.cn/index.html
- 本地访问地址：http://localhost:8525/index.html

## 开发过程记录

- 提示词记录：`zhutingting_prompt.md`
- 接口文档：`backend/ztt_interface.md`
- 数据库文档：`backend/ztt_database.md`
