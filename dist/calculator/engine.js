"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateDamage = calculateDamage;
const path_1 = __importDefault(require("path"));
const pokemon_builder_1 = require("./pokemon-builder");
const field_builder_1 = require("./field-builder");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const PS = require(path_1.default.resolve(process.cwd(), 'ps-bridge.js'));
const { Battle, Dex } = PS;
/**
 * 核心计算函数
 * 循环创建 16 次 Battle，覆盖随机档 [0.85, 1.00] 的全部 16 档伤害
 */
async function calculateDamage(params) {
    const gen = params.generation ?? 9;
    const formatid = `gen${gen}customgame`;
    // 1. 验证输入合法性
    (0, pokemon_builder_1.validateSpecies)(gen, params.attacker.species);
    (0, pokemon_builder_1.validateSpecies)(gen, params.defender.species);
    (0, pokemon_builder_1.validateMove)(gen, params.move);
    // 2. 构建 PokemonSet（需带招式字段，否则 Battle 会报错）
    const attackerSet = (0, pokemon_builder_1.buildPokemonSet)(params.attacker, params.move);
    const defenderSet = (0, pokemon_builder_1.buildPokemonSet)(params.defender);
    // 3. 创建单个 Battle 实例，通过覆盖 random 方法枚举全部 16 档伤害
    const battle = new Battle({
        formatid,
        send: () => { },
        seed: [0, 0, 0, 0],
    });
    battle.setPlayer('p1', {
        name: 'Attacker',
        team: [{ ...attackerSet }],
    });
    battle.setPlayer('p2', {
        name: 'Defender',
        team: [{ ...defenderSet }],
    });
    // 手动激活宝可梦（setPlayer 后宝可梦在 pokemon[0] 而非 active[0]）
    battle.actions.switchIn(battle.sides[0].pokemon[0], 0);
    battle.actions.switchIn(battle.sides[1].pokemon[0], 0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const attacker = battle.sides[0].active[0];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const defender = battle.sides[1].active[0];
    if (!attacker || !defender) {
        throw new Error('无法获取场上宝可梦实例，请检查宝可梦 ID 是否正确');
    }
    // 应用状态（必须在 switchIn 之后）
    if (params.attacker.status) {
        attacker.setStatus(params.attacker.status);
    }
    if (params.defender.status) {
        defender.setStatus(params.defender.status);
    }
    // 应用能力等级变化
    if (params.attacker.boosts) {
        for (const [stat, value] of Object.entries(params.attacker.boosts)) {
            if (value !== undefined) {
                attacker.boosts[stat] = value;
            }
        }
    }
    if (params.defender.boosts) {
        for (const [stat, value] of Object.entries(params.defender.boosts)) {
            if (value !== undefined) {
                defender.boosts[stat] = value;
            }
        }
    }
    // 应用太晶化
    if (params.attacker.isTera && params.attacker.teraType) {
        attacker.terastallized = params.attacker.teraType;
        attacker.teraType = params.attacker.teraType;
    }
    if (params.defender.isTera && params.defender.teraType) {
        defender.terastallized = params.defender.teraType;
        defender.teraType = params.defender.teraType;
    }
    // 应用场地条件
    (0, field_builder_1.applyFieldConditions)(battle, params.field);
    // 获取招式（禁止随机暴击，只在明确指定时才暴击）
    const dex = Dex.forGen(gen);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const moveData = dex.getActiveMove(params.move);
    moveData.willCrit = params.field?.isCritical === true;
    // 双打全体攻击招式威力 ×0.75（PS 的 getDamage 不自动处理）
    const isDoubles = params.field?.isDoubles !== false; // 默认双打
    if (isDoubles && moveData.target && ['allAdjacent', 'allAdjacentFoes'].includes(moveData.target)) {
        moveData.basePower = Math.floor(moveData.basePower * 0.75);
    }
    // 只计算最低档（roll=0）和最高档（roll=15），覆盖 battle.random 控制档位
    // getDamage 内部调用 this.battle.random(16) 取随机档，覆盖后可精确控制
    let isImmune = false;
    const attackerPokemon = attacker;
    const defenderPokemon = defender;
    // 最低档（85%）
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    battle.random = () => 0;
    const minDamage = battle.actions.getDamage(attacker, defender, moveData, true);
    if (minDamage === false) {
        isImmune = true;
    }
    let maxDamage = false;
    if (!isImmune) {
        // 最高档（100%）
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        battle.random = () => 15;
        maxDamage = battle.actions.getDamage(attacker, defender, moveData, true);
    }
    // 免疫情况
    if (isImmune) {
        const dex = Dex.forGen(gen);
        const moveName = dex.moves.get(params.move).name ?? params.move;
        const atkName = dex.species.get(params.attacker.species).name ?? params.attacker.species;
        const defName = dex.species.get(params.defender.species).name ?? params.defender.species;
        return {
            damage: {
                min: 0,
                max: 0,
                minPercent: 0,
                maxPercent: 0,
                rolls: [],
            },
            description: `${atkName} 的 ${moveName} 对 ${defName} 无效（属性免疫）`,
            isImmune: true,
        };
    }
    if (typeof minDamage !== 'number' || typeof maxDamage !== 'number') {
        throw new Error('无法计算伤害，请检查参数是否正确（招式可能固定伤害或数据异常）');
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const defMaxHP = defenderPokemon.maxhp;
    const minPercent = (minDamage / defMaxHP) * 100;
    const maxPercent = (maxDamage / defMaxHP) * 100;
    // 获取招式名称（用于描述）
    const dexForDesc = Dex.forGen(gen);
    const moveObj = dexForDesc.moves.get(params.move);
    const moveName = moveObj.name ?? params.move;
    // 构建描述字符串
    const description = (0, field_builder_1.buildDescription)(attackerPokemon, defenderPokemon, moveName, minDamage, maxDamage, minPercent, maxPercent);
    return {
        damage: {
            min: minDamage,
            max: maxDamage,
            minPercent: parseFloat(minPercent.toFixed(1)),
            maxPercent: parseFloat(maxPercent.toFixed(1)),
            rolls: [minDamage, maxDamage], // 只返回最低和最高两档
        },
        description,
        isImmune: false,
    };
}
