import path from 'path';
import { ParsedBattleParams } from '../types/battle-params';
import { DamageResult } from '../types/api';
import { buildPokemonSet, validateSpecies, validateMove } from './pokemon-builder';
import { applyFieldConditions, buildDescription } from './field-builder';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const PS = require(path.resolve(process.cwd(), 'ps-bridge.js'));
const { Battle, Dex } = PS;

export interface CalcResult {
  damage: DamageResult;
  description: string;
  isImmune: boolean;
}

/**
 * 核心计算函数
 * 循环创建 16 次 Battle，覆盖随机档 [0.85, 1.00] 的全部 16 档伤害
 */
export async function calculateDamage(params: ParsedBattleParams): Promise<CalcResult> {
  const gen = params.generation ?? 9;
  const formatid = `gen${gen}customgame` as const;

  // 1. 验证输入合法性
  validateSpecies(gen, params.attacker.species);
  validateSpecies(gen, params.defender.species);
  validateMove(gen, params.move);

  // 2. 构建 PokemonSet（需带招式字段，否则 Battle 会报错）
  const attackerSet = buildPokemonSet(params.attacker, params.move);
  const defenderSet = buildPokemonSet(params.defender);

  // 3. 循环 16 次，每次采用不同 PRNG 种子覆盖不同随机档位
  const rolls: number[] = [];
  let isImmune = false;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let attackerPokemon: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let defenderPokemon: any = null;

  for (let i = 0; i < 16; i++) {
    // 每次都 new Battle（Battle 有状态，不可复用）
    // 使用互质分布种子，使随机结果均匀分散到 16 档
    const seed = [i * 101, i * 37 + 1, i * 73 + 3, i * 17 + 7];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const battle = new Battle({
      formatid,
      send: () => {},
      seed,
    });

    // 设置双方玩家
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
    const attacker = battle.sides[0].active[0] as any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const defender = battle.sides[1].active[0] as any;

    if (!attacker || !defender) {
      throw new Error('无法获取场上宝可梦实例，请检查宝可梦 ID 是否正确');
    }

    // 保存用于描述字符串（只需要第一次的）
    if (i === 0) {
      attackerPokemon = attacker;
      defenderPokemon = defender;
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
    applyFieldConditions(battle, params.field);

    // 获取招式（禁止随机暴击，只在明确指定时才暴击）
    const dex = Dex.forGen(gen);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const moveData = dex.getActiveMove(params.move) as any;
    moveData.willCrit = params.field?.isCritical === true;  // 明确控制是否要害

    // 调用 getDamage（suppressMessages=true 避免日志污染）
    const damage = battle.actions.getDamage(attacker, defender, moveData, true);

    if (damage === false) {
      // 免疫（type immunity）
      isImmune = true;
      break;
    }

    if (typeof damage === 'number') {
      rolls.push(damage);
    }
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

  if (rolls.length === 0) {
    throw new Error('无法计算伤害，请检查参数是否正确（招式可能固定伤害或数据异常）');
  }

  // 取最小和最大（排序后取两端）
  const sorted = [...rolls].sort((a, b) => a - b);
  const minDmg = sorted[0];
  const maxDmg = sorted[sorted.length - 1];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const defMaxHP = (defenderPokemon as any).maxhp;
  const minPercent = (minDmg / defMaxHP) * 100;
  const maxPercent = (maxDmg / defMaxHP) * 100;

  // 获取招式名称（用于描述）
  const dexForDesc = Dex.forGen(gen);
  const moveObj = dexForDesc.moves.get(params.move);
  const moveName = moveObj.name ?? params.move;

  // 构建描述字符串
  const description = buildDescription(
    attackerPokemon,
    defenderPokemon,
    moveName,
    minDmg,
    maxDmg,
    minPercent,
    maxPercent,
  );

  return {
    damage: {
      min: minDmg,
      max: maxDmg,
      minPercent: parseFloat(minPercent.toFixed(1)),
      maxPercent: parseFloat(maxPercent.toFixed(1)),
      rolls: sorted,
    },
    description,
    isImmune: false,
  };
}
