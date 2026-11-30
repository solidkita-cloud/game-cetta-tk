// =========================================================
// ARENA.JS - ARENA TANDING CERDAS (VS BOT KIKO & DUEL ANAK VS ANAK)
// 1. Mode VS Bot Kiko (Dynamic Kid-Friendly Timer)
// 2. Mode Anak vs Anak (Split-Screen 1 Layar Berhadapan 180°)
// Zero Spoiler Answers & Procedural Random Math Mixing
// =========================================================

var VS_DURATIONS = [
  { val: 15, label: "15s (Santai) 🟢", desc: "Cocok untuk TK / PAUD" },
  { val: 20, label: "20s (Sangat Santai) 🟢", desc: "Banyak Waktu Berpikir" },
  { val: 0,  label: "Tanpa Waktu (Bebas) 🧘", desc: "Santai Sepuasnya" },
  { val: 10, label: "10s (Sedang) 🟡", desc: "Mulai Lancar Membaca" },
  { val: 5,  label: "5s (Kilat) 🔴", desc: "Tantangan Cepat" }
];

var currentArenaMode = 'bot'; // 'bot' or 'pvp'

var vsBattle = {
  active: false,
  round: 1,
  totalRounds: 5,
  playerScore: 0,
  botScore: 0,
  duration: 15,
  timeLeft: 15,
  timerInterval: null,
  botTimeout: null,
  roundLocked: false,
  questionPool: [],
  currentQuestion: null
};

var pvpState = {
  active: false,
  deviceMode: 'phone', // 'phone' (Gantian Giliran), 'tablet' (Split 180°), 'laptop' (Berdampingan + Keyboard)
  phoneTurn: 1,        // 1 (Tim Pandi) or 2 (Tim Miko)
  round: 1,
  totalRounds: 5,
  p1Score: 0,
  p2Score: 0,
  p1Cooldown: false,
  p2Cooldown: false,
  roundLocked: false,
  questionPool: [],
  currentQuestion: null
};

// Clean Question Master Pool (ZERO star/emoji spoilers!)
var vsQuestionsPoolMaster = [
  { q: "M-A ditambah T-A dibaca apa?", ans: "MATA 👀", opts: ["MATA 👀", "BAJU 👕", "KUKU 💅", "BOLA ⚽"] },
  { q: "Hewan apa yang bersuara 'Moo moo'?", ans: "Sapi 🐄", opts: ["Ayam 🐔", "Sapi 🐄", "Kucing 🐱", "Kuda 🐴"] },
  { q: "Warna langit cerah di siang hari apa?", ans: "Biru 💧", opts: ["Merah 🍎", "Biru 💧", "Hijau 🌿", "Hitam 🌑"] },
  { q: "Kelinci suka makan sayur apa?", ans: "Wortel 🥕", opts: ["Wortel 🥕", "Batu 🪨", "Kayu 🪵", "Cabai 🌶️"] },
  { q: "B-A ditambah J-U dibaca apa?", ans: "BAJU 👕", opts: ["BOLA ⚽", "BAJU 👕", "ROTI 🍞", "BUKU 📖"] },
  { q: "Kendaraan yang terbang tinggi di awan?", ans: "Pesawat ✈️", opts: ["Mobil 🚗", "Kapal 🚢", "Pesawat ✈️", "Sepeda 🚲"] },
  { q: "Benda langit yang bersinar di malam hari?", ans: "Bulan 🌙", opts: ["Matahari ☀️", "Bulan 🌙", "Pelangi 🌈", "Awan ☁️"] },
  { q: "Hewan apa yang suka makan pisang?", ans: "Monyet 🐒", opts: ["Monyet 🐒", "Singa 🦁", "Ikan 🐟", "Kuda 🐴"] },
  { q: "B-O ditambah L-A dibaca apa?", ans: "BOLA ⚽", opts: ["BOLA ⚽", "BUKU 📚", "BATA 🧱", "BIRU 💧"] },
  { q: "Warna buah pisang yang matang manis apa?", ans: "Kuning 🟡", opts: ["Kuning 🟡", "Biru 💧", "Hitam 🌑", "Ungu 🍇"] },
  { q: "Kiblat sholat umat Islam menghadap ke mana?", ans: "Ka'bah 🕋", opts: ["Ka'bah 🕋", "Gunung ⛰️", "Lautan 🌊", "Pohon 🌳"] },
  { q: "R-O ditambah T-I dibaca apa?", ans: "ROTI 🍞", opts: ["ROTI 🍞", "RODA 🛞", "RUSA 🦌", "RAKIT 🪵"] },
  { q: "Hewan yang bersuara 'Kukuruyuk' di pagi hari?", ans: "Ayam Jago 🐓", opts: ["Ayam Jago 🐓", "Bebek 🦆", "Kucing 🐱", "Kambing 🐐"] },
  { q: "Benda langit yang muncul sehabis hujan reda?", ans: "Pelangi 🌈", opts: ["Pelangi 🌈", "Petir ⚡", "Lampu 💡", "Awan Hitam ☁️"] },
  { q: "Kucing suka makan lauk apa?", ans: "Ikan 🐟", opts: ["Ikan 🐟", "Daun 🍃", "Batu 🪨", "Soda 🥤"] },
  { q: "Kendaraan yang berjalan di atas rel besi?", ans: "Kereta Api 🚂", opts: ["Kereta Api 🚂", "Mobil 🚗", "Kapal 🚢", "Pesawat ✈️"] },
  { q: "Sayur berwarna oranye yang menyehatkan mata?", ans: "Wortel 🥕", opts: ["Wortel 🥕", "Permen 🍬", "Cokelat 🍫", "Es Krim 🍦"] },
  { q: "Sebelum makan dan minum kita membaca doa apa?", ans: "Bismillah 🤲", opts: ["Bismillah 🤲", "Horeee 🎉", "Aduh 😮", "Halo 👋"] },
  { q: "Bentuk roda sepeda dan bola adalah apa?", ans: "Lingkaran 🟡", opts: ["Lingkaran 🟡", "Kotak 🟦", "Segitiga 🔺", "Bintang ⭐"] },
  { q: "B-U ditambah K-U dibaca apa?", ans: "BUKU 📚", opts: ["BUKU 📚", "BUSA 🧼", "BULU 🪶", "BUMI 🌍"] },
  { q: "Panda yang lucu suka makan apa?", ans: "Bambu 🎋", opts: ["Bambu 🎋", "Burger 🍔", "Permen 🍬", "Es Krim 🍦"] }
];

