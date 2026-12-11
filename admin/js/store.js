// Camada de dados: Firestore (produção) ou localStorage (modo demonstração).
// Todas as telas usam só as funções exportadas aqui.
import { firebaseConfig, FIREBASE_SDK, DEMO } from "./config.js";
import { seed } from "./seed.js";

export const COLS = ["clientes", "servicos", "cobrancas", "historico", "config"];
export const db = { clientes: [], servicos: [], cobrancas: [], historico: [], config: [] };

let fb = null;   // módulos do Firebase quando em produção
let user = null;

const LS = "softtech-admin-demo";
const saveLocal = () => localStorage.setItem(LS, JSON.stringify(db));

export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
export const nowIso = () => new Date().toISOString();

/* ---------------- autenticação ---------------- */
export async function initAuth(onChange) {
  if (DEMO) { user = { displayName: "Modo demonstração", email: "", uid: "demo" }; onChange(user); return; }
  const [app, auth, fs] = await Promise.all([
    import(`${FIREBASE_SDK}/firebase-app.js`),
    import(`${FIREBASE_SDK}/firebase-auth.js`),
    import(`${FIREBASE_SDK}/firebase-firestore.js`)
  ]);
  const a = app.initializeApp(firebaseConfig);
  fb = { auth, fs, authI: auth.getAuth(a), dbI: fs.initializeFirestore(a, { ignoreUndefinedProperties: true }) };
  fb.authI.languageCode = "pt-BR";
  auth.onAuthStateChanged(fb.authI, u => { user = u; onChange(u); });
}

export async function login() {
  if (DEMO) return;
  const p = new fb.auth.GoogleAuthProvider();
  p.setCustomParameters({ prompt: "select_account" });
  try { await fb.auth.signInWithPopup(fb.authI, p); }
  catch (e) {
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") await fb.auth.signInWithRedirect(fb.authI, p);
    else throw e;
  }
}
export async function logout() { if (!DEMO) await fb.auth.signOut(fb.authI); location.reload(); }
export const currentUser = () => user;

/* ---------------- leitura ---------------- */
// Carrega tudo de uma vez: o volume de uma empresa pequena cabe folgado na memória.
export async function loadAll() {
  if (DEMO) {
    const raw = localStorage.getItem(LS);
    Object.assign(db, raw ? JSON.parse(raw) : seed());
    for (const c of COLS) db[c] ||= [];
    saveLocal();
    return;
  }
  const { fs, dbI } = fb;
  // Primeiro confere se este login está liberado (documento admins/{uid}).
  const adm = await fs.getDoc(fs.doc(dbI, "admins", user.uid)); // lança permission-denied se não for admin
  if (!adm.exists()) { const e = new Error("not-admin"); e.code = "permission-denied"; throw e; }
  await Promise.all(COLS.map(async c => {
    const snap = await fs.getDocs(fs.collection(dbI, c));
    db[c] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }));
}

/* ---------------- escrita ---------------- */
export async function save(col, obj) {
  const isNew = !obj.id;
  const rec = { ...obj, id: obj.id || newId(), atualizadoEm: nowIso() };
  if (isNew) rec.criadoEm = rec.atualizadoEm;
  if (!DEMO) {
    const { id, ...data } = rec;
    await fb.fs.setDoc(fb.fs.doc(fb.dbI, col, id), data);
  }
  const list = db[col], i = list.findIndex(x => x.id === rec.id);
  if (i >= 0) list[i] = rec; else list.push(rec);
  if (DEMO) saveLocal();
  return rec;
}

// Apagar = mandar para a lixeira (campo excluidoEm). Nada some de verdade sem você esvaziar a lixeira.
export async function trash(col, id) {
  const rec = db[col].find(x => x.id === id);
  if (rec) await save(col, { ...rec, excluidoEm: nowIso() });
}
export async function restore(col, id) {
  const rec = db[col].find(x => x.id === id);
  if (rec) { const { excluidoEm, ...r } = rec; await save(col, r); }
}
export async function destroy(col, id) {
  if (!DEMO) await fb.fs.deleteDoc(fb.fs.doc(fb.dbI, col, id));
  db[col] = db[col].filter(x => x.id !== id);
  if (DEMO) saveLocal();
}

// Lista sem os itens da lixeira
export const live = col => db[col].filter(x => !x.excluidoEm);

/* ---------------- backup ---------------- */
export function backupJson() {
  return JSON.stringify({ geradoEm: nowIso(), versao: 1, ...db }, null, 2);
}
export async function importJson(text) {
  const data = JSON.parse(text);
  for (const c of COLS) for (const r of data[c] || []) await save(c, r);
}
export function resetDemo() { localStorage.removeItem(LS); location.reload(); }
