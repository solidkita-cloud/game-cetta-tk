// =========================================================
// JS/CHIMP-MEMORY.JS - KOTAK INGATAN AJAIB (SEQUENCE MEMORY)
// Visual Working Memory & Number/Letter Sequence for All Levels
// Supports 3 to 25 boxes, 1-25 numbers, full A-Z, random math order, and animal sizes!
// Follows game-anak skill: No stress, gentle retries, customizable challenge
// =========================================================

var SEQ_ANIMALS_BY_SIZE = [
  { val: '🐜 Semut', short: '🐜', name: 'Semut' },
  { val: '🐞 Kumbang', short: '🐞', name: 'Kumbang' },
  { val: '🐭 Tikus', short: '🐭', name: 'Tikus' },
  { val: '🐰 Kelinci', short: '🐰', name: 'Kelinci' },
  { val: '🐱 Kucing', short: '🐱', name: 'Kucing' },
  { val: '🐶 Anjing', short: '🐶', name: 'Anjing' },
  { val: '🐵 Monyet', short: '🐵', name: 'Monyet' },
  { val: '🐼 Panda', short: '🐼', name: 'Panda' },
  { val: '🦁 Singa', short: '🦁', name: 'Singa' },
  { val: '🐻 Beruang', short: '🐻', name: 'Beruang' },
  { val: '🐘 Gajah', short: '🐘', name: 'Gajah' },
  { val: '🐋 Paus', short: '🐋', name: 'Paus' }
];

var sequenceMemoryState = {
  mode: 'number', // 'number' (1-25), 'random_num' (acak kecil-besar), 'letter' (A-Z), 'size' (hewan)
  boxCount: 9,    // 3 to 25 boxes!
  gridDimension: 3, // 3x3, 4x4, or 5x5
  items: [],      // Array of { id, val, displayVal, slotIdx, isRevealed, isMatched }
  expectedIdx: 0,
  isMemorizing: false,
  timerId: null,
  starsWon: 0,
  peekTimeout: null
};

// Musical feedback up to 25 steps (harmonic rising frequencies)
function playSequenceChime(stepIdx) {
  try {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._audioCtxSeq) window._audioCtxSeq = new AudioCtx();
    var ctx = window._audioCtxSeq;
    if (ctx.state === 'suspended') ctx.resume();

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    // Formula: 220Hz (A3) up to ~880Hz (A5) across 25 steps
    var freq = 220 * Math.pow(2, (stepIdx % 25) / 12);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch (e) {
    if (typeof playToneChime === 'function') playToneChime();
  }
}

// ---------------------------------------------------------
// Navigation & Lifecycle
// ---------------------------------------------------------
function openSequenceMemoryStudio() {
  if (typeof goToScene === 'function') {
    goToScene('chimp-memory');
  }
  if (typeof setMascotSpeech === 'function') {
    setMascotSpeech("Selamat datang di Kotak Ingatan Ajaib! Hafalkan letak angka lalu buka berurutan! 🔢✨");
  }
  if (typeof speakNatural === 'function') {
    speakNatural("Selamat datang di Kotak Ingatan Ajaib! Hafalkan posisi kotak lalu sentuh berurutan!");
  }
  // Start with default 5 boxes for immediate fun, can be tuned up to 25!
  if (!sequenceMemoryState.boxCount || sequenceMemoryState.boxCount < 3) {
    sequenceMemoryState.boxCount = 5;
  }
  initSequenceRound();
}

function exitSequenceMemoryToMap() {
  clearTimeout(sequenceMemoryState.timerId);
  clearTimeout(sequenceMemoryState.peekTimeout);
  if (typeof goToScene === 'function') {
    goToScene('map');
  }
  if (typeof setMascotSpeech === 'function') {
    setMascotSpeech("Kembali ke Peta Wahana! Pilih petualangan lainnya ya! 🗺️✨");
  }
}

// ---------------------------------------------------------
// Difficulty & Preset Controls
// ---------------------------------------------------------
function setSequencePreset(count) {
  sequenceMemoryState.boxCount = Math.max(3, Math.min(25, count));
  if (typeof playTonePop === 'function') playTonePop();
  initSequenceRound();
}

