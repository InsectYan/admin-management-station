# project-sub/novel-sub/backend/app/model

> 知识库索引。源码路径：`project-sub/novel-sub/backend/app/model/`

## 目录职责

ORM 模型目录。

上级索引：[project-sub/novel-sub/backend/app](../app.md)

## 本目录文件

### `audienceCategory.js`

- **路径**：`project-sub/novel-sub/backend/app/model/audienceCategory.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `audience_categories`（Egg 按文件名自动加载）。
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `consistencyIssue.js`

- **路径**：`project-sub/novel-sub/backend/app/model/consistencyIssue.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `consistency_issues`（Egg 按文件名自动加载）。
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiReview.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `genreCategory.js`

- **路径**：`project-sub/novel-sub/backend/app/model/genreCategory.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `genre_categories`（Egg 按文件名自动加载）。
- **规模**：约 25 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `genreSubcategory.js`

- **路径**：`project-sub/novel-sub/backend/app/model/genreSubcategory.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `genre_subcategories`（Egg 按文件名自动加载）。
- **规模**：约 26 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `lengthCategory.js`

- **路径**：`project-sub/novel-sub/backend/app/model/lengthCategory.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `length_categories`（Egg 按文件名自动加载）。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `novel.js`

- **路径**：`project-sub/novel-sub/backend/app/model/novel.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `novels`（Egg 按文件名自动加载）。
- **规模**：约 72 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiReview.js`、`project-sub/novel-sub/backend/app/service/collaboration.js`、`project-sub/novel-sub/backend/app/service/dialogue.js`、`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/app/service/novelAnomaly.js`、`project-sub/novel-sub/backend/app/service/snapshot.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `novelAiMessage.js`

- **路径**：`project-sub/novel-sub/backend/app/model/novelAiMessage.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `novel_ai_messages`（Egg 按文件名自动加载）。
- **规模**：约 31 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiSession.js`

### `novelAiSession.js`

- **路径**：`project-sub/novel-sub/backend/app/model/novelAiSession.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `novel_ai_sessions`（Egg 按文件名自动加载）。
- **规模**：约 33 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiSession.js`

### `novelAnomalyReport.js`

- **路径**：`project-sub/novel-sub/backend/app/model/novelAnomalyReport.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `novel_anomaly_reports`（Egg 按文件名自动加载）。
- **规模**：约 32 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/novelAnomaly.js`

### `novelChapterBody.js`

- **路径**：`project-sub/novel-sub/backend/app/model/novelChapterBody.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `novel_chapter_bodies`（Egg 按文件名自动加载）。
- **规模**：约 26 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiReview.js`、`project-sub/novel-sub/backend/app/service/novel.js`、`project-sub/novel-sub/backend/app/service/novelAnomaly.js`、`project-sub/novel-sub/backend/app/service/snapshot.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `novelGenerationRecord.js`

- **路径**：`project-sub/novel-sub/backend/app/model/novelGenerationRecord.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `novel_generation_records`（Egg 按文件名自动加载）。
- **规模**：约 29 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/generationRecord.js`

### `novelTerm.js`

- **路径**：`project-sub/novel-sub/backend/app/model/novelTerm.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `novel_terms`（Egg 按文件名自动加载）。
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiReview.js`、`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `novelTheme.js`

- **路径**：`project-sub/novel-sub/backend/app/model/novelTheme.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `novel_themes`（Egg 按文件名自动加载）。
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `plotline.js`

- **路径**：`project-sub/novel-sub/backend/app/model/plotline.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `plotlines`（Egg 按文件名自动加载）。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/snapshot.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `storyActivity.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyActivity.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_activity`（Egg 按文件名自动加载）。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/collaboration.js`

### `storyChapterLock.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyChapterLock.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_chapter_locks`（Egg 按文件名自动加载）。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/collaboration.js`、`project-sub/novel-sub/backend/app/service/snapshot.js`

### `storyDialogue.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyDialogue.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_dialogues`（Egg 按文件名自动加载）。
- **规模**：约 22 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/dialogue.js`、`project-sub/novel-sub/backend/app/service/snapshot.js`

### `storyDialogueChoice.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyDialogueChoice.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_dialogue_choices`（Egg 按文件名自动加载）。
- **规模**：约 31 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/dialogue.js`、`project-sub/novel-sub/backend/app/service/snapshot.js`

### `storyDownstream.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyDownstream.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_downstreams`（Egg 按文件名自动加载）。
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `storyIntentShot.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyIntentShot.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_intent_shots`（Egg 按文件名自动加载）。
- **规模**：约 21 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/snapshot.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `storyMember.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyMember.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_members`（Egg 按文件名自动加载）。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/collaboration.js`

### `storyPackage.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyPackage.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_packages`（Egg 按文件名自动加载）。
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `storyPromotion.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyPromotion.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_promotions`（Egg 按文件名自动加载）。
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `storyScript.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storyScript.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_scripts`（Egg 按文件名自动加载）。
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/aiTurn.js`、`project-sub/novel-sub/backend/app/service/snapshot.js`、`project-sub/novel-sub/backend/app/service/storyDesk.js`

### `storySnapshot.js`

- **路径**：`project-sub/novel-sub/backend/app/model/storySnapshot.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `story_snapshots`（Egg 按文件名自动加载）。
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：`project-sub/novel-sub/backend/app/service/snapshot.js`

### `themeCategory.js`

- **路径**：`project-sub/novel-sub/backend/app/model/themeCategory.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `theme_categories`（Egg 按文件名自动加载）。
- **规模**：约 28 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `updatePace.js`

- **路径**：`project-sub/novel-sub/backend/app/model/updatePace.js`
- **角色**：Model
- **作用**：Sequelize 模型，映射表 `update_paces`（Egg 按文件名自动加载）。
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
