import Anthropic from '@anthropic-ai/sdk';

/**
 * Tool: extract_battle_params
 * 将自然语言战斗描述解析为结构化参数
 * 系统提示 + Tool Schema 会被加 cache_control，达到 ~1024 tokens 后自动缓存
 */
export const EXTRACT_BATTLE_PARAMS_TOOL: Anthropic.Tool = {
  name: 'extract_battle_params',
  description: `从用户的自然语言输入中提取宝可梦对战伤害计算所需的结构化参数。
支持中文和英文输入。
中文宝可梦名示例：烈咬陆鲨→garchomp，铠甲鸟龟→corviknight，超梦→mewtwo
中文招式名示例：地震→earthquake，龙爪→dragonclaw，冰柱针→iciclecrash
中文性格名示例：固执→adamant，大胆→bold，腼腆→modest，怯懦→timid
EV速记：满攻=252攻击，满防=252防御，满速=252速度，满HP=252HP
"252攻固执" 表示 攻击252EV + 固执性格`,
  input_schema: {
    type: 'object' as const,
    properties: {
      attacker: {
        type: 'object',
        description: '进攻方宝可梦参数',
        properties: {
          species: {
            type: 'string',
            description: 'Pokemon Showdown 格式的宝可梦英文ID（全小写，无空格），如 "garchomp"、"corviknight"、"garchompmega"',
          },
          level: {
            type: 'integer',
            description: '等级，默认50',
            minimum: 1,
            maximum: 100,
          },
          nature: {
            type: 'string',
            description: 'PS格式性格名（全小写），如 "adamant"、"modest"、"bold"、"timid"',
          },
          ability: {
            type: 'string',
            description: 'PS格式特性名，如 "roughskin"、"intimidate"、"adaptability"',
          },
          item: {
            type: 'string',
            description: 'PS格式道具名，如 "choiceband"、"lifeorb"、"leftovers"',
          },
          evs: {
            type: 'object',
            description: '努力值分配（每项0-252，总计≤510）',
            properties: {
              hp:  { type: 'integer', minimum: 0, maximum: 252 },
              atk: { type: 'integer', minimum: 0, maximum: 252 },
              def: { type: 'integer', minimum: 0, maximum: 252 },
              spa: { type: 'integer', minimum: 0, maximum: 252 },
              spd: { type: 'integer', minimum: 0, maximum: 252 },
              spe: { type: 'integer', minimum: 0, maximum: 252 },
            },
          },
          ivs: {
            type: 'object',
            description: '个体值（默认全31，通常无需填写）',
            properties: {
              hp:  { type: 'integer', minimum: 0, maximum: 31 },
              atk: { type: 'integer', minimum: 0, maximum: 31 },
              def: { type: 'integer', minimum: 0, maximum: 31 },
              spa: { type: 'integer', minimum: 0, maximum: 31 },
              spd: { type: 'integer', minimum: 0, maximum: 31 },
              spe: { type: 'integer', minimum: 0, maximum: 31 },
            },
          },
          boosts: {
            type: 'object',
            description: '能力等级变化（-6到+6）',
            properties: {
              atk: { type: 'integer', minimum: -6, maximum: 6 },
              def: { type: 'integer', minimum: -6, maximum: 6 },
              spa: { type: 'integer', minimum: -6, maximum: 6 },
              spd: { type: 'integer', minimum: -6, maximum: 6 },
              spe: { type: 'integer', minimum: -6, maximum: 6 },
            },
          },
          status: {
            type: 'string',
            description: '异常状态（无状态时省略此字段）：brn(灼伤)、par(麻痹)、slp(睡眠)、frz(冰冻)、psn(中毒)、tox(剧毒)',
            enum: ['brn', 'par', 'slp', 'frz', 'psn', 'tox'],
          },
          teraType: {
            type: 'string',
            description: '太晶属性，如 "fire"、"water"、"dragon"（需同时设 isTera:true）',
          },
          isTera: {
            type: 'boolean',
            description: '是否太晶化',
          },
        },
        required: ['species'],
      },
      defender: {
        type: 'object',
        description: '防守方宝可梦参数，字段同 attacker',
        properties: {
          species: { type: 'string' },
          level:   { type: 'integer', minimum: 1, maximum: 100 },
          nature:  { type: 'string' },
          ability: { type: 'string' },
          item:    { type: 'string' },
          evs: {
            type: 'object',
            properties: {
              hp:  { type: 'integer', minimum: 0, maximum: 252 },
              atk: { type: 'integer', minimum: 0, maximum: 252 },
              def: { type: 'integer', minimum: 0, maximum: 252 },
              spa: { type: 'integer', minimum: 0, maximum: 252 },
              spd: { type: 'integer', minimum: 0, maximum: 252 },
              spe: { type: 'integer', minimum: 0, maximum: 252 },
            },
          },
          ivs: {
            type: 'object',
            properties: {
              hp:  { type: 'integer', minimum: 0, maximum: 31 },
              atk: { type: 'integer', minimum: 0, maximum: 31 },
              def: { type: 'integer', minimum: 0, maximum: 31 },
              spa: { type: 'integer', minimum: 0, maximum: 31 },
              spd: { type: 'integer', minimum: 0, maximum: 31 },
              spe: { type: 'integer', minimum: 0, maximum: 31 },
            },
          },
          boosts: {
            type: 'object',
            properties: {
              atk: { type: 'integer', minimum: -6, maximum: 6 },
              def: { type: 'integer', minimum: -6, maximum: 6 },
              spa: { type: 'integer', minimum: -6, maximum: 6 },
              spd: { type: 'integer', minimum: -6, maximum: 6 },
              spe: { type: 'integer', minimum: -6, maximum: 6 },
            },
          },
          status:  {
            type: 'string',
            description: '异常状态（无状态时省略此字段）',
            enum: ['brn', 'par', 'slp', 'frz', 'psn', 'tox'],
          },
          teraType: { type: 'string' },
          isTera:  { type: 'boolean' },
        },
        required: ['species'],
      },
      move: {
        type: 'string',
        description: 'PS格式招式ID（全小写，无空格），如 "earthquake"、"flamethrower"、"dragondance"',
      },
      generation: {
        type: 'integer',
        description: '世代（1-9，默认9）',
        minimum: 1,
        maximum: 9,
      },
      field: {
        type: 'object',
        description: '场地条件',
        properties: {
          weather: {
            type: 'string',
            description: '天气（无天气时省略此字段）：sunnyday(晴天)、raindance(雨天)、sandstorm(沙暴)、hail(冰雹)、snow(雪天)、primordialsea(大雨)、desolateland(烈日)、deltastream(德尔塔气流)',
            enum: ['sunnyday', 'raindance', 'sandstorm', 'hail', 'snow', 'primordialsea', 'desolateland', 'deltastream'],
          },
          terrain: {
            type: 'string',
            description: '地形（无地形时省略此字段）：electricterrain(电气场地)、grassyterrain(青草场地)、mistyterrain(薄雾场地)、psychicterrain(精神场地)',
            enum: ['electricterrain', 'grassyterrain', 'mistyterrain', 'psychicterrain'],
          },
          attackerSideConditions: {
            type: 'object',
            description: '进攻方场地条件',
            properties: {
              reflect:     { type: 'boolean', description: '反射壁' },
              lightscreen: { type: 'boolean', description: '光之壁' },
              auroraveil:  { type: 'boolean', description: '极光幕' },
            },
          },
          defenderSideConditions: {
            type: 'object',
            description: '防守方场地条件',
            properties: {
              reflect:     { type: 'boolean', description: '反射壁' },
              lightscreen: { type: 'boolean', description: '光之壁' },
              auroraveil:  { type: 'boolean', description: '极光幕' },
            },
          },
          isCritical: {
            type: 'boolean',
            description: '是否为要害一击',
          },
          isGravity: {
            type: 'boolean',
            description: '是否处于重力场',
          },
        },
      },
      uncertainty: {
        type: 'string',
        description: '若输入存在歧义或缺少关键信息，在此说明假设条件',
      },
    },
    required: ['attacker', 'defender', 'move'],
  },
};
