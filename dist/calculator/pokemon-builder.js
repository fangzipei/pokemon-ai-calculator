"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildPokemonSet = buildPokemonSet;
exports.validateSpecies = validateSpecies;
exports.validateMove = validateMove;
// 动态 require PS sim 模块（避免 TS 类型问题，直接使用 JS 接口）
const path_1 = __importDefault(require("path"));
// 通过项目根目录的 ps-bridge.js 加载 PS 模块（适用于 tsx 和编译后）
// eslint-disable-next-line @typescript-eslint/no-require-imports
const PS = require(path_1.default.resolve(process.cwd(), 'ps-bridge.js'));
const { Dex, Teams } = PS;
/**
 * 将 PokemonParams 转换为 PS PokemonSet 格式
 * @param mainMove 主招式 ID（进攻方需要传入，否则 Battle 会报错）
 */
function buildPokemonSet(params, mainMove) {
    const speciesData = Dex.species.get(params.species);
    // 获取默认特性（第一个）
    const defaultAbility = speciesData.abilities?.['0'] ?? '';
    // 构建 EVs（PS 需要完整的 StatsTable）
    const evs = {
        hp: params.evs?.hp ?? 0,
        atk: params.evs?.atk ?? 0,
        def: params.evs?.def ?? 0,
        spa: params.evs?.spa ?? 0,
        spd: params.evs?.spd ?? 0,
        spe: params.evs?.spe ?? 0,
    };
    // 验证 EV 总计 ≤ 510
    const evTotal = Object.values(evs).reduce((a, b) => a + b, 0);
    if (evTotal > 510) {
        throw new Error(`EV总计 ${evTotal} 超过上限 510（${params.species}）`);
    }
    // 构建 IVs（默认全31）
    const ivs = {
        hp: params.ivs?.hp ?? 31,
        atk: params.ivs?.atk ?? 31,
        def: params.ivs?.def ?? 31,
        spa: params.ivs?.spa ?? 31,
        spd: params.ivs?.spd ?? 31,
        spe: params.ivs?.spe ?? 31,
    };
    const pokemonSet = {
        name: speciesData.name || params.species,
        species: params.species,
        item: params.item ?? '',
        ability: params.ability ?? defaultAbility,
        moves: mainMove ? [mainMove, 'splash'] : ['splash'], // 至少一个招式（splash=拍手）
        nature: params.nature ?? 'serious',
        gender: speciesData.gender ?? 'M',
        evs,
        ivs,
        level: params.level ?? 50,
        shiny: false,
    };
    // 太晶属性
    if (params.teraType) {
        pokemonSet['teraType'] = params.teraType;
    }
    return pokemonSet;
}
/**
 * 验证宝可梦 ID 是否存在
 */
function validateSpecies(gen, speciesId) {
    const dex = Dex.forGen(gen);
    const species = dex.species.get(speciesId);
    if (!species.exists) {
        throw new Error(`未知宝可梦：${speciesId}（第${gen}世代）。请检查英文ID是否正确。`);
    }
}
/**
 * 验证招式 ID 是否存在
 */
function validateMove(gen, moveId) {
    const dex = Dex.forGen(gen);
    const move = dex.moves.get(moveId);
    if (!move.exists) {
        throw new Error(`未知招式：${moveId}（第${gen}世代）。请检查英文ID是否正确。`);
    }
}