function adjustSequenceCount(delta) {
  var newCount = sequenceMemoryState.boxCount + delta;
  if (newCount >= 3 && newCount <= 25) {
    sequenceMemoryState.boxCount = newCount;
    if (typeof playTonePop === 'function') playTonePop();
    initSequenceRound();
  }
}

function setSequenceMode(modeKey) {
  sequenceMemoryState.mode = modeKey;
  if (typeof playTonePop === 'function') playTonePop();
  initSequenceRound();
}

// ---------------------------------------------------------
// Round Initialization & Generation
// ---------------------------------------------------------
function initSequenceRound() {
  clearTimeout(sequenceMemoryState.timerId);
  clearTimeout(sequenceMemoryState.peekTimeout);

  sequenceMemoryState.expectedIdx = 0;
  sequenceMemoryState.isMemorizing = true;

  var count = sequenceMemoryState.boxCount;

  // Decide Grid Dimension based on box count:
  // <= 9 boxes -> 3x3 (9 slots)
  // 10 - 16 boxes -> 4x4 (16 slots)
  // 17 - 25 boxes -> 5x5 (25 slots)
  if (count <= 9) {
    sequenceMemoryState.gridDimension = 3;
  } else if (count <= 16) {
    sequenceMemoryState.gridDimension = 4;
  } else {
    sequenceMemoryState.gridDimension = 5;
  }

  var dim = sequenceMemoryState.gridDimension;
  var totalSlots = dim * dim;

  // Ensure count does not exceed total slots
  count = Math.min(count, totalSlots);
  sequenceMemoryState.boxCount = count;

  var slotIndices = [];
  for (var s = 0; s < totalSlots; s++) slotIndices.push(s);

  slotIndices = (typeof shuffleArray === 'function')
    ? shuffleArray(slotIndices)
    : slotIndices.sort(function() { return 0.5 - Math.random(); });
  var chosenSlots = slotIndices.slice(0, count);

  // Generate Items based on mode
  var itemsData = [];

  if (sequenceMemoryState.mode === 'number') {
    // Sequential numbers: 1, 2, 3, ... count (up to 25!)
    for (var i = 1; i <= count; i++) {
      itemsData.push({ val: String(i), displayVal: String(i) });
    }
  } else if (sequenceMemoryState.mode === 'random_num') {
    // Random sorted numbers (e.g., [4, 9, 17, 26, 42] -> sort ascending)
    var numPool = [];
    var maxRange = (count <= 10) ? 50 : 99;
    while (numPool.length < count) {
      var rand = Math.floor(Math.random() * maxRange) + 1;
      if (numPool.indexOf(rand) === -1) numPool.push(rand);
    }
    numPool.sort(function(a, b) { return a - b; });
    itemsData = numPool.map(function(n) {
      return { val: String(n), displayVal: String(n) };
    });
  } else if (sequenceMemoryState.mode === 'letter') {
    // Full alphabet A to Z (up to 25 letters!)
    var ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');
    var letterSlice = ALPHABET.slice(0, count);
    itemsData = letterSlice.map(function(ltr) {
      return { val: ltr, displayVal: ltr };
    });
  } else if (sequenceMemoryState.mode === 'size') {
    // Animal size ordering (Semut -> Paus)
    var animalSlice = SEQ_ANIMALS_BY_SIZE.slice(0, Math.min(count, SEQ_ANIMALS_BY_SIZE.length));
    itemsData = animalSlice.map(function(an) {
      return { val: an.name, displayVal: an.short };
    });
    // Adjust box count if animal mode has fewer entries
    count = itemsData.length;
    sequenceMemoryState.boxCount = count;
  }

  sequenceMemoryState.items = [];
  for (var k = 0; k < count; k++) {
    sequenceMemoryState.items.push({
      id: k,
      val: itemsData[k].val,
      displayVal: itemsData[k].displayVal,
      order: k,
      slotIdx: chosenSlots[k],
      isRevealed: true,
      isMatched: false
    });
  }

  renderSequenceUI();

  // Memorize duration scales with box count:
  // 3-5 boxes: 3.5s
  // 6-9 boxes: 4.5s
  // 10-16 boxes: 6.5s
  // 17-25 boxes: 9.0s
  var durationSec = 3.5;
  if (count >= 17) durationSec = 9.0;
  else if (count >= 10) durationSec = 6.5;
  else if (count >= 6) durationSec = 4.5;

  startMemorizeTimer(durationSec);
}

