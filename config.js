/* ================================================================
   題材ごとの設定ファイル（スマスロ版）
   別のアニメ・作品で作るときは、基本的にこのファイルと data.src.js だけを差し替える。
   （app.js / loader.js / index.html / style.css は共通エンジン）
   ================================================================ */
window.GAME_CONFIG = {
  // --- 識別子（localStorage と PeerJS ルームIDの接頭辞。題材ごとに必ず変える） ---
  id: "smaslo-guesser",
  // --- 公開URL（build-data.js が共有リンクを表示するのに使う） ---
  siteUrl: "https://so-sons.github.io/smaslo-guesser/",

  // --- 見た目の文言 ---
  title: "スマスロゲッサー",
  kicker: "SMART PACHISLOT MACHINE GUESSER",
  heroTitle: "スマスロの機種を\nスペックのヒントから当てよう",
  itemLabel: "機種",        // 「機種名を入力」「メイン機種のみ」などに使う
  unit: "機種",             // 候補数の単位
  credit: "非公式ファンゲームです。",
  creditLink: null,
  creditTail: "",

  // --- 投げ銭リンク（フッター）。不要なら null ---
  support: { label: "☕ OFUSEで開発者を応援する", url: "https://ofuse.me/ea96441a", note: "サイトの維持・データ更新の励みになります" },

  // --- 質問モードの質問例（入力欄のプレースホルダー） ---
  qaExample: "メーカーはサミーですか？",

  // --- 初回に出るチュートリアル（t=見出し / b=本文の行 / tiles=見本のヒントタイル） ---
  tutorial: [
    {
      t: "スマスロの機種を当てるゲームです",
      b: [
        "正解の機種はランダムに選ばれます。まずは思いついた機種名を入力してみましょう。",
        "入力すると、その機種と正解を7つの項目でくらべたヒントが出ます。",
      ],
    },
    {
      t: "ヒントの見方",
      tiles: [
        { l: "タイプ", v: "AT", s: "hit" },
        { l: "メーカー", v: "大都技研" },
        { l: "導入年", v: "2023年", a: "up" },
      ],
      b: [
        "🟩 緑のタイルは、正解とまったく同じ項目です。",
        "白いタイルはちがう項目。▲ ▼ は「正解はもっと上／もっと下」という意味です。",
        "この例なら、正解は AT タイプで、大都技研以外のメーカーの、2023年より後に出た機種だとわかります。",
      ],
    },
    {
      t: "絞り込みのコツ",
      b: [
        "▲ ▼ が付くのは 導入年・通常純増・最高純増・コイン単価・コイン持ち の5項目です。",
        "矢印の向きにそって範囲をせばめていくと、少ない回数で正解に近づけます。",
        "むずかしいときは、ホームの「出題設定」で導入年をしぼると候補が減ります。",
      ],
    },
    {
      t: "友達と対戦もできます",
      b: [
        "「対戦モード」なら、6桁のルームコードを伝えるだけで一緒に遊べます。",
        "ランダムモード＝全員同じ正解を順番に推理して、先に当てた人の勝ち。",
        "質問モード＝出題者が決めた機種を、自由な質問で絞り込んで当てます。",
      ],
    },
  ],

  // --- スタンプ（ルームチャットの上に並ぶ。押すと全員の画面に大きく出る） ---
  stamps: ["よろしく！", "www", "？？？", "やりますね！", "天才", "いい質問！", "惜しい！", "ちょっと遠いかも…", "もう一回！", "お疲れさまでした！"],

  // --- Firebase（ルーム一覧）。この値はページに載せて公開してよいもの ---
  //     偏見マッチングと同じプロジェクトだが、コレクション rooms2 を game で分けているので一覧は混ざらない
  firebase: {
    apiKey: "AIzaSyD2CsbA2ic647i-142uJq0JdEDZfjVynGQ",
    authDomain: "henken-matching.firebaseapp.com",
    projectId: "henken-matching",
    storageBucket: "henken-matching.firebasestorage.app",
    messagingSenderId: "618334405476",
    appId: "1:618334405476:web:533c526db86cbd1c4eb071",
  },

  // --- ルール ---
  // 使える対戦の種類（"random" / "topic" / "qa"）。ここに書いたものだけ画面に出る
  modes: ["random", "qa"],
  randomMatch: true,         // ロビーに「ランダム対戦」（コード不要の自動マッチ）を出す
  soloMax: 10,               // ひとりで遊ぶの回数制限
  maxPlayers: 4,             // 対戦の最大人数

  // --- 画像（空文字にすると画像なしで動く） ---
  imageBase: "https://www.pachislot-summit.com/wp/wp-content/uploads/",
  imageExt: "",

  // --- 機種データの読み方 ---
  fields: { name: "n", kana: "k", alias: "a", image: "i", main: null },
  // 候補リストの右側に出す補足（任意）
  suggestSub: (c) => c.mk + "・" + c.d.slice(0, 4),

  // --- ヒント項目（この順でタイルが並ぶ） ---
  //  type: "exact"   … 一致 / 不一致
  //        "ordinal" … 順序あり。orderKey（数値）で ▲▼ を出す。labels を指定すると表示名を data.lists から引く
  attrs: [
    { key: "ty",  label: "タイプ",   type: "exact" },
    { key: "mk",  label: "メーカー", type: "exact" },
    { key: "yi",  label: "導入年",   type: "ordinal", labels: "years", up: "正解はもっと後の年", down: "正解はもっと前の年" },
    { key: "j1",  label: "通常純増", type: "ordinal", orderKey: "j1n", up: "正解はもっと多い", down: "正解はもっと少ない" },
    { key: "j2",  label: "最高純増", type: "ordinal", orderKey: "j2n", up: "正解はもっと多い", down: "正解はもっと少ない" },
    { key: "cu",  label: "コイン単価", type: "ordinal", orderKey: "cun", up: "正解はもっと高い", down: "正解はもっと安い" },
    { key: "cm",  label: "コイン持ち", fullLabel: "コイン持ち（50枚あたり）", type: "ordinal", orderKey: "cmn", up: "正解はもっと多い", down: "正解はもっと少ない" },
  ],

  // --- 出題範囲フィルター（チェックボックス）。不要なら null ---
  filter: { key: "yi", label: "出題範囲（導入年）", options: "years" },

  // --- 難易度（main フラグ）。不要なら null ---
  difficulty: null,

  // --- ルール説明の補足 ---
  notes: [
    "純増が「2.7 or 5.0枚/G」のように複数ある機種は、最小値を通常純増・最大値を最高純増としています。1種類のみの機種は両方同じ値です。",
    "純増・コイン単価・コイン持ちはメーカー公表値。ボーナストリガー機・ノーマル機など純増が公表されていない機種は「-」（矢印なし）になります。",
    "メーカーは販売ブランドでまとめています（例：銀座・タイヨーエレック・ロデオ→サミー、ミズホ・メーシー・エレコ→ユニバーサル、オリンピア→平和、KPE→コナミアミューズメント、山佐ネクスト・セブンリーグ→山佐）。",
  ],
};
