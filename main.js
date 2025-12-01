// main.js - REST-based global chat (no Firebase SDK). Polls DB frequently for updates.
// IMPORTANT: set DATABASE_URL to your Realtime DB root (must end with a slash).
// For example: https://instashittest-default-rtdb.firebaseio.com/

const DATABASE_URL = "https://instashittest-default-rtdb.firebaseio.com/"; // <- EDIT if different

const boxA = document.getElementById('boxA');
const boxB = document.getElementById('boxB');
const status = document.getElementById('connectionStatus');
const lastA = document.getElementById('lastA');
const lastB = document.getElementById('lastB');
const clearA = document.getElementById('clearA');
const clearB = document.getElementById('clearB');

let localA_ts = 0;
let localB_ts = 0;
let pollingInterval = 700; // ms
let isPolling = true;

status.textContent = 'Connecting (REST)…';

async function fetchJSON(path) {
  try {
    const res = await fetch(DATABASE_URL + path + '.json', {cache: 'no-store'});
    if (!res.ok) throw new Error('network');
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function putJSON(path, data) {
  try {
    const res = await fetch(DATABASE_URL + path + '.json', {
      method: 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(data)
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

async function loadInitial() {
  const [a, b] = await Promise.all([fetchJSON('chatboxA'), fetchJSON('chatboxB')]);
  if (a && typeof a.value === 'string') { boxA.value = a.value; localA_ts = a.ts || 0; lastA.textContent = new Date(localA_ts).toLocaleString(); }
  if (b && typeof b.value === 'string') { boxB.value = b.value; localB_ts = b.ts || 0; lastB.textContent = new Date(localB_ts).toLocaleString(); }
  status.textContent = 'Connected (REST) ✓';
}

async function pollOnce() {
  const [a, b] = await Promise.all([fetchJSON('chatboxA'), fetchJSON('chatboxB')]);
  if (a && a.ts && a.ts > localA_ts) {
    boxA.value = a.value || '';
    localA_ts = a.ts;
    lastA.textContent = new Date(localA_ts).toLocaleString();
  }
  if (b && b.ts && b.ts > localB_ts) {
    boxB.value = b.value || '';
    localB_ts = b.ts;
    lastB.textContent = new Date(localB_ts).toLocaleString();
  }
}

async function pollLoop() {
  while (isPolling) {
    try {
      await pollOnce();
    } catch(e) {}
    await new Promise(r => setTimeout(r, pollingInterval));
  }
}

boxA.addEventListener('input', async () => {
  const v = boxA.value;
  const ts = Date.now();
  // optimistic update
  localA_ts = ts;
  lastA.textContent = new Date(localA_ts).toLocaleString();
  // write to DB
  await putJSON('chatboxA', { value: v, ts: ts });
});

boxB.addEventListener('input', async () => {
  const v = boxB.value;
  const ts = Date.now();
  localB_ts = ts;
  lastB.textContent = new Date(localB_ts).toLocaleString();
  await putJSON('chatboxB', { value: v, ts: ts });
});

clearA.addEventListener('click', async () => {
  if (!confirm('Clear Chatbox A for everyone?')) return;
  const ts = Date.now();
  boxA.value = '';
  localA_ts = ts;
  lastA.textContent = new Date(localA_ts).toLocaleString();
  await putJSON('chatboxA', { value: '', ts });
});

clearB.addEventListener('click', async () => {
  if (!confirm('Clear Chatbox B for everyone?')) return;
  const ts = Date.now();
  boxB.value = '';
  localB_ts = ts;
  lastB.textContent = new Date(localB_ts).toLocaleString();
  await putJSON('chatboxB', { value: '', ts });
});

// start
(async function(){
  await loadInitial();
  pollLoop();
})();