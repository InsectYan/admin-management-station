# menu-master/backend

> 知识库索引。源码路径：`menu-master/backend/`

## 目录职责

主应用 Egg.js BFF，端口 5200，库 admin_platform。

上级索引：[menu-master](../menu-master.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `app/` | [app.md](./backend/app.md) | 目录 menu-master/backend/app |
| `config/` | [config.md](./backend/config.md) | 目录 menu-master/backend/config |
| `scripts/` | [scripts.md](./backend/scripts.md) | 目录 menu-master/backend/scripts |

## 本目录文件

### `.env.example`

- **路径**：`menu-master/backend/.env.example`
- **角色**：源文件
- **作用**：环境变量模板（不含密钥值）。
- **规模**：约 39 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `.gitignore`

- **路径**：`menu-master/backend/.gitignore`
- **角色**：源文件
- **作用**：源文件：.gitignore
- **规模**：约 10 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `app.js`

- **路径**：`menu-master/backend/app.js`
- **角色**：源文件
- **作用**：启动时创建进程内缓存、执行 schemaSync、注入引导管理员。
- **规模**：约 13 行
- **引用了**：`menu-master/backend/app/lib/cache.js`、`menu-master/backend/app/lib/schemaSync.js`、`menu-master/backend/app/service/auth.js`
- **被引用**：无（或仅被框架按约定加载）

### `Dockerfile`

- **路径**：`menu-master/backend/Dockerfile`
- **角色**：源文件
- **作用**：容器镜像构建文件。
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `package.json`

- **路径**：`menu-master/backend/package.json`
- **角色**：源文件
- **作用**：npm 包与脚本。
- **规模**：约 33 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