function startMemorizeTimer(durationSec) {
  var bar = document.getElementById('seq-progress-bar');
  var statusEl = document.getElementById('seq-status-text');
  if (bar) {
    bar.style.transition = 'none';
    bar.style.width = '100%';
    setTimeout(function() {
      if (bar) {
        bar.style.transition = 'width ' + durationSec + 's linear';
        bar.style.width = '0%';
      }
    }, 50);
  }

  var modeName = (sequenceMemoryState.mode === 'number') ? 'angka 1 sampai ' + sequenceMemoryState.boxCount :
                 (sequenceMemoryState.mode === 'random_num') ? 'angka terkecil ke terbesar' :
                 (sequenceMemoryState.mode === 'letter') ? 'huruf ' + sequenceMemoryState.items[0].displayVal + ' s/d ' + sequenceMemoryState.items[sequenceMemoryState.items.length-1].displayVal : 'urutan hewan';

  if (statusEl) {
    statusEl.innerHTML = `🧠 <b>Hafalkan letak ${modeName}!</b> (${durationSec} detik atau tekan tombol Siap!)`;
  }

  sequenceMemoryState.timerId = setTimeout(function() {
    coverSequenceItems();
  }, durationSec * 1000);
}

function userReadyToCover() {
  if (!sequenceMemoryState.isMemorizing) return;
  clearTimeout(sequenceMemoryState.timerId);
  coverSequenceItems();
}

function coverSequenceItems() {
  sequenceMemoryState.isMemorizing = false;
  sequenceMemoryState.items.forEach(function(item) {
    if (!item.isMatched) {
      item.isRevealed = false;
    }
  });

  var statusEl = document.getElementById('seq-status-text');
  var nextTarget = sequenceMemoryState.items[sequenceMemoryState.expectedIdx];
  if (statusEl && nextTarget) {
    statusEl.innerHTML = `👉 <b>Ayo sentuh urut! Mulai dari: <span style="color:#E65100; font-size:20px; font-weight:900;">${nextTarget.displayVal}</span></b>`;
  }

  var readyBtn = document.getElementById('seq-btn-ready');
  if (readyBtn) readyBtn.style.display = 'none';

  renderSequenceGrid();
  if (typeof playTonePop === 'function') playTonePop();
}

function peekSequenceAgain() {
  if (sequenceMemoryState.isMemorizing) return;
  clearTimeout(sequenceMemoryState.peekTimeout);

  sequenceMemoryState.items.forEach(function(item) {
    if (!item.isMatched) item.isRevealed = true;
  });
  renderSequenceGrid();

  var statusEl = document.getElementById('seq-status-text');
  if (statusEl) {
    statusEl.innerHTML = `👀 <b>Mengintip sebentar... Ingat letaknya ya!</b>`;
  }
  if (typeof playToneWhistle === 'function') playToneWhistle();

  sequenceMemoryState.peekTimeout = setTimeout(function() {
    sequenceMemoryState.items.forEach(function(item) {
      if (!item.isMatched) item.isRevealed = false;
    });
    var nextTarget = sequenceMemoryState.items[sequenceMemoryState.expectedIdx];
    if (statusEl && nextTarget) {
      statusEl.innerHTML = `👉 <b>Lanjutkan sentuh: <span style="color:#E65100; font-size:20px; font-weight:900;">${nextTarget.displayVal}</span></b>`;
    }
    renderSequenceGrid();
  }, 2500);
}

