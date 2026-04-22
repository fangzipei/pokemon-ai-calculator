/**
 * PS Bridge — 负责加载 Pokemon Showdown 模块
 * 使用绝对路径确保无论运行环境如何都能找到模块
 */
const path = require('path');

// pokemon-showdown 与 pokemon-damage-api 是并列目录
const PS_ROOT = path.resolve(__dirname, '../pokemon-showdown');
const PS_SIM = path.join(PS_ROOT, 'dist/sim/index');

let PS;
try {
  PS = require(PS_SIM);
} catch (e) {
  console.error(`[ps-bridge] 无法加载 Pokemon Showdown 模块，路径: ${PS_SIM}`);
  console.error('[ps-bridge] 请先运行 cd ../pokemon-showdown && node build');
  throw e;
}

module.exports = PS;
