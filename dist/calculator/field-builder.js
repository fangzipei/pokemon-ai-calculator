"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyFieldConditions = applyFieldConditions;
exports.buildDescription = buildDescription;
const path_1 = __importDefault(require("path"));
// eslint-disable-next-line @typescript-eslint/no-require-imports
const PS = require(path_1.default.resolve(process.cwd(), 'ps-bridge.js'));
const { Dex } = PS;
/**
 * 将场地条件应用到 Battle 实例
 * 必须在 battle.start() 之后调用（即 setPlayer 两侧都完成后）
 */
function applyFieldConditions(
// eslint-disable-next-line @typescript-eslint/no-explicit-any
battle, field) {
    if (!field)
        return;
    // 天气：直接赋值 weatherState，绕过 setWeather() 的 source 校验
    // PS Dex 无 .weather 命名空间，直接用字符串 id 即可
    if (field.weather) {
        battle.field.weatherState = {
            id: field.weather,
            duration: -1, // -1 = 永久（模拟道具/特性天气）
            source: null,
            sourceSlot: undefined,
        };
    }
    // 地形：直接赋值 terrainState，绕过 setTerrain() 的 source 校验
    if (field.terrain) {
        battle.field.terrainState = {
            id: field.terrain,
            duration: -1,
            source: null,
            sourceSlot: undefined,
        };
    }
    // 重力场
    if (field.isGravity) {
        battle.field.addPseudoWeather('gravity', null);
    }
    // 进攻方场地条件（sides[0] = p1 = 进攻方）
    if (field.attackerSideConditions) {
        const attackerSide = battle.sides[0];
        if (field.attackerSideConditions.reflect) {
            attackerSide.addSideCondition('reflect', null);
        }
        if (field.attackerSideConditions.lightscreen) {
            attackerSide.addSideCondition('lightscreen', null);
        }
        if (field.attackerSideConditions.auroraveil) {
            attackerSide.addSideCondition('auroraveil', null);
        }
    }
    // 防守方场地条件（sides[1] = p2 = 防守方）
    if (field.defenderSideConditions) {
        const defenderSide = battle.sides[1];
        if (field.defenderSideConditions.reflect) {
            defenderSide.addSideCondition('reflect', null);
        }
        if (field.defenderSideConditions.lightscreen) {
            defenderSide.addSideCondition('lightscreen', null);
        }
        if (field.defenderSideConditions.auroraveil) {
            defenderSide.addSideCondition('auroraveil', null);
        }
    }
}
/**
 * 获取招式的描述字符串（Smogon 风格）
 * 例: "252+ Atk Garchomp Earthquake vs. 252 HP / 252+ Def Corviknight"
 */
function buildDescription(
// eslint-disable-next-line @typescript-eslint/no-explicit-any
attackerPokemon, 
// eslint-disable-next-line @typescript-eslint/no-explicit-any
defenderPokemon, moveName, minDmg, maxDmg, minPercent, maxPercent) {
    const atkSpecies = attackerPokemon.set.species;
    const defSpecies = defenderPokemon.set.species;
    const defMaxHP = defenderPokemon.maxhp;
    const atkEVStr = buildEVStr(attackerPokemon.set);
    const defEVStr = buildDefEVStr(defenderPokemon.set);
    const moveParts = [
        atkEVStr,
        atkSpecies,
        moveName,
        'vs.',
        defEVStr,
        defSpecies,
    ].filter(Boolean).join(' ');
    return `${moveParts}: ${minDmg}-${maxDmg} (${minPercent.toFixed(1)} - ${maxPercent.toFixed(1)}%) -- vs. ${defMaxHP} HP`;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildEVStr(set) {
    const nature = Dex.natures.get(set.nature);
    const atkEV = set.evs?.atk ?? 0;
    const spaEV = set.evs?.spa ?? 0;
    if (atkEV > 0) {
        const natureBoost = nature.plus === 'atk' ? '+' : nature.minus === 'atk' ? '-' : '';
        return `${atkEV}${natureBoost} Atk`;
    }
    else if (spaEV > 0) {
        const natureBoost = nature.plus === 'spa' ? '+' : nature.minus === 'spa' ? '-' : '';
        return `${spaEV}${natureBoost} SpA`;
    }
    return '';
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function buildDefEVStr(set) {
    const nature = Dex.natures.get(set.nature);
    const parts = [];
    const hpEV = set.evs?.hp ?? 0;
    const defEV = set.evs?.def ?? 0;
    const spdEV = set.evs?.spd ?? 0;
    if (hpEV > 0)
        parts.push(`${hpEV} HP`);
    if (defEV > 0) {
        const boost = nature.plus === 'def' ? '+' : nature.minus === 'def' ? '-' : '';
        parts.push(`${defEV}${boost} Def`);
    }
    if (spdEV > 0) {
        const boost = nature.plus === 'spd' ? '+' : nature.minus === 'spd' ? '-' : '';
        parts.push(`${spdEV}${boost} SpD`);
    }
    return parts.length > 0 ? parts.join(' / ') : '0 HP';
}