// ---------------------------------------------------------
// User Interaction
// ---------------------------------------------------------
function handleSequenceTileClick(slotIdx) {
  if (sequenceMemoryState.isMemorizing) return;

  var item = sequenceMemoryState.items.find(function(it) {
    return it.slotIdx === slotIdx;
  });
  if (!item || item.isMatched) return;

  var expected = sequenceMemoryState.items[sequenceMemoryState.expectedIdx];
  var tileEl = document.getElementById('seq-tile-' + slotIdx);

  if (item.id === expected.id) {
    // Correct selection!
    item.isMatched = true;
    item.isRevealed = true;
    playSequenceChime(sequenceMemoryState.expectedIdx);

    if (tileEl) {
      tileEl.classList.add('seq-tile-correct');
    }

    sequenceMemoryState.expectedIdx++;

    // Check if whole round cleared
    if (sequenceMemoryState.expectedIdx >= sequenceMemoryState.items.length) {
      roundClearedSequence();
    } else {
      var nextTarget = sequenceMemoryState.items[sequenceMemoryState.expectedIdx];
      var statusEl = document.getElementById('seq-status-text');
      if (statusEl && nextTarget) {
        statusEl.innerHTML = `👏 <b>Bagus! Selanjutnya cari: <span style="color:#2E7D32; font-size:20px; font-weight:900;">${nextTarget.displayVal}</span></b>`;
      }
      renderSequenceGrid();
    }
  } else {
    // Gentle mistake handling
    if (typeof playToneBoing === 'function') playToneBoing();
    if (tileEl) {
      tileEl.classList.add('seq-tile-wrong');
    }

    var statusEl = document.getElementById('seq-status-text');
    if (statusEl) {
      statusEl.innerHTML = `💡 <b>Oops, hampir benar! Yuk kita intip sebentar lagi!</b>`;
    }

    setTimeout(function() {
      if (tileEl) tileEl.classList.remove('seq-tile-wrong');
      sequenceMemoryState.expectedIdx = 0;
      sequenceMemoryState.items.forEach(function(it) {
        it.isMatched = false;
        it.isRevealed = true;
      });
      renderSequenceGrid();

      setTimeout(function() {
        coverSequenceItems();
      }, 2400);
    }, 600);
  }
}

function roundClearedSequence() {
  if (typeof playToneFanfare === 'function') playToneFanfare();
  if (typeof triggerConfetti === 'function') triggerConfetti();
  var starsGained = (sequenceMemoryState.boxCount >= 16) ? 4 : (sequenceMemoryState.boxCount >= 9 ? 3 : 2);
  if (typeof addGameStars === 'function') addGameStars(starsGained);

  sequenceMemoryState.starsWon += starsGained;

  var statusEl = document.getElementById('seq-status-text');
  if (statusEl) {
    statusEl.innerHTML = `🎉 <b>LUAR BIASA! ${sequenceMemoryState.boxCount} Kotak Selesai! +${starsGained} ⭐</b>`;
  }

  var msg = (sequenceMemoryState.boxCount >= 20)
    ? "Luar biasa sekali! Ingatanmu setara juara dunia! Sangat jenius!"
    : "Horeee! Kamu berhasil mengingat semua urutan dengan benar!";

  if (typeof speakNatural === 'function') speakNatural(msg);

  setTimeout(function() {
    showSequenceVictoryBanner(starsGained);
  }, 1600);
}

function showSequenceVictoryBanner(starsGained) {
  var gridBox = document.getElementById('seq-grid-box');
  if (!gridBox) return;

  gridBox.innerHTML = `
    <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:18px; background:linear-gradient(180deg, #FFF9C4, #FFF3E0); border-radius:24px; border:3px solid #FFE082; box-shadow:0 4px 16px rgba(0,0,0,0.1); width:100%; max-width:400px;">
      <div style="font-size:54px; animation:bounce 1.5s infinite;">🏆 🧠 ⭐</div>
      <h2 style="font-size:22px; color:#E65100; margin:8px 0 4px; font-weight:900;">INGATAN LUAR BIASA!</h2>
      <p style="font-size:14px; color:#4E342E; font-weight:800; margin:0 0 12px; line-height:1.4;">
        Berhasil menyelesaikan tantangan <b>${sequenceMemoryState.boxCount} kotak</b>!
      </p>
      <div style="background:#FFF; padding:6px 16px; border-radius:18px; border:2px solid #81C784; font-size:16px; font-weight:900; color:#2E7D32; margin-bottom:14px;">
        +${starsGained} Bintang Emas ⭐
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
        <button class="squish-btn btn-primary btn-pill" style="padding:10px 20px; font-size:15px; background:linear-gradient(180deg, #4CAF50, #2E7D32);" onclick="initSequenceRound()">
          Main Lagi 🔄
        </button>
        <button class="squish-btn btn-pill" style="padding:10px 18px; font-size:15px; background:#FF9800; color:#FFF; font-weight:800;" onclick="adjustSequenceCount(3)">
          Tantangan Lebih Banyak (+3) 🔥
        </button>
        <button class="squish-btn btn-pill" style="padding:10px 16px; font-size:14px; background:#E1F5FE; color:#0288D1; font-weight:800;" onclick="exitSequenceMemoryToMap()">
          Peta Wahana 🗺️
        </button>
      </div>
    </div>
  `;
}