// Procedural Dynamic Math Question Generator (No Spoilers, Always Fresh!)
function generateProceduralArenaMath() {
  var isAdd = Math.random() > 0.4;
  var ansNum = 0;
  var qText = '';

  if (isAdd) {
    var a = Math.floor(Math.random() * 5) + 1; // 1..5
    var b = Math.floor(Math.random() * 5) + 1; // 1..5
    ansNum = a + b;
    qText = a + " ditambah " + b + " sama dengan berapa?";
  } else {
    var total = Math.floor(Math.random() * 6) + 3; // 3..8
    var sub = Math.floor(Math.random() * (total - 1)) + 1;
    ansNum = total - sub;
    qText = total + " dikurang " + sub + " sama dengan berapa?";
  }

  var opts = [String(ansNum)];
  while (opts.length < 4) {
    var delta = (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 3) + 1);
    var cand = ansNum + delta;
    if (cand >= 0 && cand <= 12 && opts.indexOf(String(cand)) === -1) {
      opts.push(String(cand));
    }
  }
  opts = shuffleArray(opts);
  return { q: qText, ans: String(ansNum), opts: opts };
}

function buildArenaBattleDeck(count) {
  var deck = [];
  var generalPool = shuffleArray(vsQuestionsPoolMaster);
  // Mix 2 fresh procedural math questions + general questions
  deck.push(generateProceduralArenaMath());
  deck.push(generateProceduralArenaMath());
  for (var i = 0; i < count - 2 && i < generalPool.length; i++) {
    deck.push(generalPool[i]);
  }
  return shuffleArray(deck);
}

// ---------------------------------------------------------
// Shared Modal & Exit Controls
// ---------------------------------------------------------
function closeVsModal() {
  var modal = document.getElementById('modal-vs-finish');
  if (modal) {
    modal.classList.remove('modal-active');
    modal.style.display = 'none';
  }
}

function exitVsBattleToMap() {
  closeVsModal();
  if (typeof closeAllModals === 'function') closeAllModals();

  vsBattle.active = false;
  vsBattle.roundLocked = true;
  clearInterval(vsBattle.timerInterval);
  vsBattle.timerInterval = null;
  clearTimeout(vsBattle.botTimeout);
  vsBattle.botTimeout = null;

  pvpState.active = false;
  pvpState.roundLocked = true;
  window.removeEventListener('keydown', handlePvpKeydown);

  if (typeof goToScene === 'function') {
    goToScene('map');
  }
  if (typeof setMascotSpeech === 'function') {
    setMascotSpeech("Kembali ke Peta Wahana! Pilih permainan lainnya yuk! 🗺️✨");
  }
}

function exitPvpDuelToMap() {
  exitVsBattleToMap();
}

function replayCurrentArenaMatch() {
  closeVsModal();
  if (currentArenaMode === 'pvp') {
    startPvpDuelBattle();
  } else {
    startVsBattle();
  }
}

// =========================================================
// MODE 1: VS BOT KIKO (SINGLE PLAYER)
// =========================================================
function startVsBattle() {
  closeVsModal();
  currentArenaMode = 'bot';
  vsBattle.active = true;
  vsBattle.round = 1;
  vsBattle.playerScore = 0;
  vsBattle.botScore = 0;
  vsBattle.roundLocked = false;

  var savedDur = localStorage.getItem('cetta_vs_duration');
  if (savedDur !== null) {
    vsBattle.duration = parseInt(savedDur, 10);
  } else {
    vsBattle.duration = 15;
  }

  vsBattle.questionPool = buildArenaBattleDeck(vsBattle.totalRounds);

  if (typeof goToScene === 'function') {
    goToScene('vs');
  }

  updateVsScoreboard();
  updateVsDurationBadge();
  speakNatural("Arena Tanding melawan Bot Kiko dimulai! Santai saja ya sayang, pasti bisa!");
  renderVsRound();
}

function cycleVsDuration() {
  if (typeof playTonePop === 'function') playTonePop();
  var currVal = vsBattle.duration;
  var currIdx = VS_DURATIONS.findIndex(function(d) { return d.val === currVal; });
  if (currIdx === -1) currIdx = 0;
  var nextIdx = (currIdx + 1) % VS_DURATIONS.length;
  var next = VS_DURATIONS[nextIdx];

  vsBattle.duration = next.val;
  localStorage.setItem('cetta_vs_duration', next.val);
  updateVsDurationBadge();

  if (typeof speakNatural === 'function') {
    if (next.val > 0) {
      speakNatural("Waktu diatur ke " + next.val + " detik!");
    } else {
      speakNatural("Mode Santai Bebas tanpa batas waktu!");
    }
  }

  if (vsBattle.active && !vsBattle.roundLocked) {
    applyDurationToActiveRound();
  }
}

function updateVsDurationBadge() {
  var b = document.getElementById('vs-duration-badge');
  if (!b) return;
  var d = VS_DURATIONS.find(function(item) { return item.val === vsBattle.duration; });
  b.textContent = d ? d.label : (vsBattle.duration + "s");
}

