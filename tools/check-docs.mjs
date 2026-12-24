#!/usr/bin/env node
/**
 * TokenSwitch docs consistency check.
 *
 * Verifies, over docs/:
 *   1. every internal link resolves to an existing page
 *   2. every content page is either listed in _sidebar.md or explicitly marked
 *      as a retired stub (the retirement banner)
 *   3. no page links to a retired stub (stubs exist only so old URLs survive)
 *   4. sidebar entries all point at files that exist
 *
 * Usage: node tools/check-docs.mjs
 * Exit code 1 on any failure.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');
const SIDEBAR = join(DOCS, '_sidebar.md');
const RETIRED_MARKER = '本页已下线';

/** Files that are docsify machinery, not content pages. */
const NON_CONTENT = new Set([
  '_sidebar.md',
  '_navbar.md',
  '_coverpage.md',
  'README.md',
]);

const failures = [];
const fail = (msg) => failures.push(msg);

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith('.') || entry === 'node_modules' || entry === '_media')
      continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith('.md')) out.push(full);
  }
  return out;
}

const pages = walk(DOCS);
const relPages = pages.map((p) => relative(DOCS, p).split('\\').join('/'));
const pageSet = new Set(relPages);

/** '/intro/architecture' -> 'intro/architecture.md'; '/' -> 'README.md' */
function routeToFile(route) {
  let r = route.split('#')[0].split('?')[0];
  if (!r.startsWith('/')) return null;
  r = r.slice(1);
  if (r === '') return 'README.md';
  if (r.endsWith('/')) return `${r}README.md`;
  if (r.endsWith('.md')) return r;
  return `${r}.md`;
}

const retired = new Set(
  relPages.filter((p) => readFileSync(join(DOCS, p), 'utf8').includes(RETIRED_MARKER)),
);

// ---------------------------------------------------------------- sidebar ---
if (!existsSync(SIDEBAR)) {
  fail('docs/_sidebar.md is missing');
}
const sidebarText = readFileSync(SIDEBAR, 'utf8');
const sidebarRoutes = new Set();
for (const m of sidebarText.matchAll(/\]\((\/[^)]*)\)/g)) {
  const file = routeToFile(m[1]);
  if (!file) continue;
  sidebarRoutes.add(file);
  if (!pageSet.has(file)) {
    fail(`_sidebar.md links to a missing page: ${m[1]} -> docs/${file}`);
  }
  if (retired.has(file)) {
    fail(`_sidebar.md still lists retired stub: ${m[1]}`);
  }
}

// ------------------------------------------------------------- link check ---
for (const page of relPages) {
  const text = readFileSync(join(DOCS, page), 'utf8');
  const isStub = retired.has(page);

  for (const m of text.matchAll(/\]\((\/[^)\s]*)\)/g)) {
    const route = m[1];
    if (route.startsWith('//')) continue; // protocol-relative external
    const file = routeToFile(route);
    if (!file) continue;
    if (!pageSet.has(file)) {
      fail(`docs/${page}: dead link ${route} (expected docs/${file})`);
      continue;
    }
    if (retired.has(file) && !isStub && page !== 'reference/retired.md') {
      fail(
        `docs/${page}: links to retired stub ${route}; link to the live page instead`,
      );
    }
  }

  // Relative .md links are not used by this site; flag them so they don't creep in.
  for (const m of text.matchAll(/\]\((\.{1,2}\/[^)\s]*\.md)\)/g)) {
    fail(`docs/${page}: relative link ${m[1]}; use an absolute route like /intro/architecture`);
  }
}

// ---------------------------------------------------------- orphan check ---
for (const page of relPages) {
  if (NON_CONTENT.has(page)) continue;
  if (retired.has(page)) continue;
  if (!sidebarRoutes.has(page)) {
    fail(`docs/${page} is not listed in _sidebar.md (add it, or mark it as a retired stub)`);
  }
}

// ------------------------------------------------------- product-fact drift ---
// These phrases represented implementations that no longer exist. Keep the
// check deliberately narrow: historical pages may mention them as history, but
// the exact current-user instructions below must never come back in live docs.
const staleProductPhrases = [
  '两个市场共用',
  'Router 与两个 Market',
  '按 token 计量计费已下线',
  '外部请求只能从 Router 的 Share URL 进来',
  '--password-stdin',
  '收入与提现',
  '申请 USDT（TRON）提现',
  '提现地址有 24 小时',
  'Router 自动装好 Client',
  'Router 会帮你把 Client 装好',
  'idle ──► locked',
  '/account/earnings/',
  '付费主机试用固定',
  '登录用邮箱验证码，没有密码',
  'TOKENSWITCH_ROUTER_IP_INTEL_ENDPOINTS',
  'Router 没有密码，只用邮箱验证码',
  '转账本身还要再收一次 6 位邮箱验证码',
  '系统给你的邮箱发 6 位验证码',
  '平台钱包由每个 Router 的 Owner 单独启用',
  '启用前付费拼车位仍按旧的',
  '付费位仍按旧的供应商预存与授信结算',
  '切换是单向的',
  '单向，不可回退',
  '平台钱包启用前仍是付费拼车位的资金轨道',
  '钱包启用前发布的付费',
  '试用期内 Token 上限默认 100 万',
  '/account/billing` 会自动跳',
];

for (const page of relPages) {
  if (retired.has(page)) continue;
  const text = readFileSync(join(DOCS, page), 'utf8');
  for (const phrase of staleProductPhrases) {
    if (text.includes(phrase)) {
      fail(`docs/${page}: stale product fact ${JSON.stringify(phrase)}; update the live wording or move it to an explicitly historical note`);
    }
  }
}

// ------------------------------------------------------------------ report ---
console.log(
  `checked ${relPages.length} pages (${retired.size} retired stubs, ${sidebarRoutes.size} sidebar entries)`,
);
if (failures.length === 0) {
  console.log('docs check: PASS');
  process.exit(0);
}
console.error(`\ndocs check: ${failures.length} problem(s)`);
for (const f of failures) console.error(`  - ${f}`);
process.exit(1);
