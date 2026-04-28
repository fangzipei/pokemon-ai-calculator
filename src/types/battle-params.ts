// 宝可梦参数接口
export interface EVSpread {
  hp?: number;
  atk?: number;
  def?: number;
  spa?: number;
  spd?: number;
  spe?: number;
}

export interface IVSpread {
  hp?: number;
  atk?: number;
  def?: number;
  spa?: number;
  spd?: number;
  spe?: number;
}

export interface StatBoosts {
  atk?: number;
  def?: number;
  spa?: number;
  spd?: number;
  spe?: number;
  accuracy?: number;
  evasion?: number;
}

export type WeatherCondition =
  | 'sunnyday'
  | 'raindance'
  | 'sandstorm'
  | 'hail'
  | 'snow'
  | 'primordialsea'
  | 'desolateland'
  | 'deltastream'
  | '';

export type TerrainCondition =
  | 'electricterrain'
  | 'grassyterrain'
  | 'mistyterrain'
  | 'psychicterrain'
  | '';

export type StatusCondition = 'brn' | 'par' | 'slp' | 'frz' | 'psn' | 'tox' | '';

export interface SideConditions {
  reflect?: boolean;
  lightscreen?: boolean;
  auroraveil?: boolean;
}

export interface PokemonParams {
  species: string;           // PS格式ID，如 "garchomp"
  level?: number;            // 默认 50
  nature?: string;           // 如 "adamant"
  ability?: string;          // 如 "roughskin"
  item?: string;             // 如 "choiceband"
  evs?: EVSpread;
  ivs?: IVSpread;
  boosts?: StatBoosts;
  status?: StatusCondition;
  teraType?: string;         // 太晶属性
  isTera?: boolean;          // 是否太晶化
  isCommanderActive?: boolean;
}

export interface FieldParams {
  weather?: WeatherCondition;
  terrain?: TerrainCondition;
  attackerSideConditions?: SideConditions;
  defenderSideConditions?: SideConditions;
  isCritical?: boolean;
  isGravity?: boolean;
  isMagicRoom?: boolean;
  isWonderRoom?: boolean;
  isDoubles?: boolean;  // 双打模式（影响全体攻击招式威力 ×0.75）
}

export interface ParsedBattleParams {
  attacker: PokemonParams;
  defender: PokemonParams;
  move: string;              // PS格式招式ID，如 "earthquake"
  generation?: number;       // 默认 9
  field?: FieldParams;
  uncertainty?: string;      // 歧义说明
}
