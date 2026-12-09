# zhutingting_prompt.md — 三级项目提示词记录（只追加，不覆盖）

记录格式：时间 | 大模型 | 提示词全文 | 产出/修改

---

## 2026-12-04 14:40:00

- 时间：2026-12-04 14:40:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> 全栈的agents的内容根据三级项目的要求再加一些规则，再开始三级项目的代码 三级项目的视频需要声音清晰且开头像在右下角，需要时确保本人录制。如果有主题的话，也是美图秀秀。`https://spontaneous-valkyrie-4e4229.netlify.app/fullstack-init-lesson`

- 产出/修改：新建 `meitu_project/` 项目；编写 `AGENTS.md`（全栈规则 + 三级项目要求 + 视频与主题规则）；开始搭建前后端骨架与数据库。

---

## 2026-12-08 00:00:00

- 时间：2026-12-08 00:00:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> 请帮我配置 LLM 环境变量

- 产出/修改：确认使用硅基流动平台，配置 `LLM_BASE_URL=https://api.siliconflow.cn/v1` 与模型名。

---

## 2026-12-08 00:10:00

- 时间：2026-12-08 00:10:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> sk-***（硅基流动 API Key，已隐去）这是我新建的，然后我的项目里面的所有代码都要含ztt-或者我的学号525或者个人名字朱婷婷/ztt等。

- 产出/修改：写入 LLM Key 并实测 AI 接口；检查全项目代码标识（ztt / 525 / 朱婷婷）覆盖情况并补齐缺失文件。

---

## 2026-12-08 00:20:00

- 时间：2026-12-08 00:20:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> （上传《高级网页设计I 三级项目报告2026》第一节“项目需求和实现”表格截图，未附文字，按填写表格需求处理）

- 产出/修改：根据当前项目实际实现，整理第一节表格各字段的填写内容。

---

## 2026-12-08 00:30:00

- 时间：2026-12-08 00:30:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> 严格按照这个项目实验指导书的内容，以及我上面给你发布的指令完成我的要求，不要偏题跑题与虚构。我需要填写我的项目报告，现在还有什么需要我完成的。

- 产出/修改：对照指导书与 20 项评分标准，梳理已完成项与待完成项，形成报告填写与提交清单。

---

## 2026-12-08 00:40:00

- 时间：2026-12-08 00:40:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> 现在可以打开这个word了吗。用 GitHub发布，授权你执行本地 commit；

- 产出/修改：填写报告结束日期与发布地址，插入 11 张运行截图，追加第三节文字；完成 8 次本地提交并推送分支 `ztt-525-level3`。

---

## 2026-12-08 22:15:00

- 时间：2026-12-08 22:15:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> 怎么合并PR

- 产出/修改：说明 GitHub Pull Request 的创建与合并步骤，以及 `main` 分支规则阻止合并时的处理方式。

---

## 2026-12-08 22:25:00

- 时间：2026-12-08 22:25:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> 好的，我去合并 PR

- 产出/修改：等待用户在 GitHub 完成合并，随后拉取 `main` 并继续补报告发布截图。

---

## 2026-12-08 22:35:00

- 时间：2026-12-08 22:35:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> 这是美图秀秀首页截图，可以参考

- 产出/修改：将参考截图加入项目截图目录，并插入报告“首页原图”位置，补充参考路径说明。

---

## 2026-12-08 22:45:00

- 时间：2026-12-08 22:45:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> 这是我的界面的图片。不要私自修改我的项目报告文档，我自己截图插入进去就可以。

- 产出/修改：停止修改项目报告文档；后续只提供截图素材与填写内容，由本人自行插入。

---

## 2026-12-09 10:00:00

- 时间：2026-12-09 10:00:00
- 模型：DeepSeek-V4.1-Flash
- 提示词内容：

> 这些是美图秀秀手机移动端的截图，可以借鉴实现页面。

- 产出/修改：查看参考截图，按移动端信息架构继续优化前台页面。

---

## 2026-12-09 13:47:24

- 模型：DeepSeek-V4.1-Flash
- 提示词内容：好的，创建可视化页面
- 产出：新增接口测试可视化页面（api-test.html + ztt_api_test.css + ztt_api_test.js）