function updateVsTimerDisplay() {
  var t = document.getElementById('vs-timer-text');
  if (!t) return;
  if (vsBattle.duration === 0) {
    t.textContent = "Santai (Tanpa Batas)";
    t.style.color = "#69F0AE";
  } else {
    t.textContent = vsBattle.timeLeft + " Detik";
    if (vsBattle.timeLeft <= 3) {
      t.style.color = "#FF5252";
    } else if (vsBattle.timeLeft <= 7) {
      t.style.color = "#FFD54F";
    } else {
      t.style.color = "#69F0AE";
    }
  }
}

function getBotDelayForDuration(duration) {
  if (duration === 0) return 60000;
  var minDelay = duration * 1000 * 0.72;
  var maxDelay = duration * 1000 * 0.90;
  return minDelay + Math.random() * (maxDelay - minDelay);
}

function applyDurationToActiveRound() {
  clearInterval(vsBattle.timerInterval);
  clearTimeout(vsBattle.botTimeout);

  var totalSec = vsBattle.duration;
  vsBattle.timeLeft = (totalSec > 0 ? totalSec : 999);
  updateVsTimerDisplay();

  var timerBar = document.getElementById('vs-timer-bar');
  if (timerBar) {
    timerBar.style.transition = 'none';
    timerBar.style.width = '100%';
    if (totalSec > 0) {
      setTimeout(function() {
        timerBar.style.transition = 'width ' + totalSec + 's linear';
        timerBar.style.width = '0%';
      }, 50);
    }
  }

  if (totalSec > 0) {
    vsBattle.timerInterval = setInterval(function() {
      vsBattle.timeLeft--;
      updateVsTimerDisplay();
      if (vsBattle.timeLeft <= 0) {
        clearInterval(vsBattle.timerInterval);
        if (!vsBattle.roundLocked) {
          onVsRoundTimeout();
        }
      }
    }, 1000);
  }

  var botDelay = getBotDelayForDuration(totalSec);
  vsBattle.botTimeout = setTimeout(function() {
    if (!vsBattle.roundLocked && vsBattle.active) {
      botAnswersNow();
    }
  }, botDelay);
}

function renderVsRound() {
  vsBattle.roundLocked = false;
  var totalSec = vsBattle.duration;
  vsBattle.timeLeft = (totalSec > 0 ? totalSec : 999);

  var pool = vsBattle.questionPool;
  var qItem = pool[(vsBattle.round - 1) % pool.length] || vsQuestionsPoolMaster[0];

  var shuffledOpts = shuffleArray(qItem.opts);
  vsBattle.currentQuestion = {
    q: qItem.q,
    ans: qItem.ans,
    shuffledOpts: shuffledOpts
  };

  var qBox = document.getElementById('vs-question-text');
  if (qBox) qBox.textContent = qItem.q;

  var roundBadge = document.getElementById('vs-round-badge');
  if (roundBadge) roundBadge.textContent = "RONDE " + vsBattle.round + " / " + vsBattle.totalRounds;

  var grid = document.getElementById('vs-answers-grid');
  if (grid) {
    grid.innerHTML = shuffledOpts.map(function(opt, idx) {
      return `
        <button class="option-btn vs-opt-btn" onclick="handleVsPlayerAnswer(this, ${idx})">
          ${opt}
        </button>
      `;
    }).join('');
  }

  updateVsDurationBadge();
  applyDurationToActiveRound();
}

function handleVsPlayerAnswer(btn, optIdx) {
  if (vsBattle.roundLocked) return;
  vsBattle.roundLocked = true;
  clearInterval(vsBattle.timerInterval);
  clearTimeout(vsBattle.botTimeout);

  var q = vsBattle.currentQuestion;
  var chosen = q.shuffledOpts[optIdx];
  var isCorrect = (chosen === q.ans);

  if (isCorrect) {
    if (typeof playToneWhistle === 'function') playToneWhistle();
    if (typeof playToneChime === 'function') playToneChime();
    btn.classList.add('opt-correct');
    vsBattle.playerScore++;
    updateVsScoreboard();
    speakNatural("Hebat! " + window.gameState.playerName + " dapat poin!");
  } else {
    if (typeof playToneBoing === 'function') playToneBoing();
    btn.classList.add('opt-wrong');
    speakNatural("Kurang tepat sayang, poin untuk Bot Kiko!");
    vsBattle.botScore++;
    updateVsScoreboard();
  }

  setTimeout(nextVsRound, 1500);
}

function botAnswersNow() {
  if (vsBattle.roundLocked) return;
  vsBattle.roundLocked = true;
  clearInterval(vsBattle.timerInterval);

  var botCorrect = Math.random() < 0.70;
  if (botCorrect) {
    if (typeof playToneWhistle === 'function') playToneWhistle();
    vsBattle.botScore++;
    updateVsScoreboard();
    speakNatural("Bot Kiko menjawab duluan!");
  } else {
    if (typeof playToneBoing === 'function') playToneBoing();
    speakNatural("Bot Kiko salah menjawab! Kesempatan buat kamu!");
  }

  setTimeout(nextVsRound, 1500);
}

function onVsRoundTimeout() {
  vsBattle.roundLocked = true;
  if (typeof playToneBoing === 'function') playToneBoing();
  speakNatural("Waktu habis untuk ronde ini!");
  setTimeout(nextVsRound, 1200);
}

function updateVsScoreboard() {
  var pName = document.getElementById('vs-player-name-hud');
  if (pName) pName.textContent = window.gameState.playerName;

  var pScore = document.getElementById('vs-player-score');
  if (pScore) pScore.textContent = vsBattle.playerScore;

  var bScore = document.getElementById('vs-bot-score');
  if (bScore) bScore.textContent = vsBattle.botScore;
}

