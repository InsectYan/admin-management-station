#!/usr/bin/env node
/**
 * 从 analysis.json 生成 docs-index 目录镜像。
 * 用法：先 node docs-index/_tools/analyze.mjs，再 node docs-index/_tools/generate.mjs
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..', '..');
const analysisPath = join(__dirname, 'analysis.json');
const purposesPath = join(__dirname, 'purposes.json');
const outRoot = join(repoRoot, 'docs-index');
const PURPOSE_OVERRIDE = existsSync(purposesPath)
  ? JSON.parse(readFileSync(purposesPath, 'utf8'))
  : {};

const SKIP_NAME = new Set(['.env', '.env.local', '.env.development']);
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.mp4', '.webm', '.svg', '.ico']);
const SKIP_SUFFIX = ['.log', '.pid'];

function shouldSkip(path) {
  const name = path.split('/').pop();
  if (SKIP_NAME.has(name)) return true;
  if (SKIP_SUFFIX.some(s => name.endsWith(s))) return true;
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.')).toLowerCase() : '';
  if (SKIP_EXT.has(ext)) return true;
  if (path.includes('/test-project/fitness-agent/')) return true;
  if (path.includes('/backend/app/data/refmods/')) return true;
  if (path.includes('/backend/app/public/covers/') && !name.startsWith('.')) return true;
  if (path.includes('/cartoon-sub/data/outputs/')) return true;
  if (name.startsWith('_inventory-') || name.startsWith('.inventory-')) return true;
  return false;
}

function camelFromFile(file) {
  const base = file.replace(/\.[^.]+$/, '');
  return base.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function pascal(name) {
  const c = camelFromFile(name);
  return c.charAt(0).toUpperCase() + c.slice(1);
}

function roleOf(path) {
  if (path.endsWith('router.js')) return '路由表';
  if (path.includes('/controller/')) return 'Controller';
  if (path.includes('/service/')) return 'Service';
  if (path.includes('/model/')) return 'Model';
  if (path.includes('/middleware/')) return '中间件';
  if (path.includes('/backend/app/lib/')) return '后端工具库';
  if (path.includes('/views/')) return '页面';
  if (path.includes('/components/')) return '前端组件';
  if (path.includes('/composables/')) return '组合式函数';
  if (path.includes('/services/')) return '前端 API 封装';
  if (path.includes('/stores/')) return '前端状态';
  if (path.includes('/database/migrations/')) return '数据库迁移';
  if (path.endsWith('init.sql')) return '数据库基线';
  if (path.includes('/database/tables/')) return '表资产';
  if (path.includes('/deploy/')) return '部署';
  if (path.endsWith('.md') || path.endsWith('.MD')) return '文档';
  if (path.endsWith('.mdc')) return '开发规则';
  if (path.endsWith('subapp.manifest.json')) return '子应用清单';
  return '源文件';
}

function inferPurpose(rec) {
  const p = rec.path;
  const name = p.split('/').pop();
  if (PURPOSE_OVERRIDE[p]) return PURPOSE_OVERRIDE[p];
  const comment = (rec.comment || '').replace(/\s+/g, ' ').trim();
  if (comment && comment.length > 8 && !comment.startsWith('-') && comment !== '/' && !comment.startsWith('/node_modules') && !comment.startsWith('Dependencies')) {
    return comment.slice(0, 180);
  }
  if (p.endsWith('router.js') && rec.routes?.length) {
    return `HTTP 路由入口，登记 ${rec.routes.length} 条接口，转发到对应 Controller。`;
  }
  if (p.includes('/controller/')) {
    if (rec.actions?.length) {
      return `HTTP 控制器，方法：${rec.actions.slice(0, 12).join('、')}${rec.actions.length > 12 ? ' 等' : ''}。`;
    }
    return `${pascal(name)} 控制器：校验入参、调用 Service、组装 HTTP 响应。`;
  }
  if (p.includes('/service/execution/engines/')) {
    return `测试执行引擎 ${name.replace('.js', '')}，由 engineRegistry 按方案码调度。`;
  }
  if (p.includes('/service/execution/validators/')) {
    return `测试验证器 ${name.replace('.js', '')}，由 vsRegistry 按验证标准调度。`;
  }
  if (p.includes('/service/execution/runners/')) {
    return `执行期 runner ${name.replace('.js', '')}，被引擎或编排器调用。`;
  }
  if (p.includes('/service/')) {
    if (rec.actions?.length) {
      return `业务服务，方法：${rec.actions.slice(0, 12).join('、')}${rec.actions.length > 12 ? ' 等' : ''}。`;
    }
    return `${pascal(name)} 业务服务：编排模型、外部调用与事务。`;
  }
  if (p.includes('/model/')) {
    const table = rec.tableName || name.replace('.js', '');
    return `Sequelize 模型，映射表 \`${table}\`（Egg 按文件名自动加载）。`;
  }
  if (p.includes('/backend/app/lib/') && rec.exportNames?.length) {
    return `后端工具库，导出：${rec.exportNames.slice(0, 10).join('、')}${rec.exportNames.length > 10 ? ' 等' : ''}。`;
  }
  if (p.includes('/middleware/')) {
    return `Egg 中间件 ${name.replace('.js', '')}。`;
  }
  if (p.includes('/views/') && p.endsWith('.vue')) {
    return `路由页面 ${name.replace('.vue', '')}，由 frontend/src/router 挂载。`;
  }
  if (p.includes('/components/') && p.endsWith('.vue')) {
    return `可复用界面组件 ${name.replace('.vue', '')}。`;
  }
  if (p.includes('/composables/')) {
    return `前端组合式逻辑 ${name}。`;
  }
  if (p.includes('/frontend/src/services/')) {
    return `前端请求封装 ${name}，经 apiConfig/api.js 访问本应用 BFF。`;
  }
  if (p.includes('/database/migrations/')) {
    return `增量迁移 ${name}，由 schemaSync 在启动时按文件名排序执行。`;
  }
  if (p.endsWith('init.sql')) {
    return '数据库基线 DDL，启动 schemaSync 与 db:init 都会执行。';
  }
  if (p.endsWith('表说明.md')) {
    return `数据表说明：${p.split('/').slice(-2, -1)[0]}。`;
  }
  if (p.endsWith('subapp.manifest.json')) {
    return '子应用接入清单：端口、菜单名、Qiankun 入口，由 sync-subapps.mjs 扫描。';
  }
  if (p.endsWith('schemaSync.js')) {
    return '启动时执行 init.sql/migrations，并对齐 ORM 与库表。';
  }
  if (p.endsWith('agentProxy.js')) {
    return '转发 Agent 平台 Skill 调用；业务 BFF 不内嵌 LLM Loop。';
  }
  if (name === 'app.js') return 'Egg 启动钩子：缓存、schemaSync、种子账号等。';
  if (name === 'main.js') return '前端入口：挂载 Vue、路由、样式与 Qiankun 生命周期。';
  if (name === 'vite.config.js') return 'Vite 开发服务器、端口与 /api 代理。';
  if (name === 'docker-compose.yml') return '本应用自包含栈：Postgres + API + 前端。';
  if (name === 'run.mjs') return 'ams-* CLI 任务调度。';
  if (name.endsWith('.vue')) return `Vue 单文件组件 ${name}。`;
  if (name.endsWith('.css')) return `样式文件 ${name}。`;
  if (name.endsWith('.md') || name.endsWith('.MD')) return `说明文档 ${name}。`;
  if (name === 'package.json') return 'npm 包与脚本。';
  if (name.startsWith('Dockerfile')) return '容器镜像构建文件。';
  if (name === '.env.example' || name === '.env.local.example') return '环境变量模板（不含密钥值）。';
  return `${roleOf(p)}：${name}`;
}

function dirPurpose(dir) {
  const map = {
    '.': '仓库根：聚合多个自包含应用，不含共享 Postgres。',
    '.cursor': 'Cursor 工作区配置。',
    '.cursor/rules': 'Cursor 开发规则，改代码前先对照。',
    'docs-project': '平台级设计文档与端口登记。',
    skills: '开发流程 Skill，定义加载顺序，不重复 rules 条文。',
    deploy: '已废弃的仓库级共享 infra，仅历史参考。',
    'menu-master': '主应用：登录、菜单、用户权限、Qiankun 基座。',
    'menu-master/backend': '主应用 Egg.js BFF，端口 5200，库 admin_platform。',
    'menu-master/backend/app/controller': '主应用 HTTP 控制器。',
    'menu-master/backend/app/service': '主应用业务服务。',
    'menu-master/backend/app/model': '主应用 ORM 模型。',
    'menu-master/backend/app/lib': '主应用启动同步、缓存、TOTP。',
    'menu-master/frontend': '主应用 Vue 3 + Qiankun 基座，端口 5100。',
    'menu-master/frontend/src/views': '主应用页面。',
    'menu-master/frontend/src/components': '主应用布局与侧栏组件。',
    'menu-master/frontend/src/qiankun': '子应用注册、入口解析、样式隔离。',
    'menu-master/database': '主库 admin_platform 基线与迁移。',
    'menu-master/deploy': 'ams-main CLI 与 compose。',
    'project-sub': '子应用聚合目录，主应用启动时扫描 manifest。',
    'project-sub/novel-sub': '小说创作平台，5101/5201/5301，novel_db。',
    'project-sub/testgen-sub': 'AI 智能测试平台，5102/5202/5302，testgen_db。',
    'project-sub/ops-sub': '运维管理平台，5103/5203/5303，ops_db。',
    'project-sub/precheck-sub': 'ComfyUI 预检，5104/5204/5304，precheck_db。',
    'project-sub/cartoon-sub': 'AI 视频/漫剧，5105/5205/5305，cartoon_db。',
  };
  if (map[dir]) return map[dir];
  if (dir.endsWith('/backend')) return 'Egg.js BFF：路由、控制器、服务、模型、启动同步。';
  if (dir.endsWith('/frontend')) return 'Vue 3 + Vite 前端，可独立运行或被 Qiankun 加载。';
  if (dir.endsWith('/database')) return 'init.sql、migrations，以及可选 tables 种子。';
  if (dir.endsWith('/deploy')) return 'docker-compose 与 ams-* CLI。';
  if (dir.endsWith('/docs')) return '本应用架构、变更与设计说明。';
  if (dir.includes('/controller')) return 'HTTP 控制器目录。';
  if (dir.includes('/service')) return '业务服务目录。';
  if (dir.includes('/model')) return 'ORM 模型目录。';
  if (dir.includes('/views')) return '路由页面目录。';
  if (dir.includes('/components')) return '前端组件目录。';
  if (dir.includes('/migrations')) return '按文件名排序执行的增量 SQL。';
  if (dir.includes('/tables/')) return '单表 DDL、种子与表说明。';
  return `目录 ${dir}`;
}

function mdLink(fromDoc, targetPath) {
  return `\`${targetPath}\``;
}

function listOrNone(items, limit = 12) {
  if (!items || !items.length) return '无（或仅被框架按约定加载）';
  const shown = items.slice(0, limit).map(x => `\`${x}\``);
  if (items.length > limit) shown.push(`…共 ${items.length} 项`);
  return shown.join('、');
}

function indexPathForDir(dir) {
  if (dir === '.') return join(outRoot, '_root.md');
  return join(outRoot, dir + '.md');
}

function parentIndex(dir) {
  if (dir === '.') return 'README.md';
  const parent = posix.dirname(dir);
  if (parent === '.') return '_root.md';
  return posix.relative(dir, parent === '.' ? '_root.md' : parent + '.md') || 'README.md';
}

const analysis = JSON.parse(readFileSync(analysisPath, 'utf8'));
const files = analysis.files.filter(f => !shouldSkip(f.path));
const byPath = new Map(files.map(f => [f.path, f]));

function extractActions(text) {
  const names = [];
  const re = /^  (?:async\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*\(/gm;
  let m;
  while ((m = re.exec(text))) {
    const n = m[1];
    if (['if', 'for', 'while', 'switch', 'catch', 'function', 'constructor'].includes(n)) continue;
    names.push(n);
  }
  return [...new Set(names)];
}

function extractTableName(text, fallback) {
  const named = text.match(/tableName:\s*['"]([^'"]+)['"]/);
  if (named) return named[1];
  const defined = text.match(/model\.define\(\s*['"]([^'"]+)['"]/);
  if (defined) return defined[1];
  return fallback;
}

function extractExportNames(text) {
  const names = [];
  const block = text.match(/module\.exports\s*=\s*\{([\s\S]*?)\n\}/);
  if (block) {
    const re = /([A-Za-z_][A-Za-z0-9_]*)\s*(?:,|$)/g;
    let m;
    while ((m = re.exec(block[1]))) names.push(m[1]);
  }
  const re2 = /(?:module\.)?exports\.([A-Za-z0-9_]+)\s*=/g;
  let m2;
  while ((m2 = re2.exec(text))) names.push(m2[1]);
  return [...new Set(names)];
}

for (const rec of files) {
  if (!rec.path.endsWith('.js')) continue;
  const full = join(repoRoot, rec.path);
  if (!existsSync(full) || rec.size > 800000) continue;
  let text = '';
  try { text = readFileSync(full, 'utf8'); } catch { continue; }
  if (rec.path.includes('/backend/app/model/')) {
    rec.tableName = extractTableName(text, rec.path.split('/').pop().replace('.js', ''));
  }
  if (rec.path.includes('/backend/app/controller/') || rec.path.includes('/backend/app/service/')) {
    rec.actions = extractActions(text);
  }
  if (rec.path.includes('/backend/app/lib/')) {
    rec.exportNames = extractExportNames(text);
  }
}

function eggNameCandidates(appRoot, kind, name) {
  const snake = name.replace(/[A-Z]/g, s => '_' + s.toLowerCase()).replace(/^_/, '');
  const lowerFirst = name.charAt(0).toLowerCase() + name.slice(1);
  return [
    `${appRoot}/backend/app/${kind}/${name}.js`,
    `${appRoot}/backend/app/${kind}/${snake}.js`,
    `${appRoot}/backend/app/${kind}/${lowerFirst}.js`,
  ];
}

for (const rec of files) {
  if (!rec.path.includes('/backend/') || !rec.path.endsWith('.js')) continue;
  const full = join(repoRoot, rec.path);
  if (!existsSync(full) || rec.size > 800000) continue;
  let text = '';
  try { text = readFileSync(full, 'utf8'); } catch { continue; }
  const appRoot = rec.path.split('/backend/')[0];
  const extraLocal = [];
  const svcRe = /(?:ctx|this\.ctx|this)\.service\.([A-Za-z0-9_]+)/g;
  const modelRe = /(?:ctx|this\.ctx|this)\.model\.([A-Za-z0-9_]+)/g;
  let m;
  while ((m = svcRe.exec(text))) {
    for (const cand of eggNameCandidates(appRoot, 'service', m[1])) {
      if (byPath.has(cand) && cand !== rec.path) extraLocal.push(cand);
    }
  }
  while ((m = modelRe.exec(text))) {
    for (const cand of eggNameCandidates(appRoot, 'model', m[1])) {
      if (byPath.has(cand) && cand !== rec.path) extraLocal.push(cand);
    }
  }
  rec.localRefs = [...new Set([...(rec.localRefs || []), ...extraLocal])];
}

// Egg convention reverse refs
const extraRefs = new Map();
function addExtra(target, from) {
  if (!extraRefs.has(target)) extraRefs.set(target, new Set());
  extraRefs.get(target).add(from);
}

for (const rec of files) {
  if (rec.path.endsWith('/app/router.js') || rec.path.endsWith('\\app\\router.js')) {
    const appRoot = rec.path.replace(/\/backend\/app\/router\.js$/, '');
    const routerText = existsSync(join(repoRoot, rec.path))
      ? readFileSync(join(repoRoot, rec.path), 'utf8')
      : '';
    const re = /controller\.([A-Za-z0-9_]+)/g;
    let m;
    const seen = new Set();
    while ((m = re.exec(routerText))) seen.add(m[1]);
    for (const ctrl of seen) {
      const candidates = [
        `${appRoot}/backend/app/controller/${ctrl}.js`,
        `${appRoot}/backend/app/controller/${ctrl.replace(/[A-Z]/g, s => '_' + s.toLowerCase())}.js`,
      ];
      for (const c of candidates) {
        if (byPath.has(c)) addExtra(c, rec.path);
      }
    }
    const routerRec = byPath.get(rec.path);
    if (routerRec) {
      const ctrlPaths = [];
      for (const ctrl of seen) {
        const candidates = [
          `${appRoot}/backend/app/controller/${ctrl}.js`,
          `${appRoot}/backend/app/controller/${ctrl.replace(/[A-Z]/g, s => '_' + s.toLowerCase())}.js`,
        ];
        for (const c of candidates) {
          if (byPath.has(c)) ctrlPaths.push(c);
        }
      }
      routerRec.localRefs = [...new Set([...(routerRec.localRefs || []), ...ctrlPaths])];
    }
  }
}

for (const rec of files) {
  if (!rec.path.includes('/backend/app/')) continue;
  const full = join(repoRoot, rec.path);
  if (!existsSync(full) || rec.size > 800000) continue;
  let text = '';
  try { text = readFileSync(full, 'utf8'); } catch { continue; }
  const appRoot = rec.path.split('/backend/')[0];
  const svcRe = /(?:ctx|this\.ctx|this)\.service\.([A-Za-z0-9_]+)/g;
  const modelRe = /(?:ctx|this\.ctx|this)\.model\.([A-Za-z0-9_]+)/g;
  let m;
  while ((m = svcRe.exec(text))) {
    const name = m[1];
    const snake = name.replace(/[A-Z]/g, s => '_' + s.toLowerCase()).replace(/^_/, '');
    for (const cand of [
      `${appRoot}/backend/app/service/${name}.js`,
      `${appRoot}/backend/app/service/${snake}.js`,
    ]) {
      if (byPath.has(cand)) addExtra(cand, rec.path);
    }
  }
  while ((m = modelRe.exec(text))) {
    const name = m[1];
    const snake = name.replace(/[A-Z]/g, s => '_' + s.toLowerCase()).replace(/^_/, '');
    const lowerFirst = name.charAt(0).toLowerCase() + name.slice(1);
    for (const cand of [
      `${appRoot}/backend/app/model/${name}.js`,
      `${appRoot}/backend/app/model/${snake}.js`,
      `${appRoot}/backend/app/model/${lowerFirst}.js`,
    ]) {
      if (byPath.has(cand)) addExtra(cand, rec.path);
    }
  }
}

for (const rec of files) {
  for (const target of rec.localRefs || []) addExtra(target, rec.path);
}

const dirs = new Map();
for (const rec of files) {
  const dir = rec.path.includes('/') ? rec.path.slice(0, rec.path.lastIndexOf('/')) : '.';
  if (!dirs.has(dir)) dirs.set(dir, []);
  dirs.get(dir).push(rec);
}

// ensure ancestor dirs exist
for (const dir of [...dirs.keys()]) {
  let cur = dir;
  while (cur && cur !== '.') {
    const parent = cur.includes('/') ? cur.slice(0, cur.lastIndexOf('/')) : '.';
    if (!dirs.has(parent)) dirs.set(parent, []);
    cur = parent;
  }
}
if (!dirs.has('.')) dirs.set('.', []);

const childDirs = new Map();
for (const dir of dirs.keys()) {
  const parent = dir === '.' ? null : (dir.includes('/') ? dir.slice(0, dir.lastIndexOf('/')) : '.');
  if (parent === null) continue;
  if (!childDirs.has(parent)) childDirs.set(parent, []);
  childDirs.get(parent).push(dir);
}

function writeDirDoc(dir) {
  const recs = (dirs.get(dir) || []).slice().sort((a, b) => a.path.localeCompare(b.path));
  const children = (childDirs.get(dir) || []).slice().sort();
  const title = dir === '.' ? '仓库根目录' : dir;
  const lines = [];
  lines.push(`# ${title}`);
  lines.push('');
  lines.push(`> 知识库索引。源码路径：\`${dir === '.' ? './' : dir + '/'}\``);
  lines.push('');
  lines.push('## 目录职责');
  lines.push('');
  lines.push(dirPurpose(dir));
  lines.push('');
  if (dir !== '.') {
    const parent = dir.includes('/') ? dir.slice(0, dir.lastIndexOf('/')) : '.';
    const parentDoc = parent === '.' ? '../_root.md' : '../' + parent.split('/').pop() + '.md';
    // compute relative from docs-index/{dir}.md to parent index
    const from = dir + '.md';
    const to = parent === '.' ? '_root.md' : parent + '.md';
    lines.push(`上级索引：[${parent === '.' ? '仓库根' : parent}](${posixRelative(from, to)})`);
    lines.push('');
  } else {
    lines.push('总入口：[README.md](./README.md)');
    lines.push('');
    lines.push('知识库自身说明见 `docs-index/README.md`。源码索引不收录 `docs-index/` 内部文件。');
    lines.push('');
  }

  if (children.length) {
    lines.push('## 子目录');
    lines.push('');
    lines.push('| 子目录 | 索引 | 说明 |');
    lines.push('|--------|------|------|');
    for (const child of children) {
      const from = dir === '.' ? '_root.md' : dir + '.md';
      const to = child + '.md';
      lines.push(`| \`${child.split('/').pop()}/\` | [${child.split('/').pop()}.md](${posixRelative(from, to)}) | ${dirPurpose(child)} |`);
    }
    lines.push('');
  }

  lines.push('## 本目录文件');
  lines.push('');
  if (!recs.length) {
    lines.push('本层没有独立源文件，内容在子目录中。');
    lines.push('');
  }

  for (const rec of recs) {
    const extra = [...(extraRefs.get(rec.path) || [])];
    const referencedBy = [...new Set([...(rec.referencedBy || []), ...extra])].sort();
    const localRefs = rec.localRefs || [];
    lines.push(`### \`${rec.path.split('/').pop()}\``);
    lines.push('');
    lines.push(`- **路径**：\`${rec.path}\``);
    lines.push(`- **角色**：${roleOf(rec.path)}`);
    lines.push(`- **作用**：${inferPurpose(rec)}`);
    if (rec.lines) lines.push(`- **规模**：约 ${rec.lines} 行`);
    if (rec.exports?.length) lines.push(`- **导出**：${rec.exports.slice(0, 16).map(x => `\`${x}\``).join('、')}`);
    if (rec.routes?.length) {
      const shown = rec.routes.slice(0, 20).map(r => `\`${r}\``).join('、');
      lines.push(`- **路由/路径**：${shown}${rec.routes.length > 20 ? ` …共 ${rec.routes.length} 条` : ''}`);
    }
    lines.push(`- **引用了**：${listOrNone(localRefs)}`);
    lines.push(`- **被引用**：${listOrNone(referencedBy)}`);
    if (rec.path.includes('/backend/app/controller/')) {
      const svc = rec.path.replace('/controller/', '/service/');
      if (byPath.has(svc)) lines.push(`- **对应服务**：\`${svc}\``);
    }
    if (rec.path.includes('/backend/app/service/') && rec.path.endsWith('.js')) {
      const ctrl = rec.path.replace('/service/', '/controller/');
      if (byPath.has(ctrl)) lines.push(`- **对应控制器**：\`${ctrl}\``);
    }
    lines.push('');
  }

  if (dir === 'project-sub/testgen-sub/test-project') {
    lines.push('## 样例工程（目录级）');
    lines.push('');
    lines.push('`fitness-agent/` 是联调用的被测样例仓，文件量大，不逐文件展开。排查测试执行时先看 `backend/app/lib/fitnessAgentRoot.js`、`cliRunner.js` 与 `docs/设计-Agent联调配置.md`。');
    lines.push('');
  }
  if (dir.endsWith('/backend/app/data') || dir.includes('/refmods')) {
    lines.push('参考图运行时数据目录，按 pack id 存放 png 与 meta.json，由 `service/refmod.js` 读写。');
    lines.push('');
  }

  lines.push('## 修改本目录时');
  lines.push('');
  lines.push('同步更新本索引：文件职责、引用关系、路由/表名。规则见 `.cursor/rules/docs-index-sync.mdc`。');
  lines.push('');

  const outFile = indexPathForDir(dir);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, lines.join('\n'), 'utf8');
}

function posixRelative(fromFile, toFile) {
  const fromDir = posix.dirname(fromFile);
  let rel = posix.relative(fromDir, toFile);
  if (!rel.startsWith('.')) rel = './' + rel;
  return rel;
}

let count = 0;
for (const dir of [...dirs.keys()].sort()) {
  writeDirDoc(dir);
  count += 1;
}

writeFileSync(join(__dirname, 'generated-dirs.json'), JSON.stringify({ dirCount: count, fileCount: files.length }, null, 2));
console.log(JSON.stringify({ dirCount: count, fileCount: files.length }, null, 2));
