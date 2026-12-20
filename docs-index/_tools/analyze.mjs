#!/usr/bin/env node
/**
 * Temporary analyzer: walk source files and extract local imports / reverse refs.
 * Output: docs-index/_build/analysis.json
 */
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..', '..');
const outDir = __dirname;
// analysis.json 写在 docs-index/_tools/，供 generate.mjs 读取

const SKIP_DIR = new Set([
  'node_modules', 'dist', 'coverage', '.git', 'logs', 'run',
  '.ops-deploy-work', '.ops-git-mirrors', '.ops-git-ssh',
  'docs-index',
]);
const SKIP_FILE = new Set(['package-lock.json']);
const SKIP_FILE_PREFIX = ['_inventory-', '.inventory-'];
const TEXT_EXT = new Set([
  '.js', '.mjs', '.cjs', '.vue', '.ts', '.sql', '.json', '.css', '.html',
  '.yml', '.yaml', '.md', '.mdc', '.ps1', '.sh', '.cmd', '.example',
]);

function walk(dir, acc = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const ent of entries) {
    if (ent.name.startsWith('.') && ent.name !== '.cursor' && ent.name !== '.env.example' && ent.name !== '.env.local.example' && ent.name !== '.gitignore' && ent.name !== '.dockerignore' && ent.name !== '.editorconfig') {
      if (ent.isDirectory() && ent.name !== '.cursor') continue;
    }
    const full = join(dir, ent.name);
    if (ent.isDirectory()) {
      if (SKIP_DIR.has(ent.name)) continue;
      walk(full, acc);
    } else if (ent.isFile()) {
      if (SKIP_FILE.has(ent.name)) continue;
      if (SKIP_FILE_PREFIX.some(p => ent.name.startsWith(p))) continue;
      acc.push(full);
    }
  }
  return acc;
}

function toPosix(p) {
  return p.replace(/\\/g, '/');
}

function firstComment(text, ext) {
  const lines = text.split(/\r?\n/).slice(0, 40);
  const comments = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t) {
      if (comments.length) break;
      continue;
    }
    if (t.startsWith('#!')) continue;
    if (t.startsWith('//')) comments.push(t.replace(/^\/\/\s?/, ''));
    else if (t.startsWith('*') || t.startsWith('/*')) comments.push(t.replace(/^\/?\*+\s?/, '').replace(/\*\/$/, '').trim());
    else if (t.startsWith('--')) comments.push(t.replace(/^--\s?/, ''));
    else if (t.startsWith('#')) comments.push(t.replace(/^#\s?/, ''));
    else if (ext === '.vue' && (t.startsWith('<') || t.startsWith('<!--'))) {
      if (t.startsWith('<!--')) comments.push(t.replace(/^<!--\s?/, '').replace(/-->$/, '').trim());
      else break;
    } else break;
  }
  return comments.filter(Boolean).slice(0, 6).join(' | ');
}

