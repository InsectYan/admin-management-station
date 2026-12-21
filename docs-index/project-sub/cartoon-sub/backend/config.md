# project-sub/cartoon-sub/backend/config

> 知识库索引。源码路径：`project-sub/cartoon-sub/backend/config/`

## 目录职责

Egg 默认配置、中间件顺序、数据库和预检地址。

上级索引：[project-sub/cartoon-sub/backend](../backend.md)

## 本目录文件

### `config.default.js`

- **路径**：`project-sub/cartoon-sub/backend/config/config.default.js`
- **角色**：源文件
- **作用**：BFF 默认配置：端口、Postgres、预检、ComfyUI、运维和 Agent 地址。
- **规模**：约 89 行
- **引用了**：`project-sub/cartoon-sub/backend/app/lib/httpError.js`
- **被引用**：无（或仅被框架按约定加载）

### `plugin.js`

- **路径**：`project-sub/cartoon-sub/backend/config/plugin.js`
- **角色**：源文件
- **作用**：启用 sequelize、cors、jwt 插件。
- **规模**：约 6 行
- **导出**：`sequelize`、`cors`、`jwt`
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