function nextVsRound() {
  vsBattle.round++;
  if (vsBattle.round > vsBattle.totalRounds) {
    finishVsBattle();
  } else {
    renderVsRound();
  }
}

function finishVsBattle() {
  vsBattle.active = false;
  vsBattle.roundLocked = true;
  clearInterval(vsBattle.timerInterval);
  clearTimeout(vsBattle.botTimeout);

  if (typeof playToneFanfare === 'function') playToneFanfare();
  var winnerText = "";
  if (vsBattle.playerScore > vsBattle.botScore) {
    if (typeof addGameStars === 'function') addGameStars(5);
    winnerText = "🎉 Horeee! " + window.gameState.playerName + " Juara Tanding Cetta! Kamu dapat 5 Bintang Emas!";
  } else if (vsBattle.playerScore === vsBattle.botScore) {
    if (typeof addGameStars === 'function') addGameStars(3);
    winnerText = "🤝 Seri Hebat! Kamu dan Bot Kiko sama-sama pintar! Dapat 3 Bintang Emas!";
  } else {
    if (typeof addGameStars === 'function') addGameStars(2);
    winnerText = "👏 Pertandingan seru! Bot Kiko menang tipis, yuk tanding lagi!";
  }

  speakNatural(winnerText);

  var modal = document.getElementById('modal-vs-finish');
  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add('modal-active');
    var title = document.getElementById('vs-finish-title');
    if (title) title.textContent = (vsBattle.playerScore >= vsBattle.botScore ? "🏆 KAMU JUARANYA!" : "🤝 PERTANDINGAN SERU!");
    var sub = document.getElementById('vs-finish-sub');
    if (sub) sub.textContent = "Skor: " + window.gameState.playerName + " (" + vsBattle.playerScore + ") vs Bot Kiko (" + vsBattle.botScore + ")";
  }
}

// =========================================================
// MODE 2: DUEL ANAK VS ANAK (PVP MULTI-PERANGKAT: HP, TABLET, LAPTOP)
// 1. HP (Phone): Gantian Giliran (Pass & Play) - Layar Penuh & Tombol Besar!
// 2. Tablet: Split-Screen Meja Berhadapan (180°)
// 3. Laptop/PC: Berdampingan Kiri-Kanan + Kontrol Keyboard (P1: 1-4/A-F, P2: 7-0/J-;)
// =========================================================

function getSavedPvpDeviceMode() {
  try {
    var saved = localStorage.getItem('cetta_pvp_device');
    if (saved && (saved === 'phone' || saved === 'tablet' || saved === 'laptop')) {
      return saved;
    }
  } catch (e) {}
  var w = window.innerWidth || document.documentElement.clientWidth || 360;
  var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (!isTouch && w >= 850) return 'laptop';
  if (w >= 600) return 'tablet';
  return 'phone';
}

function openPvpDeviceModal() {
  var modal = document.getElementById('modal-pvp-device');
  var current = getSavedPvpDeviceMode();
  if (modal) {
    modal.classList.add('modal-active');
    ['phone', 'tablet', 'laptop'].forEach(function(m) {
      var btn = document.getElementById('btn-pvp-device-' + m);
      if (btn) {
        if (m === current) {
          btn.style.borderColor = '#FF9800';
          btn.style.background = '#FFF3E0';
        } else {
          btn.style.borderColor = '#E0E0E0';
          btn.style.background = '#FFFFFF';
        }
      }
    });
  } else {
    startPvpDuelWithMode(current);
  }
}

function closePvpDeviceModal() {
  var modal = document.getElementById('modal-pvp-device');
  if (modal) modal.classList.remove('modal-active');
}

function selectPvpDeviceAndStart(mode) {
  try { localStorage.setItem('cetta_pvp_device', mode); } catch (e) {}
  closePvpDeviceModal();
  startPvpDuelWithMode(mode);
}

function cyclePvpDeviceMode() {
  var modes = ['phone', 'tablet', 'laptop'];
  var nextIdx = (modes.indexOf(pvpState.deviceMode) + 1) % modes.length;
  var newMode = modes[nextIdx];
  pvpState.deviceMode = newMode;
  try { localStorage.setItem('cetta_pvp_device', newMode); } catch (e) {}
  if (typeof playTonePop === 'function') playTonePop();
  
  if (pvpState.deviceMode === 'laptop') {
    window.addEventListener('keydown', handlePvpKeydown);
  } else {
    window.removeEventListener('keydown', handlePvpKeydown);
  }
  renderPvpRound();
}

function startPvpDuelBattle() {
  openPvpDeviceModal();
}

function startPvpDuelWithMode(mode) {
  closeVsModal();
  currentArenaMode = 'pvp';
  pvpState.deviceMode = mode || getSavedPvpDeviceMode();
  pvpState.active = true;
  pvpState.phoneTurn = 1;
  pvpState.round = 1;
  pvpState.p1Score = 0;
  pvpState.p2Score = 0;
  pvpState.p1Cooldown = false;
  pvpState.p2Cooldown = false;
  pvpState.roundLocked = false;

  // Deck size: 10 if phone (5 for P1, 5 for P2), or 5 if shared
  var needed = (pvpState.deviceMode === 'phone') ? (pvpState.totalRounds * 2) : pvpState.totalRounds;
  pvpState.questionPool = buildArenaBattleDeck(needed);

  if (pvpState.deviceMode === 'laptop') {
    window.addEventListener('keydown', handlePvpKeydown);
  } else {
    window.removeEventListener('keydown', handlePvpKeydown);
  }

  if (typeof goToScene === 'function') {
    goToScene('pvp-duel');
  }

  renderPvpRound();
}

