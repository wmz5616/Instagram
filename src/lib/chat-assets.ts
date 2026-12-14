export type EmojiCategoryId =
  | "smileys"
  | "gestures"
  | "animals"
  | "food"
  | "activities"
  | "symbols";

export interface EmojiItem {
  char: string;
  keywords: string; // space-separated CN + EN search keywords
  category: EmojiCategoryId;
}

export interface EmojiCategoryMeta {
  id: EmojiCategoryId;
  icon: string;
}

export const EMOJI_CATEGORIES: EmojiCategoryMeta[] = [
  { id: "smileys", icon: "😀" },
  { id: "gestures", icon: "🙌" },
  { id: "animals", icon: "🐱" },
  { id: "food", icon: "☕" },
  { id: "activities", icon: "🎉" },
  { id: "symbols", icon: "✨" },
];

/**
 * Curated cross-platform Unicode emoji library (renders cleanly on Windows, macOS, iOS, Android — zero tofu glyphs).
 */
export const CHAT_EMOJIS: EmojiItem[] = [
  // Smileys & Emotions
  { char: "😀", keywords: "笑 开心 微笑 grin smile happy", category: "smileys" },
  { char: "😃", keywords: "大笑 开心 smile happy", category: "smileys" },
  { char: "😄", keywords: "哈哈 笑 haha laugh", category: "smileys" },
  { char: "😁", keywords: "呲牙 笑 grin beam", category: "smileys" },
  { char: "😆", keywords: "哈哈哈 爆笑 lol xd", category: "smileys" },
  { char: "😅", keywords: "尴尬 汗 笑 sweat smile", category: "smileys" },
  { char: "🤣", keywords: "笑哭 爆笑 满地打滚 rofl lol", category: "smileys" },
  { char: "😂", keywords: "笑哭 哈哈 joy tears lol", category: "smileys" },
  { char: "🙂", keywords: "微笑 礼貌 slight smile", category: "smileys" },
  { char: "😉", keywords: "眨眼 调皮 wink", category: "smileys" },
  { char: "😊", keywords: "害羞 微笑 开心 blush warm", category: "smileys" },
  { char: "😇", keywords: "天使 善良 angel halo", category: "smileys" },
  { char: "🥰", keywords: "喜爱 爱心 幸福 love hearts adore", category: "smileys" },
  { char: "😍", keywords: "花痴 喜欢 爱 heart eyes love", category: "smileys" },
  { char: "🤩", keywords: "星星眼 崇拜 star struck wow", category: "smileys" },
  { char: "😘", keywords: "飞吻 亲亲 kiss love", category: "smileys" },
  { char: "😗", keywords: "亲亲 kiss", category: "smileys" },
  { char: "😚", keywords: "害羞亲 kiss blush", category: "smileys" },
  { char: "😋", keywords: "好吃 馋 yum delicious", category: "smileys" },
  { char: "😛", keywords: "吐舌 调皮 tongue playful", category: "smileys" },
  { char: "😜", keywords: "鬼脸 调皮 wink tongue", category: "smileys" },
  { char: "🤪", keywords: "搞怪 疯狂 crazy silly", category: "smileys" },
  { char: "🤗", keywords: "抱抱 拥抱 hug warm", category: "smileys" },
  { char: "🤭", keywords: "偷笑 捂嘴 giggle oops", category: "smileys" },
  { char: "🤫", keywords: "嘘 保密 shh secret", category: "smileys" },
  { char: "🤔", keywords: "思考 想想 think hmm", category: "smileys" },
  { char: "😐", keywords: "无语 面无表情 neutral", category: "smileys" },
  { char: "😏", keywords: "得意 坏笑 smirk", category: "smileys" },
  { char: "😒", keywords: "嫌弃 无语 unamused", category: "smileys" },
  { char: "🙄", keywords: "翻白眼 无语 eye roll", category: "smileys" },
  { char: "😌", keywords: "安心 放松 relieved calm", category: "smileys" },
  { char: "😔", keywords: "失落 难过 pensive sad", category: "smileys" },
  { char: "😴", keywords: "困 睡觉 晚安 sleep zzz tired", category: "smileys" },
  { char: "😷", keywords: "口罩 生病 mask sick", category: "smileys" },
  { char: "🥳", keywords: "派对 庆祝 生日 party celebrate", category: "smileys" },
  { char: "😎", keywords: "酷 墨镜 cool sunglasses", category: "smileys" },
  { char: "🤓", keywords: "眼镜 学霸 nerd", category: "smileys" },
  { char: "😮", keywords: "惊讶 哇 wow surprised", category: "smileys" },
  { char: "😳", keywords: "脸红 震惊 flushed embarrassed", category: "smileys" },
  { char: "🥺", keywords: "委屈 拜托 可怜 please puppy eyes", category: "smileys" },
  { char: "😢", keywords: "哭 难过 伤心 cry sad tear", category: "smileys" },
  { char: "😭", keywords: "大哭 暴哭 泪目 sob cry", category: "smileys" },
  { char: "😱", keywords: "尖叫 吓死 scream omg", category: "smileys" },
  { char: "😡", keywords: "生气 愤怒 angry mad", category: "smileys" },
  { char: "🤯", keywords: "炸裂 震惊 mind blown", category: "smileys" },
  { char: "😈", keywords: "小恶魔 坏笑 devil", category: "smileys" },
  { char: "👻", keywords: "幽灵 搞怪 ghost", category: "smileys" },
  { char: "👽", keywords: "外星人 alien", category: "smileys" },

  // Gestures & Hearts
  { char: "❤️", keywords: "红心 爱 喜欢 heart love red", category: "gestures" },
  { char: "🧡", keywords: "橙心 爱 orange heart", category: "gestures" },
  { char: "💛", keywords: "黄心 爱 yellow heart", category: "gestures" },
  { char: "💚", keywords: "绿心 爱 green heart", category: "gestures" },
  { char: "💙", keywords: "蓝心 爱 blue heart", category: "gestures" },
  { char: "💜", keywords: "紫心 爱 purple heart", category: "gestures" },
  { char: "🖤", keywords: "黑心 酷 black heart", category: "gestures" },
  { char: "🤍", keywords: "白心 纯洁 white heart", category: "gestures" },
  { char: "💕", keywords: "双心 甜蜜 two hearts love", category: "gestures" },
  { char: "💖", keywords: "闪亮爱心 喜欢 sparkling heart", category: "gestures" },
  { char: "💗", keywords: "心动 爱心 growing heart", category: "gestures" },
  { char: "💘", keywords: "丘比特 一见钟情 cupid heart", category: "gestures" },
  { char: "💔", keywords: "心碎 broken heart", category: "gestures" },
  { char: "👍", keywords: "赞 好的 厉害 thumbs up ok good", category: "gestures" },
  { char: "👎", keywords: "踩 不行 thumbs down", category: "gestures" },
  { char: "👏", keywords: "鼓掌 厉害 棒 clap bravo", category: "gestures" },
  { char: "🙌", keywords: "举手 欢呼 耶 yay hooray hands", category: "gestures" },
  { char: "🤝", keywords: "握手 合作 handshake deal", category: "gestures" },
  { char: "🙏", keywords: "拜托 感谢 祈祷 please thanks pray", category: "gestures" },
  { char: "👌", keywords: "好的 没问题 ok perfect", category: "gestures" },
  { char: "✌️", keywords: "耶 剪刀手 胜利 peace victory", category: "gestures" },
  { char: "🤞", keywords: "好运 祈祷 luck fingers crossed", category: "gestures" },
  { char: "🤟", keywords: "爱你 摇滚 love you rock", category: "gestures" },
  { char: "👋", keywords: "你好 再见 挥手 hi hello bye wave", category: "gestures" },
  { char: "💪", keywords: "加油 强壮 muscle strong fighting", category: "gestures" },
  { char: "💋", keywords: "红唇 吻 kiss lips", category: "gestures" },

  // Animals & Nature
  { char: "🐱", keywords: "猫 小猫 可爱 cat kitty", category: "animals" },
  { char: "🐶", keywords: "狗 小狗 柴犬 dog puppy", category: "animals" },
  { char: "🐰", keywords: "兔子 萌兔 bunny rabbit", category: "animals" },
  { char: "🐻", keywords: "小熊 熊 bear cute", category: "animals" },
  { char: "🐼", keywords: "熊猫 panda", category: "animals" },
  { char: "🦊", keywords: "狐狸 fox", category: "animals" },
  { char: "🦁", keywords: "狮子 lion", category: "animals" },
  { char: "🦋", keywords: "蝴蝶 butterfly", category: "animals" },
  { char: "🌸", keywords: "樱花 花朵 粉 sakura flower blossom", category: "animals" },
  { char: "🌹", keywords: "玫瑰 浪漫 rose flower", category: "animals" },
  { char: "🌻", keywords: "向日葵 阳光 sunflower", category: "animals" },
  { char: "🍀", keywords: "四叶草 幸运 clover luck", category: "animals" },
  { char: "🌈", keywords: "彩虹 rainbow", category: "animals" },
  { char: "☀️", keywords: "太阳 晴天 sun sunny", category: "animals" },
  { char: "🌙", keywords: "月亮 晚安 moon night", category: "animals" },
  { char: "⭐", keywords: "星星 star", category: "animals" },
  { char: "❄️", keywords: "雪花 冬天 snow cold", category: "animals" },
  { char: "🔥", keywords: "火 热门 炸裂 fire hot lit", category: "animals" },

  // Food & Drink
  { char: "☕", keywords: "咖啡 下午茶 coffee cafe", category: "food" },
  { char: "🧋", keywords: "奶茶 波霸 boba milk tea", category: "food" },
  { char: "🍵", keywords: "抹茶 绿茶 tea matcha", category: "food" },
  { char: "🥂", keywords: "干杯 香槟 庆祝 cheers champagne", category: "food" },
  { char: "🍷", keywords: "红酒 wine", category: "food" },
  { char: "🍓", keywords: "草莓 strawberry", category: "food" },
  { char: "🍑", keywords: "桃子 水蜜桃 peach", category: "food" },
  { char: "🍒", keywords: "樱桃 cherry", category: "food" },
  { char: "🍰", keywords: "蛋糕 甜品 cake dessert", category: "food" },
  { char: "🎂", keywords: "生日蛋糕 birthday cake", category: "food" },
  { char: "🍩", keywords: "甜甜圈 donut", category: "food" },
  { char: "🍫", keywords: "巧克力 chocolate", category: "food" },
  { char: "🍕", keywords: "披萨 pizza", category: "food" },
  { char: "🍔", keywords: "汉堡 burger", category: "food" },
  { char: "🍟", keywords: "薯条 fries", category: "food" },
  { char: "🍜", keywords: "拉面 面条 ramen noodles", category: "food" },
  { char: "🍣", keywords: "寿司 sushi", category: "food" },
  { char: "🍦", keywords: "冰淇淋 ice cream", category: "food" },

  // Activities & Travel
  { char: "🎉", keywords: "庆祝 派对 恭喜 party tada congrats", category: "activities" },
  { char: "🎊", keywords: "彩带 庆祝 confetti", category: "activities" },
  { char: "🎈", keywords: "气球 生日 balloon", category: "activities" },
  { char: "🎁", keywords: "礼物 惊喜 gift present", category: "activities" },
  { char: "🎀", keywords: "蝴蝶结 少女 ribbon bow", category: "activities" },
  { char: "🎵", keywords: "音乐 歌 music note", category: "activities" },
  { char: "🎶", keywords: "旋律 音乐 notes melody", category: "activities" },
  { char: "🎧", keywords: "耳机 听歌 headphones vibe", category: "activities" },
  { char: "🎤", keywords: "麦克风 唱歌 mic sing", category: "activities" },
  { char: "📷", keywords: "相机 拍照 camera photo", category: "activities" },
  { char: "🎬", keywords: "电影 拍摄 movie clapper", category: "activities" },
  { char: "🎮", keywords: "游戏 手柄 game", category: "activities" },
  { char: "✈️", keywords: "飞机 旅行 plane travel", category: "activities" },
  { char: "🏖️", keywords: "海滩 度假 beach vacation", category: "activities" },
  { char: "🏆", keywords: "奖杯 冠军 trophy win", category: "activities" },
  { char: "👑", keywords: "皇冠 女王 王者 crown queen king", category: "activities" },

  // Symbols & Sparkles
  { char: "✨", keywords: "闪耀 星星 好看 sparkles shine", category: "symbols" },
  { char: "💫", keywords: "流星 闪耀 dizzy star", category: "symbols" },
  { char: "⚡", keywords: "闪电 能量 lightning energy", category: "symbols" },
  { char: "💥", keywords: "爆炸 震撼 boom", category: "symbols" },
  { char: "💯", keywords: "满分 100 同意 100 perfect", category: "symbols" },
  { char: "💎", keywords: "钻石 闪耀 diamond gem", category: "symbols" },
  { char: "🧸", keywords: "泰迪熊 玩具 teddy bear", category: "symbols" },
  { char: "💌", keywords: "情书 爱心信 love letter", category: "symbols" },
  { char: "🌟", keywords: "闪亮星星 优秀 glowing star", category: "symbols" },
  { char: "💤", keywords: "睡觉 晚安 zzz sleep", category: "symbols" },
  { char: "❗", keywords: "感叹号 重要 exclamation", category: "symbols" },
  { char: "❓", keywords: "问号 疑问 question", category: "symbols" },
];