function extractImports(text, ext) {
  const refs = new Set();
  const patterns = [
    /(?:import|export)\s+(?:[^'"\n]+from\s+)?['"]([^'"]+)['"]/g,
    /require\(\s*['"]([^'"]+)['"]\s*\)/g,
    /import\(\s*['"]([^'"]+)['"]\s*\)/g,
    /from\s+['"]([^'"]+)['"]/g,
  ];
  if (['.js', '.mjs', '.cjs', '.vue', '.ts'].includes(ext)) {
    for (const re of patterns) {
      let m;
      while ((m = re.exec(text))) refs.add(m[1]);
    }
  }
  if (ext === '.vue') {
    const tagRe = /<([A-Z][A-Za-z0-9]+)/g;
    let m;
    while ((m = tagRe.exec(text))) refs.add('component:' + m[1]);
  }
  if (ext === '.sql') {
    const tableRe = /(?:CREATE TABLE(?: IF NOT EXISTS)?|ALTER TABLE|INSERT INTO|REFERENCES)\s+([a-zA-Z0-9_."]+)/gi;
    let m;
    while ((m = tableRe.exec(text))) refs.add('table:' + m[1].replace(/"/g, ''));
  }
  return [...refs];
}

function extractExports(text, ext) {
  const names = [];
  if (!['.js', '.mjs', '.cjs', '.vue'].includes(ext)) return names;
  const re = /export\s+(?:async\s+)?(?:function|const|class|let|var)\s+([A-Za-z0-9_]+)/g;
  let m;
  while ((m = re.exec(text))) names.push(m[1]);
  const re2 = /(?:module\.)?exports\.([A-Za-z0-9_]+)\s*=/g;
  while ((m = re2.exec(text))) names.push(m[1]);
  return [...new Set(names)];
}

function extractRoutes(text) {
  const routes = [];
  const re = /router\.(get|post|put|patch|delete)\(\s*['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(text))) routes.push(`${m[1].toUpperCase()} ${m[2]}`);
  return routes;
}

function extractVueRoutes(text) {
  const routes = [];
  const re = /path:\s*['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(text))) routes.push(m[1]);
  return routes;
}

const files = walk(repoRoot);
const records = [];
const byRel = new Map();

for (const full of files) {
  const rel = toPosix(relative(repoRoot, full));
  const ext = extname(full).toLowerCase() || (full.endsWith('.env.example') ? '.example' : '');
  let size = 0;
  try { size = statSync(full).size; } catch { /* ignore */ }
  let text = '';
  const readable = TEXT_EXT.has(ext) || rel.endsWith('.env.example') || rel.endsWith('.env.local.example') || rel.endsWith('.gitignore') || rel.endsWith('.dockerignore');
  if (readable && size < 800_000) {
    try { text = readFileSync(full, 'utf8'); } catch { text = ''; }
  }
  const rec = {
    path: rel,
    ext,
    size,
    lines: text ? text.split(/\r?\n/).length : 0,
    comment: text ? firstComment(text, ext) : '',
    imports: text ? extractImports(text, ext) : [],
    exports: text ? extractExports(text, ext) : [],
    routes: rel.endsWith('router.js') || rel.endsWith('router/index.js')
      ? (rel.endsWith('router.js') ? extractRoutes(text) : extractVueRoutes(text))
      : [],
  };
  records.push(rec);
  byRel.set(rel, rec);
}

function resolveLocal(fromRel, spec) {
  if (!spec.startsWith('.') && !spec.startsWith('/')) return null;
  const fromDir = dirname(fromRel);
  let target = spec.startsWith('/') ? spec.slice(1) : toPosix(join(fromDir, spec));
  const candidates = [
    target,
    target + '.js',
    target + '.mjs',
    target + '.vue',
    target + '.json',
    target + '/index.js',
    target + '/index.vue',
  ];
  for (const c of candidates) {
    if (byRel.has(c)) return c;
  }
  return target;
}

const reverse = new Map();
for (const rec of records) {
  rec.localRefs = [];
  rec.pkgRefs = [];
  for (const spec of rec.imports) {
    if (spec.startsWith('component:') || spec.startsWith('table:')) continue;
    const resolved = resolveLocal(rec.path, spec);
    if (resolved) {
      rec.localRefs.push(resolved);
      if (!reverse.has(resolved)) reverse.set(resolved, []);
      reverse.get(resolved).push(rec.path);
    } else if (!spec.startsWith('.')) {
      rec.pkgRefs.push(spec);
    }
  }
}

for (const rec of records) {
  rec.referencedBy = [...new Set(reverse.get(rec.path) || [])].sort();
}

const summary = {
  generatedAt: new Date().toISOString(),
  fileCount: records.length,
  files: records.sort((a, b) => a.path.localeCompare(b.path)),
};

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'analysis.json'), JSON.stringify(summary, null, 2));

const byTop = {};
for (const rec of records) {
  const top = rec.path.split('/')[0];
  byTop[top] = (byTop[top] || 0) + 1;
}
writeFileSync(join(outDir, 'summary.json'), JSON.stringify({ fileCount: records.length, byTop }, null, 2));
console.log(JSON.stringify({ fileCount: records.length, byTop }, null, 2));
