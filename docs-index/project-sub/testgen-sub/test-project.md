# project-sub/testgen-sub/test-project

> 知识库索引。源码路径：`project-sub/testgen-sub/test-project/`

## 目录职责

目录 project-sub/testgen-sub/test-project

上级索引：[project-sub/testgen-sub](../testgen-sub.md)

## 子目录

| 子目录 | 索引 | 说明 |
|--------|------|------|
| `lejian-business-service/` | [lejian-business-service.md](./test-project/lejian-business-service.md) | 目录 project-sub/testgen-sub/test-project/lejian-business-service |
| `lejian-wx-miniapp/` | [lejian-wx-miniapp.md](./test-project/lejian-wx-miniapp.md) | 目录 project-sub/testgen-sub/test-project/lejian-wx-miniapp |
| `scripts/` | [scripts.md](./test-project/scripts.md) | 目录 project-sub/testgen-sub/test-project/scripts |

## 本目录文件

### `cases-all.json`

- **路径**：`project-sub/testgen-sub/test-project/cases-all.json`
- **角色**：源文件
- **作用**：源文件：cases-all.json
- **规模**：约 8680 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `import-triad-cases.mjs`

- **路径**：`project-sub/testgen-sub/test-project/import-triad-cases.mjs`
- **角色**：源文件
- **作用**：三端用例注入 testgen-sub | 1) 软删现有 test_item_detail（is_active=false） | 2) 确保三项目存在 | 3) POST /api/fitness/items/manual 写入 cases-all.json | Usage: | set TESTGEN_BASE_URL=http://127.0.0.1:5
- **规模**：约 195 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `README.md`

- **路径**：`project-sub/testgen-sub/test-project/README.md`
- **角色**：文档
- **作用**：三端测试项目（FE / BE / AG）
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `triad-cases.md`

- **路径**：`project-sub/testgen-sub/test-project/triad-cases.md`
- **角色**：文档
- **作用**：三端测试用例目录（FE / BE / AG）
- **规模**：约 182 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 样例工程（目录级）

`fitness-agent/` 是联调用的被测样例仓，文件量大，不逐文件展开。排查测试执行时先看 `backend/app/lib/fitnessAgentRoot.js`、`cliRunner.js` 与 `docs/设计-Agent联调配置.md`。

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