## 2026-12-09 14:09:42

- 模型：DeepSeek-V4.1-Flash
- 提示词内容：我的github又打不开了（2.2.6 Git 提交记录截图）
- 产出：新增本地 Git 提交记录页面 git-log.html，无需 GitHub 即可截图

## 2026-12-09 14:14:29

- 模型：DeepSeek-V4.1-Flash
- 提示词内容：这个是Git 提交记录截图吗，需要全部截完吗。发布网址在线访问截图呢。
- 产出：部署美图秀秀项目到公网 https://37ongflqex1y8q9r0yl.traesite.cn（FunctionWeb，云端 mock 数据），确认 Git 截图无需全截

## 2026-12-09 15:20:47

- 模型：DeepSeek-V4.1-Flash
- 提示词内容：根据指导书检查项目报告还缺少什么、有什么错误；全栈 AGENTS 的内容根据三级项目的要求再加一些规则，然后检查这些规则有没有严格符合；查看我有什么错误、缺少；参考全栈初始化课程 https://spontaneous-valkyrie-4e4229.netlify.app/fullstack-init-lesson
- 产出/修改：① 对照指导书 + 全栈课程全面审计项目报告与代码合规性；② AGENTS.md 新增第十四节（Node.js 24+、每表 ≥8 条测试数据、/api/health、start.bat 规范、密钥安全含 Git 远程禁嵌 Token、database.html 验收、提交前自查清单）；③ ztt_init.sql 补足 ztt_users 至 8 条、ztt_categories 至 8 条，并同步追加 ztt_database.md；④ 清除 Git 远程地址中的明文 Token。

## 2026-12-09 15:35:00

- 模型：DeepSeek-V4.1-Flash
- 提示词内容：继续完成审计发现的缺失项修复：实现 database.html 数据库连接测试验收页；隔离辅助调试页避免被判为无关文件；登记新接口文档；本地启动验证。
- 产出/修改：① 新建 frontend/database.html（页头注释/viewport/页头主体页脚齐全）+ css/ztt_database.css + js/ztt_database.js，调用 POST /api/db/test-connection，成功显示 MySQL 版本、失败显示错误信息、不白屏、控制台输出 [数据库测试] 日志；② backend/app.js 新增 POST /api/db/test-connection 路由，config/ztt_db.js 新增 ztt_testCustomConnection（一次性连接、不污染连接池，开启 allowPublicKeyRetrieval 以兼容 MySQL 8/9 默认 caching_sha2_password），ztt_interface.md 追加第 14 节接口说明；③ api-test.html / db-schema.html / git-log.html 移至 frontend/devtools/ 并修正相对路径为 ../，about.html 新增「开发与验收」面板、index.html 顶部加低干扰 DB 小入口，AGENTS.md 14.3 同步为完成态；④ 本地启动验证：/api/health 返回 db=connected，正确凭据返回 version=9.0.1，错误密码返回 Access denied，浏览器冒烟测试渲染/失败提示/控制台日志 3/3 PASS。

## 2026-12-09 19:30:00

- 模型：DeepSeek-V4.1-Flash
- 提示词内容：好的，按这个方案改（按指导书逐项检查报告与代码后确认的修复方案）
- 产出/修改：① README.md 补发布链接（GitHub + 在线 + 本地地址），鉴权描述由「自定义 HMAC token」更正为 JWT（jsonwebtoken），Node.js 版本要求改为 24 及以上；② ztt_interface.md 追加「五、补充与更正」：接口总清单 23 条、补齐查询/修改个人资料与后台 CRUD 的请求参数和响应示例、更正统计示例为 8 用户 8 分类；③ ztt_database.md 追加「六、数据现状与完整初始化数据」：8 用户 / 8 分类 / 8 作品完整 INSERT，可按执行顺序重建；④ list.html、detail.html、profile.html、admin/index.html、admin/categories.html、admin/users.html、admin/works.html 共 10 个静态 img 补 onerror 本地占位图；⑤ 同步更新 24002120525-朱婷婷-interface.md、-database.md 提交版；⑥ 页面连通性复查 5/5 返回 200，img onerror 复查全部通过。
