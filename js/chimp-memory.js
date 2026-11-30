// =========================================================
// JS/CHIMP-MEMORY.JS - KOTAK INGATAN AJAIB (SEQUENCE MEMORY)
// Visual Working Memory & Number/Letter Sequence for Preschoolers
// Follows game-anak skill: No punishing game-over, gentle retries
// =========================================================

var sequenceMemoryState = {
  mode: 'number', // 'number' (1, 2, 3...) or 'letter' ('A', 'B', 'C'...)
  level: 1,       // Levels 1 to 6
  maxLevel: 6,
  gridDimension: 3, // 3x3 for levels 1-3, 4x4 for levels 4-6
  items: [],      // Array of { id, val, slotIdx, isRevealed, isMatched }
  expectedIdx: 0,
  isMemorizing: false,
  timerId: null,
  starsWon: 0,
  peekTimeout: null
};

// Notes scale for musical feedback when tapping correct sequence (C4 to C5)
var SEQ_NOTES = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];

function playSequenceChime(stepIdx) {
  try {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._audioCtxSeq) window._audioCtxSeq = new AudioCtx();
    var ctx = window._audioCtxSeq;
    if (ctx.state === 'suspended') ctx.resume();

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var freq = SEQ_NOTES[stepIdx % SEQ_NOTES.length] || 440;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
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
    setMascotSpeech("Selamat datang di Kotak Ingatan Ajaib! Hafalkan letak angka lalu buka secara berurutan! 🔢✨");
  }
  if (typeof speakNatural === 'function') {
    speakNatural("Selamat datang di Kotak Ingatan Ajaib! Hafalkan posisi angka lalu sentuh berurutan!");
  }
  initSequenceLevel(1);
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
// Level Generator & Board Initialization
// ---------------------------------------------------------
function initSequenceLevel(levelNum) {
  clearTimeout(sequenceMemoryState.timerId);
  clearTimeout(sequenceMemoryState.peekTimeout);

  sequenceMemoryState.level = Math.max(1, Math.min(sequenceMemoryState.maxLevel, levelNum || 1));
  sequenceMemoryState.expectedIdx = 0;
  sequenceMemoryState.isMemorizing = true;

  // Level progression:
  // Level 1: 3 items (3x3 grid)
  // Level 2: 4 items (3x3 grid)
  // Level 3: 5 items (3x3 grid)
  // Level 4: 6 items (4x4 grid)
  // Level 5: 7 items (4x4 grid)
  // Level 6: 8 items (4x4 grid)
  var count = sequenceMemoryState.level + 2;
  sequenceMemoryState.gridDimension = (count >= 6) ? 4 : 3;

  var totalSlots = sequenceMemoryState.gridDimension * sequenceMemoryState.gridDimension;
  var slotIndices = [];
  for (var s = 0; s < totalSlots; s++) slotIndices.push(s);

  // Shuffle slot indices to place items randomly
  slotIndices = (typeof shuffleArray === 'function') ? shuffleArray(slotIndices) : slotIndices.sort(function() { return 0.5 - Math.random(); });
  var chosenSlots = slotIndices.slice(0, count);

  var numbers = ['1', '2', '3', '4', '5', '6', '7', '8'];
  var letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  var values = (sequenceMemoryState.mode === 'number') ? numbers : letters;

  sequenceMemoryState.items = [];
  for (var i = 0; i < count; i++) {
    sequenceMemoryState.items.push({
      id: i,
      val: values[i],
      order: i,
      slotIdx: chosenSlots[i],
      isRevealed: true,
      isMatched: false
    });
  }

  renderSequenceUI();
  startMemorizeTimer(3.5);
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

  if (statusEl) {
    statusEl.innerHTML = `🧠 <b>Ingat letak ${sequenceMemoryState.mode === 'number' ? 'angka' : 'huruf'}-nya ya!</b> (Buka dalam 3 detik)`;
  }

  sequenceMemoryState.timerId = setTimeout(function() {
    coverSequenceItems();
  }, durationSec * 1000);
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
    statusEl.innerHTML = `👉 <b>Ayo sentuh dari ${sequenceMemoryState.mode === 'number' ? 'angka' : 'huruf'}: <span style="color:#E65100; font-size:18px;">${nextTarget.val}</span></b>!`;
  }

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
    statusEl.innerHTML = `👀 <b>Mengintip sebentar... Ingat lagi ya!</b>`;
  }
  if (typeof playToneWhistle === 'function') playToneWhistle();

  sequenceMemoryState.peekTimeout = setTimeout(function() {
    sequenceMemoryState.items.forEach(function(item) {
      if (!item.isMatched) item.isRevealed = false;
    });
    var nextTarget = sequenceMemoryState.items[sequenceMemoryState.expectedIdx];
    if (statusEl && nextTarget) {
      statusEl.innerHTML = `👉 <b>Lanjutkan sentuh: <span style="color:#E65100; font-size:18px;">${nextTarget.val}</span></b>!`;
    }
    renderSequenceGrid();
  }, 2200);
}

