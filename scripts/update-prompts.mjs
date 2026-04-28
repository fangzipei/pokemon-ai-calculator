/**
 * 更新 prompts.ts，把招式/特性的硬编码对照替换为从 localization 动态生成
 */
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// ─── 读取现有映射（已是 TS，用正则提取 key→value）────────────────────────────
function extractMap(tsSource) {
  const map = {};
  for (const m of tsSource.matchAll(/'([^']+)':\s*'([^']+)'/g)) {
    map[m[1]] = m[2];
  }
  return map;
}

const movesTs   = readFileSync(join(root, 'src/localization/zh-hans/moves.ts'), 'utf8');
const abilityTs = readFileSync(join(root, 'src/localization/zh-hans/abilities.ts'), 'utf8');

const moves     = extractMap(movesTs);
const abilities = extractMap(abilityTs);

console.log(`招式: ${Object.keys(moves).length} 条`);
console.log(`特性: ${Object.keys(abilities).length} 条`);

// ─── 生成对照字符串（按 10 个一行格式化）────────────────────────────────────
function toPromptStr(map, perLine = 8) {
  const pairs = Object.entries(map).map(([zh, id]) => `${zh}=${id}`);
  const lines = [];
  for (let i = 0; i < pairs.length; i += perLine) {
    lines.push('  ' + pairs.slice(i, i + perLine).join(' | '));
  }
  return lines.join('\n');
}

const moveMappingStr    = toPromptStr(moves);
const abilityMappingStr = toPromptStr(abilities);

// ─── 读取并替换 prompts.ts ───────────────────────────────────────────────────
let src = readFileSync(join(root, 'src/claude/prompts.ts'), 'utf8');

// 1. 添加 import（如果还没有）
if (!src.includes("MOVE_ZH_TO_ID")) {
  src = src.replace(
    "import ALL_POKEMON_ZH from '../localization/zh-hans/pokemon';",
    `import ALL_POKEMON_ZH from '../localization/zh-hans/pokemon';
import { MOVE_ZH_TO_ID } from '../localization/zh-hans/moves';
import { ABILITY_ZH_TO_ID } from '../localization/zh-hans/abilities';`
  );
}

// 2. 添加动态字符串生成（如果还没有）
if (!src.includes("moveMappingStr")) {
  src = src.replace(
    "const pokemonMappingStr = Object.entries(ALL_POKEMON_ZH)",
    `const moveMappingStr = Object.entries(MOVE_ZH_TO_ID)
  .map(([zh, id]) => \`\${zh}=\${id}\`)
  .join(' | ');

const abilityMappingStr = Object.entries(ABILITY_ZH_TO_ID)
  .map(([zh, id]) => \`\${zh}=\${id}\`)
  .join(' | ');

const pokemonMappingStr = Object.entries(ALL_POKEMON_ZH)`
  );
}

// 3. 替换招式对照表（从 "### 招式 ID" 到 "### 性格 ID" 之间的内容）
const moveSection = `### 招式 ID（move）
- 全小写英文，无空格：earthquake, flamethrower, dracometeor
- 中文招式完整对照表（\${Object.keys(MOVE_ZH_TO_ID).length}条）：
\${moveMappingStr}`;

src = src.replace(
  /### 招式 ID（move）[\s\S]*?(?=### 性格 ID)/,
  moveSection + '\n\n'
);

// 4. 替换特性对照表（从 "### 特性 ID" 到 "### 道具 ID" 之间的内容）
const abilitySection = `### 特性 ID（ability）
- 中文特性完整对照表（\${Object.keys(ABILITY_ZH_TO_ID).length}条）：
\${abilityMappingStr}`;

src = src.replace(
  /### 特性 ID（ability）[\s\S]*?(?=### 道具 ID)/,
  abilitySection + '\n\n'
);

writeFileSync(join(root, 'src/claude/prompts.ts'), src, 'utf8');
console.log('✅ 更新 src/claude/prompts.ts 完成');
