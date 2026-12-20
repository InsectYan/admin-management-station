# 仓库根目录

> 知识库索引。源码路径：`./`

## 目录职责

仓库根：聚合多个自包含应用，不含共享 Postgres。

总入口：[README.md](./README.md)

知识库自身说明见 `docs-index/README.md`。源码索引不收录 `docs-index/` 内部文件。

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `.cursor/` | [.cursor.md](.cursor.md) | Cursor 工作区配置。 |
| `deploy/` | [deploy.md](./deploy.md) | 已废弃的仓库级共享 infra，仅历史参考。 |
| `docs-project/` | [docs-project.md](./docs-project.md) | 平台级设计文档与端口登记。 |
| `menu-master/` | [menu-master.md](./menu-master.md) | 主应用：登录、菜单、用户权限、Qiankun 基座。 |
| `project-sub/` | [project-sub.md](./project-sub.md) | 子应用聚合目录，主应用启动时扫描 manifest。 |
| `skills/` | [skills.md](./skills.md) | 开发流程 Skill，定义加载顺序，不重复 rules 条文。 |

## 本目录文件

### `.cursorignore`

- **路径**：`.cursorignore`
- **角色**：源文件
- **作用**：Cursor 索引忽略依赖与构建产物。
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `.gitignore`

- **路径**：`.gitignore`
- **角色**：源文件
- **作用**：忽略 node_modules、dist、.env、运维工作目录等。
- **规模**：约 31 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `package.json`

- **路径**：`package.json`
- **角色**：源文件
- **作用**：仓库根占位 package，真正的应用依赖在各 app 的 frontend/backend/deploy。
- **规模**：约 12 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`README.md`
- **角色**：文档
- **作用**：工作区总说明：应用列表、端口、启动命令、规范入口。
- **规模**：约 106 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
