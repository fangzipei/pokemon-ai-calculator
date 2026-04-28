import * as fs from 'fs';
import * as path from 'path';

const INPUT_FILE = path.resolve(__dirname, '../pokemon-cn-translate.txt');
const OUTPUT_FILE = path.resolve(__dirname, '../src/localization/zh-hans/pokemon.ts');

interface PokemonEntry {
  number: string;
  english: string;
  psId: string;
  zhNames: string[]; // all Chinese name variants
}

function englishToPsId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[\s\-.':’]/g, '')  // Mr. Mime → mrmime, Ho-Oh → hooh
    .replace(/[♀♂]/g, m => m === '♀' ? 'f' : 'm'); // Nidoran♀ → nidoranf
}

function stripWikiMarkup(text: string): string {
  return text
    .replace(/'''(.+?)'''/g, '$1')     // '''粗体''' → 粗体
    .replace(/\[\[.*?\|(.*?)\]\]/g, '$1') // [[link|text]] → text
    .replace(/\[\[(.*?)\]\]/g, '$1')   // [[text]] → text
    .replace(/<ref[^>]*>.*?<\/ref>/g, '') // <ref>...</ref>
    .replace(/<ref[^>]*\/>/g, '')      // <ref ... />
    .replace(/<br\s*\/?>/g, '')        // <br>
    .replace(/\{\{tt\|.*?\}\}/g, '')   // {{tt|...}}
    .replace(/&mdash;/g, '')           // &mdash;
    .replace(/&nbsp;/g, ' ')           // &nbsp;
    .replace(/-\{(.*?)\}-/g, (_, content) => {
      // -{鐡斑葉<br>铁斑叶}- → extract simplified (after <br>)
      const parts = content.split(/<br\s*\/?>/);
      return parts.length > 1 ? parts[1].trim() : parts[0].trim();
    })
    .trim();
}

