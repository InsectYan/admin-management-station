# menu-master/database/migrations

> 知识库索引。源码路径：`menu-master/database/migrations/`

## 目录职责

按文件名排序执行的增量 SQL。

上级索引：[menu-master/database](../database.md)

## 本目录文件

### `001_subapp_registry.sql`

- **路径**：`menu-master/database/migrations/001_subapp_registry.sql`
- **角色**：数据库迁移
- **作用**：增量迁移：子应用注册表（已有库执行一次即可）
- **规模**：约 31 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `002_testgen_subapp.sql`

- **路径**：`menu-master/database/migrations/002_testgen_subapp.sql`
- **角色**：数据库迁移
- **作用**：增量迁移：AI智能测试平台子应用（testgen-sub）
- **规模**：约 19 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `003_platform_users.sql`

- **路径**：`menu-master/database/migrations/003_platform_users.sql`
- **角色**：数据库迁移
- **作用**：AUTH-0：平台用户（签发 JWT，子应用只验 token）
- **规模**：约 15 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `004_auth1_mfa_audit.sql`

- **路径**：`menu-master/database/migrations/004_auth1_mfa_audit.sql`
- **角色**：数据库迁移
- **作用**：AUTH-1：MFA 字段 + 管理操作审计（用户仍只在 menu-master）
- **规模**：约 20 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `005_github_token.sql`

- **路径**：`menu-master/database/migrations/005_github_token.sql`
- **角色**：数据库迁移
- **作用**：个人信息：GitHub PAT，供运维子应用拉仓 / 列 tag，接口永不回传明文
- **规模**：约 6 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `006_aliyun_credentials.sql`

- **路径**：`menu-master/database/migrations/006_aliyun_credentials.sql`
- **角色**：数据库迁移
- **作用**：个人信息：阿里云账号，供运维部署 / AgentRun；接口不回传 AccessKey Secret 明文
- **规模**：约 7 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `007_password_hint.sql`

- **路径**：`menu-master/database/migrations/007_password_hint.sql`
- **角色**：数据库迁移
- **作用**：登录密码提示：改密必填；登录页可按用户名查询提示（非密码本身）
- **规模**：约 5 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `008_cartoon_precheck_icons.sql`

- **路径**：`menu-master/database/migrations/008_cartoon_precheck_icons.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 008_cartoon_precheck_icons.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 6 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `009_platform_roles.sql`

- **路径**：`menu-master/database/migrations/009_platform_roles.sql`
- **角色**：数据库迁移
- **作用**：账号类型与按子应用划分的角色。role 列保留给旧数据，鉴权以 account_type 为准。
- **规模**：约 35 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

### `010_project_members.sql`

- **路径**：`menu-master/database/migrations/010_project_members.sql`
- **角色**：数据库迁移
- **作用**：增量迁移 010_project_members.sql，由 schemaSync 在启动时按文件名排序执行。
- **规模**：约 11 行
- **引用了**：无（或仅被框架按约定加载）
- **被引用**：无（或仅被框架按约定加载）

## 修改本目录时

同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。