// ---------------------------------------------------------
// UI Rendering
// ---------------------------------------------------------
function renderSequenceUI() {
  var container = document.getElementById('seq-stage-container');
  if (!container) return;

  var count = sequenceMemoryState.boxCount;

  container.innerHTML = `
    <div style="flex:1; display:flex; flex-direction:column; gap:8px; max-width:480px; margin:0 auto; width:100%;">
      
      <!-- Top Action Bar: Mode Selector & Box Counter -->
      <div style="display:flex; justify-content:space-between; align-items:center; background:#FFF; padding:8px 12px; border-radius:18px; border:2px solid #FFE082; box-shadow:0 2px 6px rgba(0,0,0,0.05); flex-wrap:wrap; gap:6px;">
        <!-- Mode Dropdown -->
        <select id="seq-mode-select" style="background:#FFF8E1; border:2px solid #FFB74D; border-radius:12px; padding:5px 8px; font-size:13px; font-weight:900; color:#E65100; cursor:pointer;" onchange="setSequenceMode(this.value)">
          <option value="number" ${sequenceMemoryState.mode === 'number' ? 'selected' : ''}>🔢 Angka 1 s/d ${count}</option>
          <option value="random_num" ${sequenceMemoryState.mode === 'random_num' ? 'selected' : ''}>🎲 Angka Acak (Kecil-Besar)</option>
          <option value="letter" ${sequenceMemoryState.mode === 'letter' ? 'selected' : ''}>🔤 Alfabet A s/d Z</option>
          <option value="size" ${sequenceMemoryState.mode === 'size' ? 'selected' : ''}>🐾 Hewan (Kecil-Besar)</option>
        </select>

        <!-- Stepper for Box Count (3 to 25) -->
        <div style="display:flex; align-items:center; gap:4px; background:#F1F8E9; padding:3px 8px; border-radius:14px; border:2px solid #C8E6C9;">
          <button class="squish-btn" style="width:26px; height:26px; border-radius:50%; background:#FFF; border:1.5px solid #81C784; font-size:14px; font-weight:900; color:#2E7D32; display:flex; align-items:center; justify-content:center; padding:0;" onclick="adjustSequenceCount(-1)" title="Kurangi Kotak">
            -
          </button>
          <span style="font-size:14px; font-weight:900; color:#2E7D32; min-width:60px; text-align:center;">
            <b>${count}</b> Kotak
          </span>
          <button class="squish-btn" style="width:26px; height:26px; border-radius:50%; background:#FFF; border:1.5px solid #81C784; font-size:14px; font-weight:900; color:#2E7D32; display:flex; align-items:center; justify-content:center; padding:0;" onclick="adjustSequenceCount(1)" title="Tambah Kotak">
            +
          </button>
        </div>
      </div>

      <!-- Quick Preset Buttons -->
      <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">
        <button class="squish-btn" style="background:${count === 5 ? '#FFE082' : '#FFF'}; border:2px solid ${count === 5 ? '#FFA000' : '#E0E0E0'}; border-radius:12px; padding:4px 10px; font-size:12px; font-weight:900; color:#E65100;" onclick="setSequencePreset(5)">
          🟢 5 Kotak
        </button>
        <button class="squish-btn" style="background:${count === 9 ? '#FFE082' : '#FFF'}; border:2px solid ${count === 9 ? '#FFA000' : '#E0E0E0'}; border-radius:12px; padding:4px 10px; font-size:12px; font-weight:900; color:#E65100;" onclick="setSequencePreset(9)">
          🟡 9 Kotak
        </button>
        <button class="squish-btn" style="background:${count === 16 ? '#FFE082' : '#FFF'}; border:2px solid ${count === 16 ? '#FFA000' : '#E0E0E0'}; border-radius:12px; padding:4px 10px; font-size:12px; font-weight:900; color:#E65100;" onclick="setSequencePreset(16)">
          🟠 16 Kotak
        </button>
        <button class="squish-btn" style="background:${count === 25 ? '#FFCDD2' : '#FFF'}; border:2px solid ${count === 25 ? '#E53935' : '#E0E0E0'}; border-radius:12px; padding:4px 10px; font-size:12px; font-weight:900; color:#B71C1C;" onclick="setSequencePreset(25)">
          🔥 25 Kotak!
        </button>
      </div>

      <!-- Memorize Countdown Bar -->
      <div style="height:8px; background:#E0E0E0; border-radius:10px; overflow:hidden; position:relative;">
        <div id="seq-progress-bar" style="height:100%; width:100%; background:linear-gradient(90deg, #4CAF50, #8BC34A); border-radius:10px;"></div>
      </div>

      <!-- Status Speech Banner & Ready Button -->
      <div style="display:flex; gap:8px; align-items:center;">
        <div id="seq-status-text" style="flex:1; background:#FFF; border-radius:16px; padding:8px 12px; text-align:center; font-size:14px; color:#2E3A23; border:2px solid #C8E6C9; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
          🧠 <b>Hafalkan letak kotaknya ya!</b>
        </div>
        <button id="seq-btn-ready" class="squish-btn" style="background:linear-gradient(180deg, #FF9800, #F57C00); color:#FFF; border:none; border-radius:14px; padding:8px 14px; font-size:13px; font-weight:900; white-space:nowrap; box-shadow:0 3px 6px rgba(0,0,0,0.15);" onclick="userReadyToCover()" title="Sudah hafal, langsung tutup!">
          Siap! 🚀
        </button>
        <button class="squish-btn" style="background:#E8F5E9; color:#2E7D32; border:2px solid #81C784; border-radius:14px; padding:8px 10px; font-size:13px; font-weight:900;" onclick="peekSequenceAgain()" title="Intip Ulang">
          👀 Intip
        </button>
      </div>

      <!-- Grid Container -->
      <div id="seq-grid-box" style="flex:1; display:flex; align-items:center; justify-content:center; padding:4px 0; min-height:0;">
        <!-- Populated by renderSequenceGrid() -->
      </div>
    </div>
  `;

  renderSequenceGrid();
}