function parseLine(line: string): PokemonEntry | null {
  const match = line.match(/\{\{pokelist\/lang\|(.+?)\}\}/);
  if (!match) return null;

  const raw = match[1];
  const fields = raw.split('|');

  const number = fields[0]?.trim();
  if (!number || number === '&nbsp;egg') return null; // skip egg
  if (number === '000') return null; // skip "Pokémon" entry

  // Fields layout (after number):
  // [1] = Traditional Chinese (任天堂)
  // [2] = Simplified Chinese (may be empty, or have prefix like tw=, hk=, cn=)
  // ... more Chinese variants with prefixes
  // Then: Japanese, English, French, German, Korean, Russian, Thai, Hindi, ...
  // Key-value fields: jroma=, kroma=, vi=, es=, it=

  const zhNames: string[] = [];
  let japanese = '';
  let english = '';

  // Parse fields after number
  let i = 1;
  let foundJapanese = false;
  let foundEnglish = false;

  while (i < fields.length) {
    let field = fields[i].trim();

    // Skip key=value fields (jroma=, kroma=, vi=, es=, it=)
    if (/^[a-z]+=/.test(field)) {
      i++;
      continue;
    }

    field = stripWikiMarkup(field);

    if (!field) {
      i++;
      continue;
    }

    // Check for prefix markers (tw=, hk=, cn=, tw-cn=, tw-hk=, zh=)
    const prefixMatch = field.match(/^(tw|hk|cn|tw-cn|tw-hk|zh)=(.*)$/);
    if (prefixMatch) {
      const value = stripWikiMarkup(prefixMatch[2]);
      if (value && value !== '—') {
        zhNames.push(value);
      }
      i++;
      continue;
    }

    // Detect Japanese (contains katakana/hiragana)
    if (!foundJapanese && /[぀-ゟ゠-ヿ]/.test(field)) {
      japanese = field;
      foundJapanese = true;
      i++;
      continue;
    }

    // After Japanese, next Latin-script field is English
    if (foundJapanese && !foundEnglish && /^[A-Za-z\s\-.':’♀♂0-9]+$/.test(field)) {
      english = field;
      foundEnglish = true;
      i++;
      break; // done, don't need remaining fields
    }

    // Before Japanese → Chinese name variant
    if (!foundJapanese) {
      if (/[一-鿿㐀-䶿]/.test(field)) {
        zhNames.push(field);
      }
    }

    i++;
  }

  if (!english || !number) return null;

  const psId = englishToPsId(english);

  // Deduplicate Chinese names
  const uniqueZh = [...new Set(zhNames.filter(n => n.length > 0))];

  return { number, english, psId, zhNames: uniqueZh };
}

// --- Main ---
const raw = fs.readFileSync(INPUT_FILE, 'utf-8');
const lines = raw.split('\n');

const entries: PokemonEntry[] = [];
for (const line of lines) {
  const entry = parseLine(line);
  if (entry) entries.push(entry);
}

console.log(`Parsed ${entries.length} Pokemon entries`);

// Build mapping: zhName → psId
const mapping: Map<string, string> = new Map();
for (const entry of entries) {
  for (const zh of entry.zhNames) {
    if (!mapping.has(zh)) {
      mapping.set(zh, entry.psId);
    }
  }
}

console.log(`Total Chinese→English mappings: ${mapping.size}`);

// Spot checks
const checks = [
  ['妙蛙种子', 'bulbasaur'],
  ['喷火龙', 'charizard'],
  ['耿鬼', 'gengar'],
  ['班基拉斯', 'tyranitar'],
  ['多龙巴鲁托', 'dragapult'],
  ['皮卡丘', 'pikachu'],
];
for (const [zh, expected] of checks) {
  const actual = mapping.get(zh);
  const status = actual === expected ? 'OK' : `FAIL (got ${actual})`;
  console.log(`  ${zh} → ${actual} [${status}]`);
}

// Generate TypeScript output
const sortedEntries = [...mapping.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh'));

let output = `/**
 * 中文宝可梦名 → Pokemon Showdown ID
 * 自动生成自宝可梦百科 wiki 数据，共 ${mapping.size} 条映射
 * 生成命令：npx tsx scripts/parse-wiki-pokemon.ts
 */
export const POKEMON_ZH_TO_EN: Record<string, string> = {\n`;

for (const [zh, psId] of sortedEntries) {
  output += `  '${zh}': '${psId}',\n`;
}

output += `};\n\n`;
output += `/**
 * 手动补充的别名/俗称/特殊形态映射
 * wiki 数据只包含标准名称，这里补充竞技常用的非官方叫法和形态变体
 */
export const POKEMON_ZH_ALIASES: Record<string, string> = {
  // 常用俗称
  '龙头地鼠': 'excadrill',
  '幽尾玄鱼': 'dragapult',
  '钢铠鸦': 'corviknight',
  '三首恶龙': 'hydreigon',
  '三头龙': 'hydreigon',
  '沙螳螂': 'scizor',
  '卡比兽': 'snorlax',
  '胖可丁': 'wigglytuff',

  // Mega 进化
  'mega耿鬼': 'gengarmega',
  'mega喷火龙x': 'charizardmegax',
  'mega喷火龙y': 'charizardmegay',
  'mega班基拉斯': 'tyranitarmega',
  'mega巨金怪': 'metagrossmega',
  'mega路卡利欧': 'lucariomega',
  'mega沙奈朵': 'gardevoirmega',
  'mega暴鲤龙': 'gyaradosmega',
  'mega大嘴娃': 'mawilemega',
  'mega袋龙': 'kangaskhanmega',
  'mega花叶蒂': 'floetteeternalmega',

  // 地区形态
  '阿罗拉九尾': 'ninetalesalola',
  '阿罗拉穿山王': 'sandslashalola',
  '阿罗拉雷丘': 'raichualola',
  '伽勒尔呆呆王': 'slowkinggalar',
  '伽勒尔大葱鸭': 'farfetchdgalar',

  // 特殊形态
  '花叶蒂永恒之花': 'floetteeternal',
  '花叶蒂-永恒之花': 'floetteeternal',
  '洗衣机洛托姆': 'rotomwash',
  '加热洛托姆': 'rotomheat',
  '除草洛托姆': 'rotommow',
  '冰箱洛托姆': 'rotomfrost',
  '电扇洛托姆': 'rotomfan',
};\n\n`;

output += `// 合并导出
const ALL_POKEMON_ZH: Record<string, string> = { ...POKEMON_ZH_TO_EN, ...POKEMON_ZH_ALIASES };
export default ALL_POKEMON_ZH;\n\n`;

output += `export function pokemonZhToId(name: string): string | undefined {
  return ALL_POKEMON_ZH[name];
}\n`;

fs.writeFileSync(OUTPUT_FILE, output, 'utf-8');
console.log(`\nGenerated: ${OUTPUT_FILE}`);
