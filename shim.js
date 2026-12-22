/* Standalone runtime: replaces Claude's artifact runtime with Firebase (login + Firestore).
   Every signed-in person gets their own private space: users/{uid}/... */
(function () {
  const cfg = window.FIREBASE_CONFIG;
  const T = {
    ko: { title: '운동 기록', sub: '로그인하면 내 기록이 내 계정에만 저장돼.', google: 'Google로 로그인', or: '또는 이메일', email: '이메일', pw: '비밀번호 (6자 이상)', login: '로그인', signup: '새 계정 만들기', noCfg: 'firebase-config.js 설정이 아직 비어 있어. README를 따라 채워줘.', reset: '비밀번호를 잊었어', resetSent: '비밀번호 재설정 메일을 보냈어.' },
    de: { title: 'Trainingslog', sub: 'Melde dich an – deine Daten bleiben in deinem Konto.', google: 'Mit Google anmelden', or: 'oder E-Mail', email: 'E-Mail', pw: 'Passwort (min. 6 Zeichen)', login: 'Anmelden', signup: 'Konto erstellen', noCfg: 'firebase-config.js ist noch leer. Siehe README.', reset: 'Passwort vergessen', resetSent: 'E-Mail zum Zurücksetzen gesendet.' },
    en: { title: 'Workout log', sub: 'Sign in – your data stays in your own account.', google: 'Sign in with Google', or: 'or email', email: 'Email', pw: 'Password (6+ characters)', login: 'Sign in', signup: 'Create account', noCfg: 'firebase-config.js is still empty. Follow the README.', reset: 'Forgot password', resetSent: 'Password reset email sent.' }
  };
  let lang = 'ko';
  try { lang = (JSON.parse(localStorage.getItem('gl-prefs') || '{}').lang) || (navigator.language || 'ko').slice(0, 2); } catch (e) {}
  const L = T[lang] || T.ko;

  /* Firestore cannot store arrays inside arrays: pack those as JSON text, unpack on read. */
  const enc = v => {
    if (v === undefined) return null;
    if (Array.isArray(v)) return v.some(Array.isArray) ? { __j: JSON.stringify(v) } : v.map(enc);
    if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) { const o = {}; for (const k in v) if (v[k] !== undefined) o[k] = enc(v[k]); return o; }
    return v;
  };
  const dec = v => {
    if (Array.isArray(v)) return v.map(dec);
    if (v && typeof v === 'object') {
      const ks = Object.keys(v);
      if (ks.length === 1 && ks[0] === '__j' && typeof v.__j === 'string') { try { return JSON.parse(v.__j); } catch (e) { return null; } }
      const o = {}; for (const k of ks) o[k] = dec(v[k]); return o;
    }
    return v;
  };
  const wDS = s => ({ id: s.id, exists: s.exists, metadata: s.metadata, data: () => (s.exists ? Object.freeze(dec(s.data())) : undefined) });
  const wQS = sn => ({ docs: sn.docs.map(wDS), size: sn.size, empty: sn.empty, metadata: sn.metadata });
  const META = { includeMetadataChanges: true };
  function wCol(ref) {
    return {
      id: ref.id,
      doc: id => wDoc(id ? ref.doc(id) : ref.doc()),
      where: (...a) => wCol(ref.where(...a)),
      orderBy: (...a) => wCol(ref.orderBy(...a)),
      limit: n => wCol(ref.limit(n)),
      get: () => ref.get().then(wQS),
      onSnapshot: (cb, err) => ref.onSnapshot(META, sn => cb(wQS(sn)), err)
    };
  }
  function wDoc(ref) {
    return {
      id: ref.id,
      set: (d, o) => ref.set(enc(d), o || {}),
      update: d => ref.update(enc(d)),
      delete: () => ref.delete(),
      get: () => ref.get().then(wDS),
      onSnapshot: (cb, err) => ref.onSnapshot(META, s => cb(wDS(s)), err),
      collection: p => wCol(ref.collection(p))
    };
  }

  let ready, readyRes;
  ready = new Promise(r => (readyRes = r));
  const api = {
    use: async name => {
      const ctx = await ready;
      if (!ctx) return null;
      if (name === 'db') {
        const base = 'users/' + ctx.user.uid + '/';
        return { collection: p => wCol(ctx.fs.collection(base + p)), doc: p => wDoc(ctx.fs.doc(base + p)) };
      }
      if (name === 'user') {
        const u = ctx.user;
        const me = { id: u.uid, name: u.displayName || (u.email || '').split('@')[0], avatarUrl: u.photoURL || '' };
        return { isOwner: async () => true, me: async () => me, id: async () => u.uid };
      }
      return null; // AI features (sample) are not available outside Claude
    }
  };
  window.claude = api;

  function gate(msg) {
    let el = document.getElementById('authGate');
    if (!el) {
      el = document.createElement('div');
      el.id = 'authGate';
      el.innerHTML = `<style>
#authGate{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:#10191e;color:#eef2f4;color-scheme:dark;font-family:Pretendard Variable,system-ui,sans-serif;padding:20px}
#authGate .bx{width:min(360px,100%);display:grid;gap:10px}#authGate h1{margin:0;font-size:28px}#authGate p{margin:0 0 6px;color:#8fa0a6;font-size:14px}
#authGate input{font:inherit;font-size:16px;padding:12px;border-radius:12px;border:1px solid #2a3a40;background:#162228;color:#eef2f4}
#authGate button{font:inherit;font-size:16px;font-weight:700;padding:12px;border-radius:12px;border:1px solid #2a3a40;background:#162228;color:inherit;cursor:pointer}
#authGate .pri{background:#e4572e;border-color:#e4572e;color:#fff}#authGate .or{text-align:center;font-size:12px;color:#8fa0a6;margin:4px 0}
#authGate .msg{color:#ff8a70;font-size:13px;min-height:1em}#authGate .lnk{background:none;border:0;font-size:13px;color:#8fa0a6;padding:4px}</style>
<div class="bx"><h1>🏋️ ${L.title}</h1><p>${L.sub}</p>
<button class="pri" id="agG">${L.google}</button><div class="or">— ${L.or} —</div>
<input id="agE" type="email" autocomplete="email" placeholder="${L.email}"><input id="agP" type="password" autocomplete="current-password" placeholder="${L.pw}">
<button id="agIn">${L.login}</button><button id="agUp">${L.signup}</button><button class="lnk" id="agR">${L.reset}</button><div class="msg" id="agM"></div></div>`;
      document.body.appendChild(el);
    }
    el.style.display = '';
    document.getElementById('agM').textContent = msg || '';
    return el;
  }

  if (!cfg || !cfg.apiKey || /REPLACE/.test(cfg.apiKey)) {
    document.addEventListener('DOMContentLoaded', () => { gate(L.noCfg); for (const b of document.querySelectorAll('#authGate button')) b.disabled = true; });
    return;
  }
  firebase.initializeApp(cfg);
  const auth = firebase.auth();
  const fs = firebase.firestore();
  try { fs.settings({ ignoreUndefinedProperties: true, merge: true }); } catch (e) {}
  fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  window.__logout = () => auth.signOut().then(() => location.reload());
  auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
  auth.getRedirectResult().catch(e => { window.__authErr = e; const m = document.getElementById('agM'); if (m) m.textContent = (e && (e.message || e.code)) || ''; });

  let started = false;
  auth.onAuthStateChanged(user => {
    if (user) {
      const g = document.getElementById('authGate'); if (g) g.style.display = 'none';
      if (!started) { started = true; readyRes({ user, fs }); }
      return;
    }
    const show = () => {
      gate(window.__authErr ? (window.__authErr.message || window.__authErr.code) : '');
      const m = t => (document.getElementById('agM').textContent = t);
      const err = e => m((e && (e.message || e.code)) || String(e));
      document.getElementById('agG').onclick = () => {
        const p = new firebase.auth.GoogleAuthProvider();
        p.setCustomParameters({ prompt: 'select_account' });
        // Popup works in Safari; redirect breaks there because Safari blocks cross-site storage.
        auth.signInWithPopup(p).catch(e => {
          if (e && /popup-blocked|operation-not-supported/.test(e.code || '')) auth.signInWithRedirect(p).catch(err);
          else if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') err(e);
        });
      };
      const ep = () => [document.getElementById('agE').value.trim(), document.getElementById('agP').value];
      document.getElementById('agIn').onclick = () => { const [e, p] = ep(); auth.signInWithEmailAndPassword(e, p).catch(err); };
      document.getElementById('agUp').onclick = () => { const [e, p] = ep(); auth.createUserWithEmailAndPassword(e, p).catch(err); };
      document.getElementById('agR').onclick = () => { const [e] = ep(); auth.sendPasswordResetEmail(e).then(() => m(L.resetSent)).catch(err); };
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
  });
})();
