/**
 * 从 wiki 文本解析招式和特性的中文→英文 ID 映射
 * 用法: node scripts/parse-translations.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// ─── 解析招式 ────────────────────────────────────────────────────────────────
// 格式: {{Movelist/gen/ex|编号|中文名|日文名|英文名|...}}
function parseEnFromMovelist(line) {
  const m = line.match(/\{\{Movelist\/gen\/ex\|[^|]+\|([^|]+)\|[^|]+\|([^|]+)\|/);
  if (!m) return null;
  const zh = m[1].trim();
  const en = m[2].trim();
  // 跳过"变化/—"等非名字的条目，和 Z招式/超极巨（英文名太长或含空格无映射）
  if (!zh || !en || en === '—' || zh.startsWith('{{')) return null;
  // PS ID: 全小写无空格无连字符
  const id = en.toLowerCase().replace(/[^a-z0-9]/g, '');
  return { zh, id };
}

const moveRaw = readFileSync(join(root, 'pokemon-move-cn-translate.txt'), 'utf8');
const movePairs = [];
const moveIdxSeen = new Set();
for (const line of moveRaw.split('\n')) {
  const pair = parseEnFromMovelist(line);
  if (!pair) continue;
  if (moveIdxSeen.has(pair.zh)) continue; // 同名保留第一个（物理/特殊重复）
  moveIdxSeen.add(pair.zh);
  movePairs.push(pair);
}
console.log(`招式数量: ${movePairs.length}`);

// ─── 解析特性 ────────────────────────────────────────────────────────────────
// 格式: {{多譯名列表|{{a|简体中文名}}|{{a|繁体}}|日文|英文|...}}
function parseAbility(line) {
  // 匹配简体中文名和英文名
  const m = line.match(/\{\{多[譯译]名列表\|\{\{a\|([^}]+)\}\}\|\{\{a\|[^}]+\}\}\|[^|]+\|([^|]+)\|/);
  if (!m) return null;
  const zh = m[1].trim();
  const en = m[2].trim();
  if (!zh || !en) return null;
  const id = en.toLowerCase().replace(/[^a-z0-9]/g, '');
  return { zh, id };
}

const abilityRaw = readFileSync(join(root, 'pokemon-ability-cn-translate.txt'), 'utf8');
const abilityPairs = [];
const abilityIdxSeen = new Set();
for (const line of abilityRaw.split('\n')) {
  const pair = parseAbility(line);
  if (!pair) continue;
  if (abilityIdxSeen.has(pair.zh)) continue;
  abilityIdxSeen.add(pair.zh);
  abilityPairs.push(pair);
}
console.log(`特性数量: ${abilityPairs.length}`);

// ─── 解析道具 ────────────────────────────────────────────────────────────────
// 格式: 表格中每个道具占4行
// | {{I|中文名}}
// | 日文名
// | 英文名
// | 说明
function parseItems(text) {
  const lines = text.split('\n');
  const items = [];
  const seen = new Set();

  for (let i = 0; i < lines.length - 2; i++) {
    const line1 = lines[i].trim();
    const line2 = lines[i + 1].trim();
    const line3 = lines[i + 2].trim();

    // 匹配中文名: | {{I|中文名}}
    const zhMatch = line1.match(/^\|\s*\{\{I\|([^}]+)\}\}/);
    if (!zhMatch) continue;

    // 匹配日文名（跳过）
    if (!line2.startsWith('|')) continue;

    // 匹配英文名: | 英文名
    const enMatch = line3.match(/^\|\s*([A-Za-z][A-Za-z0-9\s\-'.]+?)(?:\s*$|\s*\|)/);
    if (!enMatch) continue;

    const zh = zhMatch[1].trim();
    const en = enMatch[1].trim();

    if (!zh || !en || en === '—') continue;

    // PS ID: 全小写无空格无连字符
    const id = en.toLowerCase().replace(/[^a-z0-9]/g, '');

    if (seen.has(zh)) continue;
    seen.add(zh);

    items.push({ zh, id });
  }

  return items;
}

const itemRaw = readFileSync(join(root, 'pokemon-item-cn-translate.txt'), 'utf8');
const itemPairs = parseItems(itemRaw);
console.log(`道具数量: ${itemPairs.length}`);

// ─── 生成 moves.ts ────────────────────────────────────────────────────────────
const movesTs = `/** 中文招式名 → PS ID（由 scripts/parse-translations.mjs 生成）*/
export const MOVE_ZH_TO_ID: Record<string, string> = {
${movePairs.map(({ zh, id }) => `  '${zh}': '${id}',`).join('\n')}
};

export function moveZhToId(name: string): string | undefined {
  return MOVE_ZH_TO_ID[name];
}
`;
writeFileSync(join(root, 'src/localization/zh-hans/moves.ts'), movesTs, 'utf8');
console.log('✅ 写入 src/localization/zh-hans/moves.ts');

// ─── 生成 abilities.ts ────────────────────────────────────────────────────────
const abilitiesTs = `/** 中文特性名 → PS ID（由 scripts/parse-translations.mjs 生成）*/
export const ABILITY_ZH_TO_ID: Record<string, string> = {
${abilityPairs.map(({ zh, id }) => `  '${zh}': '${id}',`).join('\n')}
};

export function abilityZhToId(name: string): string | undefined {
  return ABILITY_ZH_TO_ID[name];
}
`;

// 检查是否存在 abilities.ts，如不存在则创建
const abilitiesPath = join(root, 'src/localization/zh-hans/abilities.ts');
writeFileSync(abilitiesPath, abilitiesTs, 'utf8');
console.log('✅ 写入 src/localization/zh-hans/abilities.ts');

// ─── 生成 items.ts ────────────────────────────────────────────────────────────
const itemsTs = `/** 中文道具名 → PS ID（由 scripts/parse-translations.mjs 生成）*/
export const ITEM_ZH_TO_ID: Record<string, string> = {
${itemPairs.map(({ zh, id }) => `  '${zh}': '${id}',`).join('\n')}
};

export function itemZhToId(name: string): string | undefined {
  return ITEM_ZH_TO_ID[name];
}
`;

const itemsPath = join(root, 'src/localization/zh-hans/items.ts');
writeFileSync(itemsPath, itemsTs, 'utf8');
console.log('✅ 写入 src/localization/zh-hans/items.ts');

// ─── 输出 prompt 片段 ────────────────────────────────────────────────────────
// 为 prompt 生成紧凑的对照表（截取常用的，避免 prompt 过长）
const COMMON_MOVES = movePairs.slice(0, 200);
const movePromptStr = COMMON_MOVES.map(({ zh, id }) => `${zh}=${id}`).join(' | ');
console.log('\n--- moves prompt 片段（前200条）---');
console.log(movePromptStr.substring(0, 500) + '...');

const abilityPromptStr = abilityPairs.map(({ zh, id }) => `${zh}=${id}`).join(' | ');
console.log(`\n--- abilities prompt 片段（共${abilityPairs.length}条）---`);
console.log(abilityPromptStr.substring(0, 500) + '...');

const itemPromptStr = itemPairs.slice(0, 200).map(({ zh, id }) => `${zh}=${id}`).join(' | ');
console.log(`\n--- items prompt 片段（前200条，共${itemPairs.length}条）---`);
console.log(itemPromptStr.substring(0, 500) + '...');