function handlePvpKeydown(e) {
  if (!pvpState.active || pvpState.roundLocked || pvpState.deviceMode !== 'laptop') return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;

  var key = e.key.toLowerCase();
  // Player 1 mappings: 1, 2, 3, 4 OR a, s, d, f
  if (key === '1' || key === 'a') {
    handlePvpAnswer(1, 0, document.getElementById('pvp-p1-btn-0'));
  } else if (key === '2' || key === 's') {
    handlePvpAnswer(1, 1, document.getElementById('pvp-p1-btn-1'));
  } else if (key === '3' || key === 'd') {
    handlePvpAnswer(1, 2, document.getElementById('pvp-p1-btn-2'));
  } else if (key === '4' || key === 'f') {
    handlePvpAnswer(1, 3, document.getElementById('pvp-p1-btn-3'));
  }
  // Player 2 mappings: 7, 8, 9, 0 OR j, k, l, ;
  else if (key === '7' || key === 'j') {
    handlePvpAnswer(2, 0, document.getElementById('pvp-p2-btn-0'));
  } else if (key === '8' || key === 'k') {
    handlePvpAnswer(2, 1, document.getElementById('pvp-p2-btn-1'));
  } else if (key === '9' || key === 'l') {
    handlePvpAnswer(2, 2, document.getElementById('pvp-p2-btn-2'));
  } else if (key === '0' || key === ';') {
    handlePvpAnswer(2, 3, document.getElementById('pvp-p2-btn-3'));
  }
}

function speakPvpQuestion() {
  if (!pvpState.currentQuestion) return;
  if (typeof speakNatural === 'function') {
    speakNatural(pvpState.currentQuestion.q);
  }
}

