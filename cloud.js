/* Firebase（公開ルームの一覧）
   - 匿名ログインで端末ごとのID（uid）を作る（登録・メールアドレスは不要）
   - rooms2：公開ルームの一覧。ホストが20秒ごとに書き直し、45秒更新がないものは一覧に出さない
   - game（ゲームID）で絞り込むので、同じ Firebase を使う別ゲームとは混ざらない
   書き込みのルールは firestore.rules（Firebase コンソールに貼る）
   app.js からは window.CLOUD を通して使う（読み込みに失敗したら window.CLOUD はできない） */
const V = "10.12.2";
const base = `https://www.gstatic.com/firebasejs/${V}/`;
try {
  const CFG = window.GAME_CONFIG;
  const [{ initializeApp }, A, F] = await Promise.all([
    import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js"),
  ]);
  const app = initializeApp(CFG.firebase);
  const auth = A.getAuth(app);
  const db = F.getFirestore(app);
  const ROOM_FRESH_MS = 45 * 1000;
  const GAME = CFG.id;
  const docId = (code) => GAME + "_" + code;   // 同じコードが別ゲームでぶつからないように

  let uidP = null;
  function ensureAuth() {
    if (!uidP) {
      uidP = new Promise((resolve, reject) => {
        const off = A.onAuthStateChanged(auth, (u) => {
          off();
          if (u) resolve(u.uid);
          else A.signInAnonymously(auth).then((c) => resolve(c.user.uid)).catch(reject);
        });
      });
      uidP.catch(() => { uidP = null; });
    }
    return uidP;
  }

  async function putRoom(r) {
    const uid = await ensureAuth();
    await F.setDoc(F.doc(db, "rooms2", docId(r.code)), {
      game: GAME, code: r.code, mode: r.mode, cap: r.cap, n: r.n, status: r.status, host: r.host,
      ownerUid: uid, updatedAt: F.serverTimestamp(), expireAt: F.Timestamp.fromMillis(Date.now() + 10 * 60 * 1000),
    });
  }
  async function removeRoom(code) {
    try { await ensureAuth(); await F.deleteDoc(F.doc(db, "rooms2", docId(code))); } catch (e) { /* 自分のでない・もうない */ }
  }
  async function listRooms() {
    const since = F.Timestamp.fromMillis(Date.now() - ROOM_FRESH_MS);
    // 絞り込みと並べ替えを updatedAt だけにする（game も条件に入れると Firebase 側で複合インデックスが必要になるため、
    //  game の絞り込みは下の filter で行う。45秒以内に更新されたルームしか読まないので件数はごくわずか）
    const q = F.query(F.collection(db, "rooms2"), F.where("updatedAt", ">", since), F.orderBy("updatedAt", "desc"), F.limit(100));
    const snap = await F.getDocs(q);
    return snap.docs.map((d) => d.data()).filter((r) => r && r.game === GAME);
  }

  window.CLOUD = { ensureAuth, putRoom, removeRoom, listRooms };
  window.dispatchEvent(new Event("cloud-ready"));
} catch (e) {
  console.warn("Firebase を読み込めませんでした", e);
  window.dispatchEvent(new Event("cloud-failed"));
}
