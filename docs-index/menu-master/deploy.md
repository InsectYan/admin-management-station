# menu-master/deploy

> 知识库索引。源码路径：`menu-master/deploy/`

## 目录职责

ams-main CLI 与 compose。

上级索引：[menu-master](../menu-master.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `bin/` | [bin.md](./deploy/bin.md) | 目录 menu-master/deploy/bin |
| `config/` | [config.md](./deploy/config.md) | 目录 menu-master/deploy/config |
| `scripts/` | [scripts.md](./deploy/scripts.md) | 目录 menu-master/deploy/scripts |

## 本目录文件

### `docker-compose.yml`

- **路径**：`menu-master/deploy/docker-compose.yml`
- **角色**：部署
- **作用**：主应用本地 Docker — 自包含栈（Postgres + API + 前端） | 启动：ams-main local（会先扫描 project-sub/ 同步子应用菜单）
- **规模**：约 87 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `package.json`

- **路径**：`menu-master/deploy/package.json`
- **角色**：部署
- **作用**：npm 包与脚本。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`menu-master/deploy/README.md`
- **角色**：部署
- **作用**：menu-master — 部署与 CLI
- **规模**：约 39 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
