# project-sub/testgen-sub/database/migrations

> 知识库索引。源码路径：`project-sub/testgen-sub/database/migrations/`

## 目录职责

按文件名排序执行的增量 SQL。

上级索引：[project-sub/testgen-sub/database](../database.md)

## 本目录文件

### `001_add_agent_context.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/001_add_agent_context.sql`
- **角色**：数据库迁移
- **作用**：已有 testgen_db 升级：generation_jobs.agent_context（进度页 Agent 配置）
- **规模**：约 3 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `002_api_test_execution.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/002_api_test_execution.sql`
- **角色**：数据库迁移
- **作用**：接口测试执行扩展（apitest 迭代） | test_cases 已废弃，执行目标改为 test_item_detail.item_id（见 019_drop_test_cases.sql）
- **规模**：约 86 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `003_fitness_runtime.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/003_fitness_runtime.sql`
- **角色**：数据库迁移
- **作用**：Fitness 测试计划运行时表 + 执行层表（v4）
- **规模**：约 179 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `004_fitness_ddl_fix.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/004_fitness_ddl_fix.sql`
- **角色**：数据库迁移
- **作用**：已有库：对齐 generate-all-tables 注入与可空 scheme 字段
- **规模**：约 40 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `005_category_minor_scheme.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/005_category_minor_scheme.sql`
- **角色**：数据库迁移
- **作用**：子类默认 TS/VS 映射表 + 大类默认验证标准
- **规模**：约 17 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `006_item_exec_env.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/006_item_exec_env.sql`
- **角色**：数据库迁移
- **作用**：测试项：可执行环境 + 环境分层
- **规模**：约 38 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `007_ft_execution_env_seed.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/007_ft_execution_env_seed.sql`
- **角色**：数据库迁移
- **作用**：默认执行环境种子（E1 / ENV-01：归属 fitness-agent） | 依赖：tables/ft_execution_env/init.sql 补列或 migration 038 前已有 project_code（SchemaSync 补列在 afterTables 之前）。 | 唯一约束以 (project_code, name) 为准；勿再建全
- **规模**：约 37 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `008_ft_env_host_docker.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/008_ft_env_host_docker.sql`
- **角色**：数据库迁移
- **作用**：E1 修复：testgen Docker 内访问宿主机 fitness BFF 须用 host.docker.internal | ENV-01：按 project_code + name 作用域更新/插入
- **规模**：约 53 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `009_add_project_code.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/009_add_project_code.sql`
- **角色**：数据库迁移
- **作用**：为已有 Fitness 主表补 project_code 列（schemaSync 亦会从 init.sql 自动 ADD COLUMN）
- **规模**：约 23 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `009_e2_sample_seed.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/009_e2_sample_seed.sql`
- **角色**：数据库迁移
- **作用**：E2：C2-BOUND-004 样本集种子 + run_config（3× GET /health HTTP smoke） | 若 test_item_detail 未注入该用例（精简 seed），整段跳过，避免 FK 失败
- **规模**：约 62 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `010_e3_bnd_rep_seed.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/010_e3_bnd_rep_seed.sql`
- **角色**：数据库迁移
- **作用**：E3：B4-MEM-001 TS-02-BND 矩阵种子 + E4-STAB-001 TS-03-REP | 用例缺失时跳过，避免精简 seed 下 FK 失败
- **规模**：约 63 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `010_generic_taxonomy_t1_t12.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/010_generic_taxonomy_t1_t12.sql`
- **角色**：数据库迁移
- **作用**：010: 直接替换旧 A–H 大类 → 通用 T1–T12 | 注意：会删除旧 taxonomy 行；请先备份。适用于可重建种子环境。
- **规模**：约 176 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `010_item_project_name.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/010_item_project_name.sql`
- **角色**：数据库迁移
- **作用**：test_item_detail 补 project_name 展示字段
- **规模**：约 10 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `011_e4_chain_obs_seed.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/011_e4_chain_obs_seed.sql`
- **角色**：数据库迁移
- **作用**：E4：B6-HB-001 TS-05-CHAIN + C3-ALERT-001 TS-08-OBS 种子 | 用例缺失时跳过，避免精简 seed 下 FK 失败
- **规模**：约 73 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `012_item_scheme_backfill.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/012_item_scheme_backfill.sql`
- **角色**：数据库迁移
- **作用**：回填 test_item_detail 缺失的主/辅 TS/VS（init.sql 种子未写入 scheme 列，data.json 已有值）
- **规模**：约 14 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `013_e5_pair_seed.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/013_e5_pair_seed.sql`
- **角色**：数据库迁移
- **作用**：E5.2：C2-PAYLOAD-001 TS-06-PAIR 种子 | 用例缺失时跳过，避免精简 seed 下 FK 失败
- **规模**：约 59 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `014_e5_neg_plan_seed.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/014_e5_neg_plan_seed.sql`
- **角色**：数据库迁移
- **作用**：E5.3：E5-INJ-001 TS-07-NEG 种子 + E5 回归计划 | 用例缺失时跳过，避免精简 seed 下 FK 失败
- **规模**：约 78 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `015_e5_neg_item_fix.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/015_e5_neg_item_fix.sql`
- **角色**：数据库迁移
- **作用**：E5 修正：C1-SAFE-001 主方案为 TS-04-SET，对抗验收改用 E5-INJ-001 | 无目标用例时为空操作
- **规模**：约 38 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `016_e5_plan_dedupe.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/016_e5_plan_dedupe.sql`
- **角色**：数据库迁移
- **作用**：去重计划用例（E5 迁移修正 item_id 时可能产生重复行）
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `017_project_env_template.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/017_project_env_template.sql`
- **角色**：数据库迁移
- **作用**：项目管理 · 环境模板
- **规模**：约 24 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `018_generation_project_items.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/018_generation_project_items.sql`
- **角色**：数据库迁移
- **作用**：生成任务关联项目；测试项落库 generation_job_id
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `019_drop_test_cases.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/019_drop_test_cases.sql`
- **角色**：数据库迁移
- **作用**：废弃 test_cases，生成结果统一落 test_item_detail
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `020_config_template_tables.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/020_config_template_tables.sql`
- **角色**：数据库迁移
- **作用**：配置模板实例表（每模板一张，item_id 关联 test_item_detail） | 020: 在 Fitness 基表 seed 之后执行
- **规模**：约 112 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `021_api_template_and_sample_types.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/021_api_template_and_sample_types.sql`
- **角色**：数据库迁移
- **作用**：021: 接口请求模板 + 样本集类型（http / text / inject） | 用途：配置管理 · 接口模板管理；样本集多类型；用例注入字段与多样本执行
- **规模**：约 72 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `021_ft_env_cli_workspace.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/021_ft_env_cli_workspace.sql`
- **角色**：数据库迁移
- **作用**：CLI 工作区路径（fitness-agent 仓库根目录，容器内通常为 /fitness-agent）
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `022_ft_env_database_url.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/022_ft_env_database_url.sql`
- **角色**：数据库迁移
- **作用**：local-docker：CLI station 测试默认 DATABASE_URL（容器内访问宿主机 Postgres）
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `023_project_env_variable.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/023_project_env_variable.sql`
- **角色**：数据库迁移
- **作用**：项目管理 · 全局变量
- **规模**：约 18 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `024_ft_run_step_and_agent_audit.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/024_ft_run_step_and_agent_audit.sql`
- **角色**：数据库迁移
- **作用**：执行逐步明细 + Agent Skill 审计持久化（可观测链路 Phase 2）
- **规模**：约 44 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `025_api_template_generation_jobs.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/025_api_template_generation_jobs.sql`
- **角色**：数据库迁移
- **作用**：接口模板 AI 生成任务表
- **规模**：约 27 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `025_ft_run_scheme_sequence.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/025_ft_run_scheme_sequence.sql`
- **角色**：数据库迁移
- **作用**：辅方案串联执行：子 run 关联父 run
- **规模**：约 9 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `026_b4_persist_secondary_scheme.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/026_b4_persist_secondary_scheme.sql`
- **角色**：数据库迁移
- **作用**：B4-PERSIST-001：主方案 TS-02-BND 矩阵 + 辅方案 TS-05-CHAIN E2E 串联
- **规模**：约 7 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `026_generation_task_registry.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/026_generation_task_registry.sql`
- **角色**：数据库迁移
- **作用**：生成任务名称注册表（job_id ↔ task_name，供用例库筛选）
- **规模**：约 38 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `027_b4_persist_chain_config.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/027_b4_persist_chain_config.sql`
- **角色**：数据库迁移
- **作用**：B4-PERSIST-001 secondary TS-05-CHAIN config (ASCII-only for psql pipe)
- **规模**：约 6 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `027_generation_job_queue.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/027_generation_job_queue.sql`
- **角色**：数据库迁移
- **作用**：用例生成执行队列（仅保留等待中/进行中/已暂停；完成后删除）
- **规模**：约 21 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `028_tpl_api_ctx.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/028_tpl_api_ctx.sql`
- **角色**：数据库迁移
- **作用**：TPL-API-CTX：前置链路 + 接口模板批量文案（执行方案仍用 TS-05-CHAIN 引擎）
- **规模**：约 34 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `029_ft_api_template_preflight.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/029_ft_api_template_preflight.sql`
- **角色**：数据库迁移
- **作用**：接口模板：前置链路、外部入参、执行断言（poll/forbidden）
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `030_api_ctx_content_validation.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/030_api_ctx_content_validation.sql`
- **角色**：数据库迁移
- **作用**：TPL-API-CTX 内容验证：模板默认 VS、接口文案提取路径
- **规模**：约 21 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `031_api_ctx_turn_submit_poll.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/031_api_ctx_turn_submit_poll.sql`
- **角色**：数据库迁移
- **作用**：031: TPL-API-CTX turn submit 默认 poll + 唯一样本 client_turn_id + 文案提取路径
- **规模**：约 77 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `032_api_ctx_semantic_confidence.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/032_api_ctx_semantic_confidence.sql`
- **角色**：数据库迁移
- **作用**：032: TPL-API-CTX 语义置信度阈值说明（threshold_json.semantic_threshold）
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `033_api_ctx_poll_until_completed.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/033_api_ctx_poll_until_completed.sql`
- **角色**：数据库迁移
- **作用**：033: poll until_value 从 UI 默认 done 修正为 fitness-agent 实际 completed
- **规模**：约 13 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `034_api_ctx_poll_alias_groups.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/034_api_ctx_poll_alias_groups.sql`
- **角色**：数据库迁移
- **作用**：034: poll 动态终态别名组 — 跨 Agent 兼容 done/completed/success 等
- **规模**：约 27 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `035_ts05_api_scheme.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/035_ts05_api_scheme.sql`
- **角色**：数据库迁移
- **作用**：TS-05-API：前置链路+接口模板专用方案（与 TS-05-CHAIN 共用 ts05ChainEngine，execution_mode=api_ctx）
- **规模**：约 35 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `036_ft_api_template_timestamp_defaults.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/036_ft_api_template_timestamp_defaults.sql`
- **角色**：数据库迁移
- **作用**：修复 ft_api_template.created_at/updated_at：Sequelize sync 补列后可能 NOT NULL 且无 DEFAULT，导致 021 种子 INSERT 失败
- **规模**：约 11 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `037_api_template_export_schema.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/037_api_template_export_schema.sql`
- **角色**：数据库迁移
- **作用**：接口模板：可抛出字段声明（前置链路成功后供用例主请求使用）
- **规模**：约 7 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `038_ft_execution_env_project_code.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/038_ft_execution_env_project_code.sql`
- **角色**：数据库迁移
- **作用**：ENV-01: 执行环境按项目隔离，禁止跨项目落到 fitness 默认环境 | 幂等：可重复执行；配合 database/tables/ft_execution_env/init.sql 与 seed data.json
- **规模**：约 122 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `039_project_request_header.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/039_project_request_header.sql`
- **角色**：数据库迁移
- **作用**：项目管理 · 项目级默认请求头（全用例生效，用例配置 Headers 可覆盖）
- **规模**：约 16 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `040_item_latest_ft_run_id.sql`

- **路径**：`project-sub/testgen-sub/database/migrations/040_item_latest_ft_run_id.sql`
- **角色**：数据库迁移
- **作用**：用例维度「最新主执行」指针（单用例 launch / 计划批量均在创建主 run 时写回） | 语义：该 item 最近一次主方案 ft_run.id；辅方案子 run 不写此列 | 不回填历史；旧数据待下次执行后才有值
- **规模**：约 14 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