function renderPvpRound() {
  if (!pvpState.active) return;
  pvpState.roundLocked = false;
  pvpState.p1Cooldown = false;
  pvpState.p2Cooldown = false;

  var container = document.getElementById('pvp-duel-stage-container');
  if (!container) return;

  var pool = pvpState.questionPool;
  var qIdx = 0;
  if (pvpState.deviceMode === 'phone') {
    qIdx = (pvpState.phoneTurn === 1) ? (pvpState.round - 1) : (pvpState.totalRounds + pvpState.round - 1);
  } else {
    qIdx = (pvpState.round - 1);
  }
  var qItem = pool[qIdx % pool.length] || vsQuestionsPoolMaster[0];
  var opts = shuffleArray(qItem.opts);

  pvpState.currentQuestion = {
    q: qItem.q,
    ans: qItem.ans,
    shuffledOpts: opts
  };

  var modeLabel = (pvpState.deviceMode === 'phone') ? '📱 HP (Gantian)' :
                  (pvpState.deviceMode === 'tablet') ? '📟 Tablet (Meja)' : '💻 Laptop (Keyboard)';

  // ==========================================
  // 1. LAYOUT HP: GANTIAN GILIRAN (FULL SCREEN)
  // ==========================================
  if (pvpState.deviceMode === 'phone') {
    var isP1 = (pvpState.phoneTurn === 1);
    var teamName = isP1 ? "Tim Pandi (Pemain 1)" : "Tim Miko (Pemain 2)";
    var teamEmoji = isP1 ? "🐼" : "🐱";
    var teamColor = isP1 ? "#1B5E20" : "#E65100";
    var teamBg = isP1 ? "linear-gradient(180deg, #E8F5E9, #C8E6C9)" : "linear-gradient(180deg, #FFF3E0, #FFE0B2)";
    var currentScore = isP1 ? pvpState.p1Score : pvpState.p2Score;

    container.innerHTML = `
      <div style="flex:1; display:flex; flex-direction:column; background:${teamBg}; padding:10px 14px; gap:10px; overflow-y:auto;">
        <!-- Top Action Bar -->
        <div style="display:flex; justify-content:space-between; align-items:center; background:#2E3A23; color:#FFF; padding:6px 10px; border-radius:16px;">
          <button class="squish-btn" style="background:#FF5252; color:#FFF; font-size:12px; font-weight:800; padding:6px 10px; border-radius:12px; border:none;" onclick="exitPvpDuelToMap()">
            ⬅️ Keluar
          </button>
          <div style="font-size:13px; font-weight:900;">
            ⚔️ Soal ${pvpState.round} / ${pvpState.totalRounds}
          </div>
          <button class="squish-btn" style="background:#37474F; color:#FFF; font-size:11px; font-weight:800; padding:5px 8px; border-radius:12px; border:none;" onclick="cyclePvpDeviceMode()" title="Ganti Mode">
            ${modeLabel} ▾
          </button>
        </div>

        <!-- Active Player Badge Card -->
        <div style="background:#FFF; border-radius:18px; padding:10px 14px; border:2.5px solid ${isP1 ? '#81C784' : '#FFB74D'}; display:flex; justify-content:space-between; align-items:center; box-shadow:0 3px 8px rgba(0,0,0,0.06);">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:32px;">${teamEmoji}</span>
            <div>
              <div style="font-size:15px; font-weight:900; color:${teamColor};">${teamName}</div>
              <div id="pvp-phone-status" style="font-size:12px; font-weight:700; color:#555;">Giliranmu menjawab!</div>
            </div>
          </div>
          <div style="background:${isP1 ? '#E8F5E9' : '#FFF3E0'}; padding:6px 14px; border-radius:14px; border:2px solid ${isP1 ? '#4CAF50' : '#FF9800'}; font-size:16px; font-weight:900; color:${teamColor};">
            Skor: <span>${currentScore}</span> ⭐
          </div>
        </div>

        <!-- Question Box -->
        <div style="background:#FFF; border-radius:20px; padding:14px 12px; font-size:19px; font-weight:900; color:#2E3A23; text-align:center; border:2.5px solid ${isP1 ? '#A5D6A7' : '#FFE082'}; box-shadow:0 3px 10px rgba(0,0,0,0.05); position:relative;">
          ${qItem.q}
          <button class="squish-btn" style="position:absolute; right:8px; top:8px; background:#FFD54F; color:#3E2723; border:none; border-radius:50%; width:32px; height:32px; font-size:14px; display:flex; align-items:center; justify-content:center;" onclick="speakPvpQuestion()" title="Ulangi Suara">
            🔊
          </button>
        </div>

        <!-- Big 2x2 Answer Grid -->
        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:10px; flex:1; min-height:0;">
          ${opts.map(function(opt, idx) {
            return `
              <button id="pvp-p${pvpState.phoneTurn}-btn-${idx}" class="squish-btn pvp-ans-btn" style="font-size:19px; min-height:64px;" onclick="handlePvpAnswer(${pvpState.phoneTurn}, ${idx}, this)">
                ${opt}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
    speakPvpQuestion();
    return;
  }

  // ==========================================
  // 2. LAYOUT TABLET: SPLIT-SCREEN MEJA 180°
  // ==========================================
  if (pvpState.deviceMode === 'tablet') {
    container.innerHTML = `
      <div style="flex:1; display:flex; flex-direction:column; height:100%; width:100%; overflow:hidden;">
        <!-- PLAYER 2 ZONE (TOP, 180° ROTATED) -->
        <div class="pvp-duel-zone pvp-p2-flipped">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="font-size:24px;">🐱</span>
              <div>
                <div style="font-size:13px; font-weight:900; color:#E65100;">Tim Miko (Pemain 2)</div>
                <div id="pvp-p2-status" style="font-size:11px; font-weight:700; color:#F57C00;">Siap menjawab!</div>
              </div>
            </div>
            <div style="background:#FFF; padding:4px 12px; border-radius:14px; border:2px solid #FFB74D; font-size:16px; font-weight:900; color:#E65100;">
              Skor: <span id="pvp-p2-score">${pvpState.p2Score}</span>
            </div>
          </div>

          <div id="pvp-p2-question" style="background:#FFF; border-radius:16px; padding:8px 12px; font-size:16px; font-weight:800; color:#3E2723; text-align:center; border:2px solid #FFE082; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
            ${qItem.q}
          </div>

          <div id="pvp-p2-grid" class="pvp-ans-grid">
            ${opts.map(function(opt, idx) {
              return `
                <button id="pvp-p2-btn-${idx}" class="squish-btn pvp-ans-btn" onclick="handlePvpAnswer(2, ${idx}, this)">
                  ${opt}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- CENTER DIVIDER STRIP -->
        <div class="pvp-center-bar">
          <button class="squish-btn" style="background:#FF5252; color:#FFF; font-size:11px; padding:4px 10px; border-radius:12px; border:none;" onclick="exitPvpDuelToMap()">
            ⬅️ Keluar
          </button>
          <div style="font-size:13px; font-weight:900;">
            ⚔️ RONDE <span id="pvp-round-num">${pvpState.round} / ${pvpState.totalRounds}</span>
          </div>
          <div style="display:flex; gap:6px;">
            <button class="squish-btn" style="background:#37474F; color:#FFF; font-size:11px; padding:4px 8px; border-radius:12px; border:none;" onclick="cyclePvpDeviceMode()">
              ${modeLabel} ▾
            </button>
            <button class="squish-btn" style="background:#FFD54F; color:#3E2723; font-size:11px; padding:4px 10px; border-radius:12px; border:none;" onclick="speakPvpQuestion()">
              🔊 Soal
            </button>
          </div>
        </div>

        <!-- PLAYER 1 ZONE (BOTTOM, NORMAL 0°) -->
        <div class="pvp-duel-zone pvp-p1-normal">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="font-size:24px;">🐼</span>
              <div>
                <div style="font-size:13px; font-weight:900; color:#1B5E20;">Tim Pandi (Pemain 1)</div>
                <div id="pvp-p1-status" style="font-size:11px; font-weight:700; color:#388E3C;">Siap menjawab!</div>
              </div>
            </div>
            <div style="background:#FFF; padding:4px 12px; border-radius:14px; border:2px solid #81C784; font-size:16px; font-weight:900; color:#2E7D32;">
              Skor: <span id="pvp-p1-score">${pvpState.p1Score}</span>
            </div>
          </div>

          <div id="pvp-p1-question" style="background:#FFF; border-radius:16px; padding:8px 12px; font-size:16px; font-weight:800; color:#1B5E20; text-align:center; border:2px solid #A5D6A7; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
            ${qItem.q}
          </div>

          <div id="pvp-p1-grid" class="pvp-ans-grid">
            ${opts.map(function(opt, idx) {
              return `
                <button id="pvp-p1-btn-${idx}" class="squish-btn pvp-ans-btn" onclick="handlePvpAnswer(1, ${idx}, this)">
                  ${opt}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
    speakPvpQuestion();
    return;
  }

  // ==========================================
  // 3. LAYOUT LAPTOP: BERDAMPINGAN + KEYBOARD
  // ==========================================
  if (pvpState.deviceMode === 'laptop') {
    var p1Badges = ['1 / A', '2 / S', '3 / D', '4 / F'];
    var p2Badges = ['7 / J', '8 / K', '9 / L', '0 / ;'];

    container.innerHTML = `
      <div style="flex:1; display:flex; flex-direction:column; height:100%; width:100%; background:#1A237E; padding:10px 14px; gap:8px;">
        <!-- Top Bar for Laptop -->
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.1); border-radius:16px; padding:6px 14px;">
          <div style="display:flex; align-items:center; gap:10px;">
            <button class="squish-btn" style="background:#FF5252; color:#FFF; font-size:12px; font-weight:800; padding:6px 12px; border-radius:12px; border:none;" onclick="exitPvpDuelToMap()">
              ⬅️ Keluar
            </button>
            <span style="color:#FFF; font-weight:900; font-size:14px;">⚔️ DUEL LAPTOP • RONDE ${pvpState.round} / ${pvpState.totalRounds}</span>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="color:#FFE082; font-size:12px; font-weight:800;">⌨️ Tombol Fisik Aktif!</span>
            <button class="squish-btn" style="background:#37474F; color:#FFF; font-size:11px; font-weight:800; padding:5px 10px; border-radius:12px; border:none;" onclick="cyclePvpDeviceMode()">
              ${modeLabel} ▾
            </button>
            <button class="squish-btn" style="background:#FFD54F; color:#3E2723; font-size:11px; font-weight:800; padding:5px 10px; border-radius:12px; border:none;" onclick="speakPvpQuestion()">
              🔊 Soal
            </button>
          </div>
        </div>

        <!-- Question Shared Bar -->
        <div style="background:#FFF; border-radius:16px; padding:10px; font-size:18px; font-weight:900; color:#1A237E; text-align:center; box-shadow:0 3px 8px rgba(0,0,0,0.2);">
          ${qItem.q}
        </div>

        <!-- Side-by-Side Arena (Left: Pandi, Right: Miko) -->
        <div style="display:flex; gap:14px; flex:1; min-height:0;">
          <!-- Left Player: Pandi -->
          <div style="flex:1; background:linear-gradient(180deg, #E8F5E9, #C8E6C9); border-radius:20px; padding:12px; display:flex; flex-direction:column; gap:8px; border:3px solid #4CAF50; box-shadow:0 4px 12px rgba(0,0,0,0.15);">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div style="display:flex; align-items:center; gap:6px;">
                <span style="font-size:26px;">🐼</span>
                <div>
                  <div style="font-size:14px; font-weight:900; color:#1B5E20;">Tim Pandi (Kiri)</div>
                  <div id="pvp-p1-status" style="font-size:11px; font-weight:700; color:#388E3C;">Tekan tombol 1,2,3,4 atau A,S,D,F</div>
                </div>
              </div>
              <div style="background:#FFF; padding:4px 12px; border-radius:12px; border:2px solid #81C784; font-size:15px; font-weight:900; color:#2E7D32;">
                Skor: <span id="pvp-p1-score">${pvpState.p1Score}</span>
              </div>
            </div>

            <div class="pvp-ans-grid" style="grid-template-columns:repeat(2, 1fr); gap:8px; flex:1;">
              ${opts.map(function(opt, idx) {
                return `
                  <button id="pvp-p1-btn-${idx}" class="squish-btn pvp-ans-btn" style="position:relative; padding-top:14px;" onclick="handlePvpAnswer(1, ${idx}, this)">
                    <span style="position:absolute; top:3px; left:6px; font-size:10px; font-weight:900; background:#C8E6C9; color:#1B5E20; padding:1px 6px; border-radius:8px;">
                      ⌨️ [${p1Badges[idx]}]
                    </span>
                    ${opt}
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Right Player: Miko -->
          <div style="flex:1; background:linear-gradient(180deg, #FFF3E0, #FFE0B2); border-radius:20px; padding:12px; display:flex; flex-direction:column; gap:8px; border:3px solid #FF9800; box-shadow:0 4px 12px rgba(0,0,0,0.15);">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div style="display:flex; align-items:center; gap:6px;">
                <span style="font-size:26px;">🐱</span>
                <div>
                  <div style="font-size:14px; font-weight:900; color:#E65100;">Tim Miko (Kanan)</div>
                  <div id="pvp-p2-status" style="font-size:11px; font-weight:700; color:#F57C00;">Tekan tombol 7,8,9,0 atau J,K,L,;</div>
                </div>
              </div>
              <div style="background:#FFF; padding:4px 12px; border-radius:12px; border:2px solid #FFB74D; font-size:15px; font-weight:900; color:#E65100;">
                Skor: <span id="pvp-p2-score">${pvpState.p2Score}</span>
              </div>
            </div>

            <div class="pvp-ans-grid" style="grid-template-columns:repeat(2, 1fr); gap:8px; flex:1;">
              ${opts.map(function(opt, idx) {
                return `
                  <button id="pvp-p2-btn-${idx}" class="squish-btn pvp-ans-btn" style="position:relative; padding-top:14px;" onclick="handlePvpAnswer(2, ${idx}, this)">
                    <span style="position:absolute; top:3px; left:6px; font-size:10px; font-weight:900; background:#FFE0B2; color:#E65100; padding:1px 6px; border-radius:8px;">
                      ⌨️ [${p2Badges[idx]}]
                    </span>
                    ${opt}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
    speakPvpQuestion();
    return;
  }
}

function handlePvpAnswer(playerNum, optIdx, btnEl) {
  if (!pvpState.active || pvpState.roundLocked) return;
  if (pvpState.deviceMode === 'phone' && playerNum !== pvpState.phoneTurn) return;
  if (playerNum === 1 && pvpState.p1Cooldown) return;
  if (playerNum === 2 && pvpState.p2Cooldown) return;

  var q = pvpState.currentQuestion;
  if (!q) return;

  var chosen = q.shuffledOpts[optIdx];
  var isCorrect = (chosen === q.ans);

  var statusEl = document.getElementById(pvpState.deviceMode === 'phone' ? 'pvp-phone-status' : ('pvp-p' + playerNum + '-status'));
  var oppNum = (playerNum === 1 ? 2 : 1);
  var oppStatusEl = document.getElementById('pvp-p' + oppNum + '-status');

  if (isCorrect) {
    pvpState.roundLocked = true;
    if (typeof playToneChime === 'function') playToneChime();
    if (btnEl) btnEl.classList.add('opt-correct');

    if (playerNum === 1) {
      pvpState.p1Score++;
    } else {
      pvpState.p2Score++;
    }

    if (statusEl) statusEl.textContent = "🎉 HEBAT! +1 Poin!";
    if (oppStatusEl) oppStatusEl.textContent = "👏 Bagus! Siap ronde berikutnya!";

    var teamLabel = (playerNum === 1 ? "Tim Pandi Hijau" : "Tim Miko Oranye");
    if (typeof speakNatural === 'function') {
      speakNatural(teamLabel + " benar dan cepat sekali!");
    }

    setTimeout(function() {
      if (pvpState.deviceMode === 'phone') {
        pvpState.round++;
        if (pvpState.round > pvpState.totalRounds) {
          if (pvpState.phoneTurn === 1) {
            pvpState.phoneTurn = 2;
            pvpState.round = 1;
            showPvpHandoverScreen();
          } else {
            finishPvpDuel();
          }
        } else {
          renderPvpRound();
        }
      } else {
        pvpState.round++;
        if (pvpState.round > pvpState.totalRounds) {
          finishPvpDuel();
        } else {
          renderPvpRound();
        }
      }
    }, 1500);
  } else {
    // Gentle feedback
    if (typeof playToneBoing === 'function') playToneBoing();
    if (btnEl) btnEl.classList.add('opt-wrong');

    if (playerNum === 1) {
      pvpState.p1Cooldown = true;
    } else {
      pvpState.p2Cooldown = true;
    }
    if (statusEl) statusEl.textContent = "⏳ Ups, tunggu sebentar ya!";

    setTimeout(function() {
      if (btnEl) btnEl.classList.remove('opt-wrong');
      if (playerNum === 1) pvpState.p1Cooldown = false;
      else pvpState.p2Cooldown = false;
      if (!pvpState.roundLocked && statusEl) {
        statusEl.textContent = "Ayo coba lagi!";
      }
    }, 1000);
  }
}

function showPvpHandoverScreen() {
  pvpState.roundLocked = true;
  if (typeof playToneFanfare === 'function') playToneFanfare();
  if (typeof triggerConfetti === 'function') triggerConfetti();
  var container = document.getElementById('pvp-duel-stage-container');
  if (!container) return;

  container.innerHTML = `
    <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:20px; text-align:center; background:linear-gradient(180deg, #E8F5E9, #FFF3E0);">
      <div style="font-size:60px; animation:bounce 1.5s infinite;">📲 🤝</div>
      <h2 style="font-size:24px; color:#2E7D32; margin:10px 0 4px; font-weight:900;">HEBAT SEKALI TIM PANDI!</h2>
      <div style="background:#FFF; padding:8px 18px; border-radius:20px; border:2px solid #81C784; font-size:18px; font-weight:900; color:#1B5E20; margin-bottom:16px;">
        Skor Tim Pandi: ${pvpState.p1Score} ⭐
      </div>
      <div style="background:#FFE082; padding:14px 20px; border-radius:18px; border:2.5px solid #FFA000; font-size:16px; font-weight:900; color:#E65100; max-width:320px; line-height:1.4; margin-bottom:20px;">
        📲 <b>OPER HP KE TEMANMU!</b><br>
        Sekarang giliran <b>🐱 Tim Miko (Pemain 2)</b>!
      </div>
      <button class="squish-btn btn-primary btn-pill" style="padding:14px 28px; font-size:18px; background:linear-gradient(180deg, #FF9800, #F57C00); border-color:#E65100;" onclick="startPvpP2Turn()">
        Mulai Giliran Tim Miko 🚀
      </button>
    </div>
  `;

  if (typeof speakNatural === 'function') {
    speakNatural("Hebat sekali Tim Pandi! Sekarang oper HP ke temanmu untuk giliran Tim Miko!");
  }
}

function startPvpP2Turn() {
  pvpState.roundLocked = false;
  if (typeof playTonePop === 'function') playTonePop();
  renderPvpRound();
}

function finishPvpDuel() {
  pvpState.active = false;
  pvpState.roundLocked = true;
  window.removeEventListener('keydown', handlePvpKeydown);
  if (typeof playToneFanfare === 'function') playToneFanfare();
  if (typeof triggerConfetti === 'function') triggerConfetti();
  if (typeof addGameStars === 'function') addGameStars(3);

  var titleText = "🏆 DUEL SERU SELESAI!";
  var speechText = "";
  if (pvpState.p1Score > pvpState.p2Score) {
    titleText = "🏆 TIM PANDI 🐼 MENANG!";
    speechText = "Horeee! Tim Pandi unggul! Kedua pemain hebat sekali dapat tiga bintang!";
  } else if (pvpState.p2Score > pvpState.p1Score) {
    titleText = "🏆 TIM MIKO 🐱 MENANG!";
    speechText = "Horeee! Tim Miko unggul! Kedua pemain hebat sekali dapat tiga bintang!";
  } else {
    titleText = "🤝 SERI! DUA-DUANYA JUARA!";
    speechText = "Wah hebat! Tim Pandi dan Tim Miko seri! Kalian sama-sama cerdas!";
  }

  if (typeof speakNatural === 'function') speakNatural(speechText);

  var modal = document.getElementById('modal-vs-finish');
  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add('modal-active');
    var titleEl = document.getElementById('vs-finish-title');
    if (titleEl) titleEl.textContent = titleText;
    var subEl = document.getElementById('vs-finish-sub');
    if (subEl) subEl.textContent = "🐼 Tim Pandi (" + pvpState.p1Score + ") vs 🐱 Tim Miko (" + pvpState.p2Score + ") • +3 Bintang Bersama ⭐";
  }
}
