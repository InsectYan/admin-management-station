# project-sub/cartoon-sub/backend/app/middleware

> 知识库索引。源码路径：`project-sub/cartoon-sub/backend/app/middleware/`

## 目录职责

接口错误包装、登录会话、角色门禁和 LLM 会话。

上级索引：[project-sub/cartoon-sub/backend/app](../app.md)

## 本目录文件

### `api_error.js`

- **路径**：`project-sub/cartoon-sub/backend/app/middleware/api_error.js`
- **角色**：中间件
- **作用**：把接口异常写成统一 JSON。
- **规模**：约 41 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`
- **被引用**：无（或仅被框架按约定加载）

### `llm_session.js`

- **路径**：`project-sub/cartoon-sub/backend/app/middleware/llm_session.js`
- **角色**：中间件
- **作用**：读取请求里的 LLM 配置和最大 token。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `role_gate.js`

- **路径**：`project-sub/cartoon-sub/backend/app/middleware/role_gate.js`
- **角色**：中间件
- **作用**：按角色限制制作和只读接口。
- **规模**：约 87 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `session_auth.js`

- **路径**：`project-sub/cartoon-sub/backend/app/middleware/session_auth.js`
- **角色**：中间件
- **作用**：校验登录会话。
- **规模**：约 44 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
