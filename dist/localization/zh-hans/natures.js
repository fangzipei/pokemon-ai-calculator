"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ABILITY_ZH_TO_ID = exports.ITEM_ZH_TO_ID = exports.NATURE_ZH_TO_ID = void 0;
exports.natureZhToId = natureZhToId;
exports.itemZhToId = itemZhToId;
exports.abilityZhToId = abilityZhToId;
/** 中文性格名 → PS ID */
exports.NATURE_ZH_TO_ID = {
    '固执': 'adamant',
    '调皮': 'naughty',
    '孤僻': 'lonely',
    '勇敢': 'brave',
    '腼腆': 'modest',
    '浮躁': 'rash',
    '温和': 'mild',
    '内敛': 'quiet',
    '怯懦': 'timid',
    '急躁': 'hasty',
    '爽朗': 'jolly',
    '天真': 'naive',
    '大胆': 'bold',
    '悠闲': 'relaxed',
    '顽皮': 'impish',
    '淘气': 'lax',
    '冷静': 'calm',
    '坚忍': 'sassy',
    '慎重': 'careful',
    '温顺': 'gentle',
    '认真': 'serious',
    '勤奋': 'hardy',
    '坦率': 'bashful',
    '纯朴': 'quirky',
    '害羞': 'docile',
};
function natureZhToId(name) {
    return exports.NATURE_ZH_TO_ID[name];
}
/** 中文道具名 → PS ID */
exports.ITEM_ZH_TO_ID = {
    '专一头带': 'choiceband',
    '专一眼镜': 'choicespecs',
    '专一围巾': 'choicescarf',
    '生命宝珠': 'lifeorb',
    '剩饭': 'leftovers',
    '黑色眼镜': 'blackglasses',
    '火焰宝珠': 'flameorb',
    '毒宝珠': 'toxicorb',
    '突击背心': 'assaultvest',
    '精神头带': 'focussash',
    '吃剩的东西': 'leftovers',
    '固执发带': 'choiceband',
    '精神力护符': 'focussash',
    '满地精灵': 'rockyhelmet',
    '岩石头盔': 'rockyhelmet',
    '气势护目镜': 'assaultvest',
    '进化の奇石': 'eviolite',
    '进化奇石': 'eviolite',
    '丝绸围巾': 'silkscarf',
    '木炭': 'charcoal',
    '神秘水珠': 'mysticwater',
    '奇迹种子': 'miracleseed',
    '磁铁': 'magnet',
    '毒针': 'poisonbarb',
    '硬石头': 'hardstone',
    '黑色眼镜b': 'blackglasses',
    '扭曲匙': 'twistedspoon',
    '快乐蛋': 'soothebell',
};
function itemZhToId(name) {
    return exports.ITEM_ZH_TO_ID[name];
}
/** 中文特性名 → PS ID */
exports.ABILITY_ZH_TO_ID = {
    '粗糙皮肤': 'roughskin',
    '威吓': 'intimidate',
    '沙暴制造者': 'sandstream',
    '闪焰': 'flashfire',
    '蓄水': 'waterabsorb',
    '干燥皮肤': 'dryskin',
    '速足': 'swiftswim',
    '叶绿素': 'chlorophyll',
    '进化': 'adaptability',
    '厚脂肪': 'thickfat',
    '神奇鳞片': 'magicguard',
    '技术高手': 'technician',
    '自然恢复': 'naturalcure',
    '再生力': 'regenerator',
    '精神力': 'innerfocus',
    '水泡': 'fluffy',
    '多重鳞': 'multiscale',
    '铁拳': 'ironfist',
    '静电': 'static',
    '火焰之躯': 'flamebody',
    '毒刺': 'poisonpoint',
    '茂盛': 'overgrow',
    '热胴体': 'blaze',
    '水炮特性': 'torrent',
    '急流': 'torrent',
};
function abilityZhToId(name) {
    return exports.ABILITY_ZH_TO_ID[name];
}