function renderSequenceGrid() {
  var gridBox = document.getElementById('seq-grid-box');
  if (!gridBox) return;

  var dim = sequenceMemoryState.gridDimension;
  var totalSlots = dim * dim;
  var itemsBySlot = {};
  sequenceMemoryState.items.forEach(function(it) {
    itemsBySlot[it.slotIdx] = it;
  });

  // Calculate sizing based on dimension
  var maxBoxWidth = (dim === 3) ? '330px' : (dim === 4 ? '360px' : '390px');
  var fontSize = (dim === 3) ? '32px' : (dim === 4 ? '23px' : '17px');
  var gap = (dim === 5) ? '6px' : '8px';

  var html = `
    <div style="display:grid; grid-template-columns:repeat(${dim}, 1fr); gap:${gap}; width:100%; max-width:${maxBoxWidth}; aspect-ratio:1/1;">
  `;

  for (var s = 0; s < totalSlots; s++) {
    var it = itemsBySlot[s];
    if (it) {
      var isRevealed = it.isRevealed;
      var isMatched = it.isMatched;

      var bg = isMatched ? '#C8E6C9' : (isRevealed ? '#FFF' : '#FFE082');
      var border = isMatched ? '2.5px solid #4CAF50' : (isRevealed ? '2.5px solid #81C784' : '2.5px solid #FFB300');
      var color = isMatched ? '#1B5E20' : (isRevealed ? '#2E7D32' : '#E65100');
      var content = isRevealed ? it.displayVal : '⭐';
      var extraClass = isMatched ? 'seq-tile-matched' : '';

      html += `
        <div id="seq-tile-${s}" class="squish-btn seq-grid-tile ${extraClass}" 
             style="background:${bg}; border:${border}; color:${color}; font-size:${fontSize}; font-weight:900;" 
             onclick="handleSequenceTileClick(${s})">
          <span>${content}</span>
          ${isMatched ? '<span style="position:absolute; bottom:1px; right:4px; font-size:11px; font-weight:900; color:#1B5E20;">✓</span>' : ''}
        </div>
      `;
    } else {
      html += `
        <div class="seq-grid-empty" style="background:rgba(255,255,255,0.35); border:1.5px dashed rgba(0,0,0,0.08); border-radius:16px;"></div>
      `;
    }
  }

  html += `</div>`;
  gridBox.innerHTML = html;
}