function toggleSequenceMode() {
  sequenceMemoryState.mode = (sequenceMemoryState.mode === 'number') ? 'letter' : 'number';
  if (typeof playTonePop === 'function') playTonePop();
  initSequenceLevel(sequenceMemoryState.level);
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

    // Check if whole level cleared
    if (sequenceMemoryState.expectedIdx >= sequenceMemoryState.items.length) {
      levelClearedSequence();
    } else {
      var nextTarget = sequenceMemoryState.items[sequenceMemoryState.expectedIdx];
      var statusEl = document.getElementById('seq-status-text');
      if (statusEl && nextTarget) {
        statusEl.innerHTML = `👏 <b>Bagus! Sekarang cari: <span style="color:#2E7D32; font-size:18px;">${nextTarget.val}</span></b>!`;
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
      statusEl.innerHTML = `💡 <b>Oops, hampir benar! Yuk kita intip lagi sebentar!</b>`;
    }

    // Reset progress in this round and reveal all for 2.2s so child learns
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
      }, 2200);
    }, 600);
  }
}

function levelClearedSequence() {
  if (typeof playToneFanfare === 'function') playToneFanfare();
  if (typeof triggerConfetti === 'function') triggerConfetti();
  if (typeof addGameStars === 'function') addGameStars(2);

  sequenceMemoryState.starsWon += 2;

  var statusEl = document.getElementById('seq-status-text');
  if (statusEl) {
    statusEl.innerHTML = `🎉 <b>LUAR BIASA! Level ${sequenceMemoryState.level} Selesai! +2 ⭐</b>`;
  }

  var msg = (sequenceMemoryState.level === sequenceMemoryState.maxLevel)
    ? "Horeee! Semua level ingatan ajaib berhasil kamu selesaikan! Kamu jenius!"
    : "Hebat sekali! Ingatanmu tajam dan hebat! Naik ke level berikutnya!";

  if (typeof speakNatural === 'function') speakNatural(msg);

  setTimeout(function() {
    if (sequenceMemoryState.level < sequenceMemoryState.maxLevel) {
      initSequenceLevel(sequenceMemoryState.level + 1);
    } else {
      showSequenceVictoryModal();
    }
  }, 2000);
}