export type StickerCategoryId = "all" | "popular" | "cute" | "mood" | "vibe";

export interface StickerItem {
  id: string;
  label: string;
  category: Exclude<StickerCategoryId, "all">;
  keywords: string;
}

export const CHAT_STICKERS: StickerItem[] = [
  { id: "love-you", label: "LOVE YOU", category: "popular", keywords: "爱 喜欢 爱心 love you heart" },
  { id: "omg-pop", label: "OMG!", category: "popular", keywords: "天哪 震惊 哇 omg wow" },
  { id: "lol-burst", label: "LOL", category: "popular", keywords: "哈哈 爆笑 笑死 lol haha" },
  { id: "hi-wave", label: "HI~", category: "popular", keywords: "你好 哈喽 打招呼 hi hello" },
  { id: "ok-sparkle", label: "OK!", category: "popular", keywords: "好的 没问题 ok sure" },
  { id: "fire-lit", label: "SO LIT", category: "popular", keywords: "火 炸裂 太酷了 fire lit hot" },
  { id: "cat-heart", label: "比心喵", category: "cute", keywords: "猫 小猫 爱心 可爱 cat heart cute" },
  { id: "bunny-yay", label: "YAY!", category: "cute", keywords: "兔子 欢呼 开心 bunny yay happy" },
  { id: "bear-hug", label: "抱抱", category: "cute", keywords: "小熊 拥抱 抱抱 治愈 bear hug" },
  { id: "shiba-happy", label: "开心汪", category: "cute", keywords: "柴犬 小狗 开心 shiba dog happy" },
  { id: "panda-cool", label: "酷熊猫", category: "cute", keywords: "熊猫 墨镜 酷 panda cool" },
  { id: "cloud-shy", label: "贴贴云", category: "cute", keywords: "云朵 害羞 软萌 cloud cute blush" },
  { id: "good-night", label: "晚安", category: "mood", keywords: "晚安 睡觉 月亮 good night sleep moon" },
  { id: "miss-u", label: "MISS U", category: "mood", keywords: "想你 思念 miss you" },
  { id: "thank-you", label: "THX!", category: "mood", keywords: "谢谢 感谢 thank you thx" },
  { id: "star-blush", label: "超棒", category: "mood", keywords: "星星 夸奖 棒 star nice" },
  { id: "cry-drama", label: "泪目", category: "mood", keywords: "哭 委屈 泪目 cry sad" },
  { id: "heart-eyes", label: "心动", category: "mood", keywords: "心动 喜欢 花痴 heart eyes crush" },
  { id: "coffee-time", label: "CAFE", category: "vibe", keywords: "咖啡 下午茶 摸鱼 coffee cafe" },
  { id: "cheers-party", label: "CHEERS", category: "vibe", keywords: "干杯 庆祝 派对 cheers party" },
  { id: "slay-crown", label: "SLAY", category: "vibe", keywords: "皇冠 女王 绝了 slay crown queen" },
  { id: "music-vibe", label: "VIBE", category: "vibe", keywords: "音乐 氛围 耳机 music vibe" },
  { id: "flower-bloom", label: "送你花", category: "vibe", keywords: "花 花朵 樱花 送花 flower bloom" },
  { id: "rainbow-luck", label: "好运", category: "vibe", keywords: "彩虹 好运 幸运 rainbow luck" },
];

const VALID_STICKER_IDS = new Set(CHAT_STICKERS.map((s) => s.id));

export function isValidStickerId(id: string | null | undefined): boolean {
  if (!id) return false;
  return VALID_STICKER_IDS.has(id.trim());
}

export function getStickerById(id: string | null | undefined): StickerItem | null {
  if (!id) return null;
  return CHAT_STICKERS.find((s) => s.id === id.trim()) ?? null;
}
