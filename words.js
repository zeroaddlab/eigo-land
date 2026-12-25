/* えいごランド：単語・音声データ（アプリ本体と sw.js で共通利用）
   stage：ステップ（1〜3）。設定で手動で開くほか、開いているステップの単語をすべて紹介し終えると次のステップが自動で開く（v2.13.0） */
const STAGES = [
  { n: 1, name: 'ステップ1', desc: 'どうぶつ・いろ・たべもの・かず・あいさつ・かたち' },
  { n: 2, name: 'ステップ2', desc: '＋ からだ・のりもの' },
  { n: 3, name: 'ステップ3', desc: '＋ うごき・てんき・かぞく・みのまわり' }
];
const CATS = [
  { id: 'animals', stage: 1, name: 'どうぶつ', icon: '🐱', color: '#fce7f3', words: [['cat','ねこ','🐱'],['dog','いぬ','🐶'],['rabbit','うさぎ','🐰'],['bird','とり','🐦'],['bear','くま','🐻'],['fish','さかな','🐟'],['elephant','ぞう','🐘'],['lion','ライオン','🦁']] },
  { id: 'colors', stage: 1, name: 'いろ', icon: '🌈', color: '#ede9fe', words: [['red','あか','🔴'],['blue','あお','🔵'],['pink','ピンク','🩷'],['purple','むらさき','🟣'],['yellow','きいろ','🟡'],['green','みどり','🟢'],['orange','オレンジ','🟠'],['white','しろ','⚪']] },
  { id: 'food', stage: 1, name: 'たべもの', icon: '🍎', color: '#ffedd5', words: [['apple','りんご','🍎'],['banana','バナナ','🍌'],['milk','ぎゅうにゅう','🥛'],['bread','パン','🍞'],['egg','たまご','🥚'],['cake','ケーキ','🍰'],['strawberry','いちご','🍓'],['grape','ぶどう','🍇']] },
  { id: 'numbers', stage: 1, name: 'かず', icon: '🔢', color: '#dbeafe', words: [['one','1','1️⃣'],['two','2','2️⃣'],['three','3','3️⃣'],['four','4','4️⃣'],['five','5','5️⃣'],['six','6','6️⃣'],['seven','7','7️⃣'],['eight','8','8️⃣'],['nine','9','9️⃣'],['ten','10','🔟']] },
  { id: 'greetings', stage: 1, name: 'あいさつ', icon: '👋', color: '#dcfce7', words: [['hello','こんにちは','👋'],['goodbye','さようなら','🙋'],['thank you','ありがとう','💝'],['good morning','おはよう','🌅'],['good night','おやすみ','🌙']] },
  { id: 'shapes', stage: 1, name: 'かたち', icon: '🔷', color: '#f3e8ff', words: [['circle','まる','⭕'],['star','ほし','⭐'],['heart','ハート','💗'],['square','しかく','🟦'],['triangle','さんかく','🔺']] },
  { id: 'body', stage: 2, name: 'からだ', icon: '✋', color: '#fef3c7', words: [['hand','て（てくび から さき）','✋'],['foot','あし（あしくび から した）','🦶'],['leg','あし（あしくび から うえ）','🦵'],['arm','うで（かた から てくび）','💪'],['eye','め','👁️'],['ear','みみ','👂'],['nose','はな','👃'],['mouth','くち','👄'],['teeth','は','🦷']] },
  { id: 'vehicles', stage: 2, name: 'のりもの', icon: '🚗', color: '#e0f2fe', words: [['car','くるま','🚗'],['bus','バス','🚌'],['train','でんしゃ','🚃'],['airplane','ひこうき','✈️'],['ship','ふね','🚢'],['bicycle','じてんしゃ','🚲'],['taxi','タクシー','🚕'],['rocket','ロケット','🚀']] },
  { id: 'actions', stage: 3, name: 'うごき', icon: '🤸', color: '#fae8ff', words: [['jump','ジャンプ','🤸'],['run','はしる','🏃'],['walk','あるく','🚶'],['sleep','ねる','😴'],['eat','たべる','🍽️'],['drink','のむ','🥤'],['dance','おどる','💃'],['swim','およぐ','🏊']] },
  { id: 'weather', stage: 3, name: 'てんき', icon: '☀️', color: '#fef9c3', words: [['sunny','はれ','☀️'],['rainy','あめ','🌧️'],['cloudy','くもり','☁️'],['snowy','ゆき','❄️'],['windy','かぜが つよい','🌬️']] },
  { id: 'family', stage: 3, name: 'かぞく', icon: '👨‍👩‍👧', color: '#ffe4e6', words: [['mother','おかあさん','👩'],['father','おとうさん','👨'],['baby','あかちゃん','👶'],['sister','おねえさん・いもうと','👧'],['brother','おにいさん・おとうと','👦'],['grandma','おばあちゃん','👵'],['grandpa','おじいちゃん','👴']] },
  { id: 'things', stage: 3, name: 'みのまわり', icon: '🎒', color: '#dcfce7', words: [['book','ほん','📖'],['ball','ボール','⚽'],['bag','かばん','🎒'],['cup','コップ','☕'],['chair','いす','🪑'],['bed','ベッド','🛏️'],['door','ドア','🚪'],['clock','とけい','⏰']] }
];
const WORDS = CATS.flatMap(c => c.words.map(([en, jp, emoji]) => ({ en, jp, emoji, cat: c.id, stage: c.stage })));
/* 似ている単語（v2.10.4）：紹介・答えのあと・ずかんで「ちがいを おうちの ひとに きいてみよう」と表示する。
   同じグループの単語は、同じ選択肢に並んでもよい。 */
const SIMILAR_GROUPS = [['hand', 'arm'], ['foot', 'leg'], ['sister', 'brother'], ['walk', 'run']];
const SIMILAR = {};
SIMILAR_GROUPS.forEach(g => g.forEach(en => { SIMILAR[en] = g.filter(x => x !== en); }));
/* やってみよう（v2.11.0）：うごきの ことばで表示する「やりかた」。室内で安全にできるよう、その場での動きにしている。 */
const DO_HOW = {
  jump: 'その ばで ぴょんと ジャンプ', run: 'その ばで かけあし', walk: 'その ばで あしぶみ', sleep: 'めを とじて ねる まね',
  eat: 'もぐもぐ たべる まね', drink: 'ごくごく のむ まね', dance: 'すきなように おどろう', swim: 'うでを まわして およぐ まね'
};
const PRAISE = [
  { en: 'great job', jp: 'すごい！' }, { en: 'good job', jp: 'よくできたね！' }, { en: 'awesome', jp: 'さいこう！' },
  { en: 'perfect', jp: 'かんぺき！' }, { en: 'well done', jp: 'じょうず！' }, { en: 'excellent', jp: 'すばらしい！' },
  { en: 'you did it', jp: 'できたね！' }, { en: 'nice', jp: 'いいね！' }, { en: 'amazing', jp: 'びっくり！' }, { en: 'super', jp: 'スーパー！' }
];
const COMBO_PRAISE = { en: 'you are a star', jp: 'きみは スター！' };
const EXTRA = [...PRAISE.map(p => p.en), COMBO_PRAISE.en];
const ALL_KEYS = [...WORDS.map(w => w.en), ...EXTRA];
const fileOf = k => k.replace(/ /g, '_') + '.mp3';
