# menu-master/frontend

> 知识库索引。源码路径：`menu-master/frontend/`

## 目录职责

主应用 Vue 3 + Qiankun 基座，端口 5100。

上级索引：[menu-master](../menu-master.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `src/` | [src.md](./frontend/src.md) | 目录 menu-master/frontend/src |

## 本目录文件

### `.env.example`

- **路径**：`menu-master/frontend/.env.example`
- **角色**：源文件
- **作用**：环境变量模板（不含密钥值）。
- **规模**：约 6 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `.env.local.example`

- **路径**：`menu-master/frontend/.env.local.example`
- **角色**：源文件
- **作用**：Vite 把 /api 代理到此地址（见 vite.config.js） | 用法：cp frontend/.env.local.example frontend/.env.local | 模式 A — docker compose up（frontend + api-main 同网络，推荐本地全栈）
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `.gitignore`

- **路径**：`menu-master/frontend/.gitignore`
- **角色**：源文件
- **作用**：源文件：.gitignore
- **规模**：约 5 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `Dockerfile`

- **路径**：`menu-master/frontend/Dockerfile`
- **角色**：源文件
- **作用**：容器镜像构建文件。
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `index.html`

- **路径**：`menu-master/frontend/index.html`
- **角色**：源文件
- **作用**：源文件：index.html
- **规模**：约 21 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `package.json`

- **路径**：`menu-master/frontend/package.json`
- **角色**：源文件
- **作用**：npm 包与脚本。
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `vite.config.js`

- **路径**：`menu-master/frontend/vite.config.js`
- **角色**：源文件
- **作用**：5100 端口，代理 /api 到 5200，并代理部分 /subapps/*。
- **规模**：约 55 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
