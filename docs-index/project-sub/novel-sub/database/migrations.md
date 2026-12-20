# project-sub/novel-sub/database/migrations

> 知识库索引。源码路径：`project-sub/novel-sub/database/migrations/`

## 目录职责

按文件名排序执行的增量 SQL。

上级索引：[project-sub/novel-sub/database](../database.md)

## 本目录文件

### `001_novel_create_fields.sql`

- **路径**：`project-sub/novel-sub/database/migrations/001_novel_create_fields.sql`
- **角色**：数据库迁移
- **作用**：novels 表扩展：创作向导基础字段 + setting_json
- **规模**：约 7 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `002_novel_enums.sql`

- **路径**：`project-sub/novel-sub/database/migrations/002_novel_enums.sql`
- **角色**：数据库迁移
- **作用**：小说枚举表与 novels 外键
- **规模**：约 8 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `003_novel_ai_sessions.sql`

- **路径**：`project-sub/novel-sub/database/migrations/003_novel_ai_sessions.sql`
- **角色**：数据库迁移
- **作用**：AI 会话（业务真源在 novel_db，不在 Agent 库）
- **规模**：约 33 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `004_ai_messages_session_cascade.sql`

- **路径**：`project-sub/novel-sub/database/migrations/004_ai_messages_session_cascade.sql`
- **角色**：数据库迁移
- **作用**：sequelize.sync({ alter: true }) 可能把 FK 改成无 CASCADE，删除会话会撞消息外键
- **规模**：约 8 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `005_novel_chapter_bodies.sql`

- **路径**：`project-sub/novel-sub/database/migrations/005_novel_chapter_bodies.sql`
- **角色**：数据库迁移
- **作用**：章节正文独立存储：列表/设定接口不带正文，只在进入单章时按章拉取
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `006_novel_story_overview.sql`

- **路径**：`project-sub/novel-sub/database/migrations/006_novel_story_overview.sql`
- **角色**：数据库迁移
- **作用**：小说概要：全书故事长文真源（数百～数千字），与短简介 summary 区分
- **规模**：约 3 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `007_novel_anomaly_reports.sql`

- **路径**：`project-sub/novel-sub/database/migrations/007_novel_anomaly_reports.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 007_novel_anomaly_reports.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `008_story_packages.sql`

- **路径**：`project-sub/novel-sub/database/migrations/008_story_packages.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 008_story_packages.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 79 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `009_plotlines.sql`

- **路径**：`project-sub/novel-sub/database/migrations/009_plotlines.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 009_plotlines.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `010_story_scripts.sql`

- **路径**：`project-sub/novel-sub/database/migrations/010_story_scripts.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 010_story_scripts.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `011_story_intent_shots.sql`

- **路径**：`project-sub/novel-sub/database/migrations/011_story_intent_shots.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 011_story_intent_shots.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `012_chapter_locks.sql`

- **路径**：`project-sub/novel-sub/database/migrations/012_chapter_locks.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 012_chapter_locks.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 38 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `013_style_preset.sql`

- **路径**：`project-sub/novel-sub/database/migrations/013_style_preset.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 013_style_preset.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 2 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `014_story_dialogues.sql`

- **路径**：`project-sub/novel-sub/database/migrations/014_story_dialogues.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 014_story_dialogues.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `015_story_snapshots.sql`

- **路径**：`project-sub/novel-sub/database/migrations/015_story_snapshots.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 015_story_snapshots.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 12 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `016_dialogue_choices.sql`

- **路径**：`project-sub/novel-sub/database/migrations/016_dialogue_choices.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 016_dialogue_choices.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `017_plotline_summary.sql`

- **路径**：`project-sub/novel-sub/database/migrations/017_plotline_summary.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 017_plotline_summary.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 2 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `018_novel_source_kind.sql`

- **路径**：`project-sub/novel-sub/database/migrations/018_novel_source_kind.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 018_novel_source_kind.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 2 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