function showSequenceVictoryModal() {
  var container = document.getElementById('seq-stage-container');
  if (!container) return;

  container.innerHTML = `
    <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:20px; background:linear-gradient(180deg, #FFF9C4, #FFF3E0); border-radius:24px;">
      <div style="font-size:64px; animation:bounce 1.5s infinite;">🏆 🧠 ⭐</div>
      <h2 style="font-size:24px; color:#E65100; margin:10px 0 4px; font-weight:900;">JUARA INGATAN AJAIB!</h2>
      <p style="font-size:15px; color:#4E342E; font-weight:800; max-width:320px; line-height:1.4;">
        Kamu berhasil menuntaskan semua urutan angka & huruf dengan sangat hebat!
      </p>
      <div style="display:flex; gap:10px; margin-top:16px;">
        <button class="squish-btn btn-primary btn-pill" style="padding:12px 24px; font-size:16px; background:linear-gradient(180deg, #4CAF50, #2E7D32);" onclick="initSequenceLevel(1)">
          Main Lagi Dari Awal 🔄
        </button>
        <button class="squish-btn btn-pill" style="padding:12px 20px; font-size:16px; background:#E1F5FE; color:#0288D1; font-weight:800;" onclick="exitSequenceMemoryToMap()">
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

  container.innerHTML = `
    <div style="flex:1; display:flex; flex-direction:column; gap:10px; max-width:480px; margin:0 auto; width:100%;">
      <!-- Control & Mode Bar -->
      <div style="display:flex; justify-content:space-between; align-items:center; background:#FFF; padding:8px 14px; border-radius:18px; border:2px solid #FFE082; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
        <div style="display:flex; align-items:center; gap:8px;">
          <button class="squish-btn" style="background:#FFF3E0; color:#E65100; border:2px solid #FFB74D; border-radius:14px; padding:6px 12px; font-size:13px; font-weight:900;" onclick="toggleSequenceMode()">
            ${sequenceMemoryState.mode === 'number' ? '🔢 Mode Angka' : '🔤 Mode Huruf'} ▾
          </button>
          <span style="font-size:14px; font-weight:900; color:#2E7D32;">Level ${sequenceMemoryState.level} / ${sequenceMemoryState.maxLevel}</span>
        </div>
        <div style="display:flex; gap:6px;">
          <button class="squish-btn" style="background:#E8F5E9; color:#2E7D32; border:2px solid #81C784; border-radius:14px; padding:6px 12px; font-size:13px; font-weight:900;" onclick="peekSequenceAgain()" title="Intip Ulang">
            👀 Intip
          </button>
          <button class="squish-btn" style="background:#FFF8E1; color:#F57C00; border:2px solid #FFD54F; border-radius:14px; padding:6px 10px; font-size:13px; font-weight:900;" onclick="initSequenceLevel(sequenceMemoryState.level)" title="Ulang Level Ini">
            🔄
          </button>
        </div>
      </div>

      <!-- Memory Progress Indicator -->
      <div style="height:10px; background:#E0E0E0; border-radius:10px; overflow:hidden; position:relative;">
        <div id="seq-progress-bar" style="height:100%; width:100%; background:linear-gradient(90deg, #4CAF50, #8BC34A); border-radius:10px;"></div>
      </div>

      <!-- Status Speech Banner -->
      <div id="seq-status-text" style="background:#FFF; border-radius:16px; padding:10px 14px; text-align:center; font-size:15px; color:#2E3A23; border:2px solid #C8E6C9; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        🧠 <b>Ingat posisi ${sequenceMemoryState.mode === 'number' ? 'angkanya' : 'hurufnya'} ya!</b>
      </div>

      <!-- Grid Container -->
      <div id="seq-grid-box" style="flex:1; display:flex; align-items:center; justify-content:center; padding:6px 0;">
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

  var html = `
    <div style="display:grid; grid-template-columns:repeat(${dim}, 1fr); gap:10px; width:100%; max-width:${dim === 3 ? '340px' : '380px'}; aspect-ratio:1/1;">
  `;

  for (var s = 0; s < totalSlots; s++) {
    var it = itemsBySlot[s];
    if (it) {
      var isRevealed = it.isRevealed;
      var isMatched = it.isMatched;

      var bg = isMatched ? '#C8E6C9' : (isRevealed ? '#FFF' : '#FFE082');
      var border = isMatched ? '3px solid #4CAF50' : (isRevealed ? '3px solid #81C784' : '3px solid #FFB300');
      var color = isMatched ? '#1B5E20' : (isRevealed ? '#2E7D32' : '#E65100');
      var content = isRevealed ? it.val : '⭐';
      var extraClass = isMatched ? 'seq-tile-matched' : '';

      html += `
        <div id="seq-tile-${s}" class="squish-btn seq-grid-tile ${extraClass}" 
             style="background:${bg}; border:${border}; color:${color};" 
             onclick="handleSequenceTileClick(${s})">
          <span style="font-size:${dim === 3 ? '32px' : '26px'}; font-weight:900;">${content}</span>
          ${isMatched ? '<span style="position:absolute; bottom:2px; right:6px; font-size:14px;">✓</span>' : ''}
        </div>
      `;
    } else {
      // Empty grid cell (background backdrop)
      html += `
        <div class="seq-grid-empty" style="background:rgba(255,255,255,0.35); border:2px dashed rgba(0,0,0,0.08); border-radius:18px;"></div>
      `;
    }
  }

  html += `</div>`;
  gridBox.innerHTML = html;
}
