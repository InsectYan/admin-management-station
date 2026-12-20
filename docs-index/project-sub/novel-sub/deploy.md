# project-sub/novel-sub/deploy

> 知识库索引。源码路径：`project-sub/novel-sub/deploy/`

## 目录职责

docker-compose 与 ams-* CLI。

上级索引：[project-sub/novel-sub](../novel-sub.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `bin/` | [bin.md](./deploy/bin.md) | 目录 project-sub/novel-sub/deploy/bin |
| `config/` | [config.md](./deploy/config.md) | 目录 project-sub/novel-sub/deploy/config |
| `scripts/` | [scripts.md](./deploy/scripts.md) | 目录 project-sub/novel-sub/deploy/scripts |

## 本目录文件

### `docker-compose.yml`

- **路径**：`project-sub/novel-sub/deploy/docker-compose.yml`
- **角色**：部署
- **作用**：novel-sub（app_key=novel）— 自包含 | 启动：cd novel-sub/deploy && npm link && ams-novel local
- **规模**：约 87 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `package.json`

- **路径**：`project-sub/novel-sub/deploy/package.json`
- **角色**：部署
- **作用**：npm 包与脚本。
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
