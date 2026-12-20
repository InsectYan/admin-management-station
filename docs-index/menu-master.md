# menu-master

> 知识库索引。源码路径：`menu-master/`

## 目录职责

主应用：登录、菜单、用户权限、Qiankun 基座。

上级索引：[仓库根](./_root.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `backend/` | [backend.md](./menu-master/backend.md) | 主应用 Egg.js BFF，端口 5200，库 admin_platform。 |
| `database/` | [database.md](./menu-master/database.md) | 主库 admin_platform 基线与迁移。 |
| `deploy/` | [deploy.md](./menu-master/deploy.md) | ams-main CLI 与 compose。 |
| `frontend/` | [frontend.md](./menu-master/frontend.md) | 主应用 Vue 3 + Qiankun 基座，端口 5100。 |

## 本目录文件

### `.gitignore`

- **路径**：`menu-master/.gitignore`
- **角色**：源文件
- **作用**：源文件：.gitignore
- **规模**：约 10 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`menu-master/README.md`
- **角色**：文档
- **作用**：主应用说明：端口、启动、API 摘要、Qiankun 注册。
- **规模**：约 163 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
