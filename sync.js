// habitcore: kirish oynasi + Firestore sinxronlash
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut }
    from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, doc, onSnapshot, runTransaction }
    from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyC6n5DOlJQPQ-liSHQw4ftKOYAcbXeFxfM",
    authDomain: "habitcore.firebaseapp.com",
    projectId: "habitcore",
    storageBucket: "habitcore.firebasestorage.app",
    messagingSenderId: "335069810634",
    appId: "1:335069810634:web:2c36287f32ba5a20e44933"
};

// ---------- Brauzerdagi ma'lumot ----------
const SKIP = ['habitcore_demo_backup'];
const isDataKey = k => k.startsWith('habitcore_') && !SKIP.includes(k);
function snapshot() {
    const o = {};
    Object.keys(localStorage).filter(isDataKey).sort().forEach(k => o[k] = localStorage.getItem(k));
    return JSON.stringify(o);
}
function hash(s) {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return String(h);
}
// Ilova ishga tushib, ma'lumotni o'zgartirishidan OLDINGI holat
const bootData = snapshot();

// ---------- Kirish oynasi ----------
const gate = document.createElement('div');
gate.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0b0b0f;color:#fff;display:flex;align-items:center;justify-content:center;font-family:sans-serif';
gate.innerHTML = `
  <form style="display:flex;flex-direction:column;gap:12px;width:min(320px,90vw)">
    <h2 style="margin:0;text-align:center">habitcore</h2>
    <input type="email" placeholder="Email" autocomplete="username" required style="padding:12px;border-radius:8px;border:1px solid #333;background:#16161c;color:#fff">
    <input type="password" placeholder="Parol" autocomplete="current-password" required style="padding:12px;border-radius:8px;border:1px solid #333;background:#16161c;color:#fff">
    <button type="submit" style="padding:12px;border-radius:8px;border:0;background:#10b981;color:#fff;font-weight:700;cursor:pointer">Kirish</button>
    <div role="status" style="min-height:20px;text-align:center;font-size:14px;color:#f59e0b"></div>
  </form>`;
document.body.appendChild(gate);
// Ilovaning klaviatura tugmalari kirish oynasiga xalaqit bermasin
['keydown', 'keyup', 'keypress'].forEach(t => gate.addEventListener(t, e => e.stopPropagation()));

const form = gate.querySelector('form');
const [emailInput, passInput] = form.querySelectorAll('input');
const msg = form.querySelector('[role="status"]');

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

form.addEventListener('submit', async e => {
    e.preventDefault();
    msg.textContent = 'Tekshirilmoqda...';
    try {
        await signInWithEmailAndPassword(auth, emailInput.value.trim(), passInput.value);
        passInput.value = '';
    } catch (err) {
        console.error(err);
        msg.textContent = err.code === 'auth/network-request-failed'
            ? "Internet bilan muammo" : "Email yoki parol noto'g'ri (yoki juda ko'p urinish)";
    }
});

// ---------- Sinxronlash ----------
let ref = null, unsubscribe = null, timer = null, ready = false, busy = false;

const getRev = () => Number(localStorage.getItem('hcsync_rev') || 0);
const getHash = () => localStorage.getItem('hcsync_hash');
function markSynced(rev, data) {
    localStorage.setItem('hcsync_rev', rev);
    localStorage.setItem('hcsync_hash', hash(data));
}

// Bulutdagi ma'lumotni shu brauzerga yozib, sahifani yangilaydi
function applyCloud(cloud) {
    ready = false;
    localStorage.setItem('hcsync_backup', snapshot());
    const data = JSON.parse(cloud.data);
    Object.keys(localStorage).filter(isDataKey).forEach(k => localStorage.removeItem(k));
    Object.entries(data).forEach(([k, v]) => localStorage.setItem(k, v));
    markSynced(cloud.rev, snapshot());
    location.reload();
}

async function upload() {
    if (!ready || busy) return;
    const data = snapshot();
    if (hash(data) === getHash()) return;
    busy = true;
    try {
        const base = getRev();
        const rev = await runTransaction(db, async tx => {
            const s = await tx.get(ref);
            const current = s.exists() ? s.data().rev : 0;
            if (current !== base) return null; // boshqa qurilma yozgan: onSnapshot hal qiladi
            tx.set(ref, { data, rev: current + 1, updatedAt: Date.now() });
            return current + 1;
        });
        if (rev !== null) markSynced(rev, data);
    } catch (err) {
        console.error('Sinxronlash xatosi', err);
    } finally {
        busy = false;
    }
}

function handleCloud(snap, firstTime) {
    // Internetsiz keshdan kelgan javobga ishonmaymiz
    if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return false;

    if (!snap.exists()) {
        const ok = confirm("Bulut hali bo'sh.\n\nSHU brauzerdagi odat va statistikalar bulutga yuklansinmi?\n\nFaqat o'z ma'lumotlaringiz turgan asosiy brauzerda OK bosing.");
        if (!ok) { signOut(auth); return false; }
        localStorage.setItem('hcsync_rev', 0);
        localStorage.removeItem('hcsync_hash');
        ready = true;
        upload();
        return true;
    }

    const cloud = snap.data();
    if (cloud.rev === getRev() && getHash() !== null) { ready = true; return true; }
    if (busy) return false;

    // Bulut yangiroq. Bu brauzerda yuklanmagan o'zgarish bormi?
    const local = firstTime ? bootData : snapshot();
    const unsynced = getHash() !== null && hash(local) !== getHash();
    if (unsynced && !confirm("Bulutda boshqa qurilmadan yangiroq ma'lumot bor, bu brauzerda esa yuklanmagan o'zgarish bor.\n\nOK: bulutdagisini olish\nBekor qilish: shu brauzerdagisini bulutga yozish")) {
        localStorage.setItem('hcsync_rev', cloud.rev);
        localStorage.removeItem('hcsync_hash');
        ready = true;
        upload();
        return true;
    }
    applyCloud(cloud);
    return false;
}

const logoutBtn = document.createElement('button');
logoutBtn.textContent = 'Chiqish';
logoutBtn.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:9999;padding:8px 14px;border-radius:8px;border:1px solid #444;background:#16161c;color:#fff;cursor:pointer;display:none';
logoutBtn.addEventListener('click', async () => { await upload(); await signOut(auth); });
document.body.appendChild(logoutBtn);

onAuthStateChanged(auth, user => {
    if (unsubscribe) unsubscribe();
    clearInterval(timer);
    unsubscribe = null; ready = false;

    if (!user) {
        gate.style.display = 'flex';
        logoutBtn.style.display = 'none';
        msg.textContent = '';
        return;
    }

    msg.textContent = 'Yuklanmoqda...';
    ref = doc(db, 'users', user.uid);
    let firstTime = true;
    unsubscribe = onSnapshot(ref, { includeMetadataChanges: true }, snap => {
        if (handleCloud(snap, firstTime)) {
            firstTime = false;
            gate.style.display = 'none';
            logoutBtn.style.display = 'block';
        }
    }, err => {
        console.error(err);
        msg.textContent = "Bazaga ulanib bo'lmadi. Internet va Firestore Rules ni tekshiring.";
    });
    timer = setInterval(upload, 3000);
});

document.addEventListener('visibilitychange', () => { if (document.hidden) upload(); });
