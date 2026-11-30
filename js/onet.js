// =========================================================
// JS/ONET.JS - CETTA ONET (SAMBUNG KARTU KEMBAR)
// Classical Onet / Tile Connect with <= 2 Turns for Preschoolers
// Follows game-anak skill: No time stress, hints, auto-shuffle
// =========================================================

var ONET_THEMES = {
  animals: {
    name: 'Sahabat Satwa',
    icon: '🦁',
    items: [
      { id: 'lion', emoji: '🦁', name: 'Singa' },
      { id: 'panda', emoji: '🐼', name: 'Panda' },
      { id: 'rabbit', emoji: '🐰', name: 'Kelinci' },
      { id: 'cat', emoji: '🐱', name: 'Kucing' },
      { id: 'dog', emoji: '🐶', name: 'Anjing' },
      { id: 'frog', emoji: '🐸', name: 'Katak' },
      { id: 'chick', emoji: '🐥', name: 'Ayam' },
      { id: 'monkey', emoji: '🐵', name: 'Monyet' },
      { id: 'elephant', emoji: '🐘', name: 'Gajah' },
      { id: 'bear', emoji: '🐻', name: 'Beruang' },
      { id: 'tiger', emoji: '🐯', name: 'Harimau' },
      { id: 'giraffe', emoji: '🦒', name: 'Jerapah' },
      { id: 'koala', emoji: '🐨', name: 'Koala' },
      { id: 'penguin', emoji: '🐧', name: 'Penguin' },
      { id: 'zebra', emoji: '🦓', name: 'Zebra' },
      { id: 'cow', emoji: '🐮', name: 'Sapi' },
      { id: 'horse', emoji: '🐴', name: 'Kuda' },
      { id: 'turtle', emoji: '🐢', name: 'Kura-kura' },
      { id: 'octopus', emoji: '🐙', name: 'Gurita' },
      { id: 'dolphin', emoji: '🐬', name: 'Lumba-lumba' }
    ]
  },
  fruits: {
    name: 'Buah Manis',
    icon: '🍎',
    items: [
      { id: 'apple', emoji: '🍎', name: 'Apel' },
      { id: 'strawberry', emoji: '🍓', name: 'Stroberi' },
      { id: 'banana', emoji: '🍌', name: 'Pisang' },
      { id: 'grape', emoji: '🍇', name: 'Anggur' },
      { id: 'orange', emoji: '🍊', name: 'Jeruk' },
      { id: 'watermelon', emoji: '🍉', name: 'Semangka' },
      { id: 'cherry', emoji: '🍒', name: 'Ceri' },
      { id: 'pineapple', emoji: '🍍', name: 'Nanas' },
      { id: 'pear', emoji: '🍐', name: 'Pir' },
      { id: 'mango', emoji: '🥭', name: 'Mangga' },
      { id: 'avocado', emoji: '🥑', name: 'Alpukat' },
      { id: 'melon', emoji: '🍈', name: 'Melon' },
      { id: 'peach', emoji: '🍑', name: 'Persik' },
      { id: 'lemon', emoji: '🍋', name: 'Lemon' },
      { id: 'kiwi', emoji: '🥝', name: 'Kiwi' },
      { id: 'coconut', emoji: '🥥', name: 'Kelapa' },
      { id: 'corn', emoji: '🌽', name: 'Jagung' },
      { id: 'carrot', emoji: '🥕', name: 'Wortel' },
      { id: 'tomato', emoji: '🍅', name: 'Tomat' },
      { id: 'broccoli', emoji: '🥦', name: 'Brokoli' }
    ]
  },
  vehicles: {
    name: 'Kendaraan Seru',
    icon: '🚗',
    items: [
      { id: 'car', emoji: '🚗', name: 'Mobil' },
      { id: 'plane', emoji: '✈️', name: 'Pesawat' },
      { id: 'rocket', emoji: '🚀', name: 'Roket' },
      { id: 'boat', emoji: '🚢', name: 'Kapal' },
      { id: 'train', emoji: '🚂', name: 'Kereta' },
      { id: 'bus', emoji: '🚌', name: 'Bus' },
      { id: 'copter', emoji: '🚁', name: 'Helikopter' },
      { id: 'tractor', emoji: '🚜', name: 'Traktor' },
      { id: 'fire', emoji: '🚒', name: 'Pemadam' },
      { id: 'police', emoji: '🚓', name: 'Polisi' },
      { id: 'ambulance', emoji: '🚑', name: 'Ambulans' },
      { id: 'taxi', emoji: '🚕', name: 'Taksi' },
      { id: 'bike', emoji: '🚲', name: 'Sepeda' },
      { id: 'motorcycle', emoji: '🏍️', name: 'Motor' },
      { id: 'truck', emoji: '🚚', name: 'Truk' },
      { id: 'scooter', emoji: '🛴', name: 'Skuter' },
      { id: 'balloon', emoji: '🎈', name: 'Balon Udara' },
      { id: 'submarine', emoji: '🤿', name: 'Kapal Selam' },
      { id: 'ufo', emoji: '🛸', name: 'UFO' },
      { id: 'mixer', emoji: '🚛', name: 'Truk Molen' }
    ]
  }
};

var onetState = {
  themeKey: 'animals',
  rows: 4,
  cols: 4, // 4x4 = 16 tiles (8 pairs) for preschool ease
  totalRows: 6, // padded with empty border: rows + 2
  totalCols: 6, // cols + 2
  grid: [],     // 2D array [r][c]
  selected: null, // { r, c }
  matchedPairs: 0,
  totalPairs: 8,
  isProcessing: false,
  hintPair: null
};

// ---------------------------------------------------------
// Navigation & Lifecycle
// ---------------------------------------------------------
function openOnetStudio() {
  if (typeof goToScene === 'function') {
    goToScene('onet');
  }
  if (typeof setMascotSpeech === 'function') {
    setMascotSpeech("Selamat datang di Cetta Onet! Sambungkan 2 kartu kembar yang jalurnya tidak terhalang ya! 🀄✨");
  }
  if (typeof speakNatural === 'function') {
    speakNatural("Selamat datang di Cetta Onet! Ayo cari dan sambungkan pasangan kartu yang sama!");
  }
  initOnetBoard(4, 4);
}

function exitOnetToMap() {
  if (typeof goToScene === 'function') {
    goToScene('map');
  }
  if (typeof setMascotSpeech === 'function') {
    setMascotSpeech("Kembali ke Peta Wahana! Mau main apa lagi nih? 🗺️✨");
  }
}

// ---------------------------------------------------------
// Board Initialization
// ---------------------------------------------------------
function initOnetBoard(rows, cols) {
  onetState.rows = rows || 4;
  onetState.cols = cols || 4;
  onetState.totalRows = onetState.rows + 2;
  onetState.totalCols = onetState.cols + 2;
  onetState.selected = null;
  onetState.hintPair = null;
  onetState.isProcessing = false;

  var totalTiles = onetState.rows * onetState.cols;
  onetState.totalPairs = totalTiles / 2;
  onetState.matchedPairs = 0;

  var theme = ONET_THEMES[onetState.themeKey] || ONET_THEMES.animals;
  var items = theme.items.slice();
  items = (typeof shuffleArray === 'function') ? shuffleArray(items) : items.sort(function() { return 0.5 - Math.random(); });

  // Pick required unique items (totalPairs). If pool has fewer items, cycle it safely.
  var pickedItems = [];
  for (var p = 0; p < onetState.totalPairs; p++) {
    pickedItems.push(items[p % items.length]);
  }
  var deck = [];
  pickedItems.forEach(function(item) {
    deck.push(Object.assign({}, item));
    deck.push(Object.assign({}, item));
  });

  // Shuffle deck
  deck = (typeof shuffleArray === 'function') ? shuffleArray(deck) : deck.sort(function() { return 0.5 - Math.random(); });

  // Build grid with outer padding border
  onetState.grid = [];
  for (var r = 0; r < onetState.totalRows; r++) {
    var rowArr = [];
    for (var c = 0; c < onetState.totalCols; c++) {
      if (r === 0 || r === onetState.totalRows - 1 || c === 0 || c === onetState.totalCols - 1) {
        rowArr.push(null); // Outer border is always empty!
      } else {
        var tile = deck.pop();
        rowArr.push(tile);
      }
    }
    onetState.grid.push(rowArr);
  }

  // Ensure initial board has at least 1 valid move
  ensurePlayableOnetBoard();
  renderOnetUI();
}

function ensurePlayableOnetBoard() {
  var attempts = 0;
  while (!findAnyValidPair() && attempts < 10) {
    shuffleOnetRemainingTiles(false);
    attempts++;
  }
}

function setOnetTheme(key) {
  if (ONET_THEMES[key]) {
    onetState.themeKey = key;
    if (typeof playTonePop === 'function') playTonePop();
    initOnetBoard(onetState.rows, onetState.cols);
  }
}

function setOnetBoardSize(rows, cols) {
  if (typeof playTonePop === 'function') playTonePop();
  initOnetBoard(rows, cols);
}

// ---------------------------------------------------------
// Onet Pathfinding (Max 2 Turns / At Most 3 Segments)
// ---------------------------------------------------------
function isLineClear(r1, c1, r2, c2) {
  var grid = onetState.grid;
  if (r1 === r2) {
    var minC = Math.min(c1, c2);
    var maxC = Math.max(c1, c2);
    for (var c = minC + 1; c < maxC; c++) {
      if (grid[r1][c] !== null) return false;
    }
    return true;
  }
  if (c1 === c2) {
    var minR = Math.min(r1, r2);
    var maxR = Math.max(r1, r2);
    for (var r = minR + 1; r < maxR; r++) {
      if (grid[r][c1] !== null) return false;
    }
    return true;
  }
  return false;
}

function findOnetPath(p1, p2) {
  var r1 = p1.r, c1 = p1.c;
  var r2 = p2.r, c2 = p2.c;
  if (r1 === r2 && c1 === c2) return null;

  var grid = onetState.grid;
  var totalR = onetState.totalRows;
  var totalC = onetState.totalCols;

  // 1. Direct Straight Line (0 Turns)
  if (isLineClear(r1, c1, r2, c2)) {
    return [{ r: r1, c: c1 }, { r: r2, c: c2 }];
  }

  // 2. One Turn (1 Corner / L-Shape)
  // Check Corner A: (r1, c2)
  if (grid[r1][c2] === null && isLineClear(r1, c1, r1, c2) && isLineClear(r1, c2, r2, c2)) {
    return [{ r: r1, c: c1 }, { r: r1, c: c2 }, { r: r2, c: c2 }];
  }
  // Check Corner B: (r2, c1)
  if (grid[r2][c1] === null && isLineClear(r1, c1, r2, c1) && isLineClear(r2, c1, r2, c2)) {
    return [{ r: r1, c: c1 }, { r: r2, c: c1 }, { r: r2, c: c2 }];
  }

  // 3. Two Turns (2 Corners / Z-shape or U-shape)
  // Scan columns from 0 to totalCols - 1
  for (var c = 0; c < totalC; c++) {
    if (c === c1 || c === c2) continue;
    if (grid[r1][c] === null && grid[r2][c] === null) {
      if (isLineClear(r1, c1, r1, c) && isLineClear(r1, c, r2, c) && isLineClear(r2, c, r2, c2)) {
        return [{ r: r1, c: c1 }, { r: r1, c: c }, { r: r2, c: c }, { r: r2, c: c2 }];
      }
    }
  }

  // Scan rows from 0 to totalRows - 1
  for (var r = 0; r < totalR; r++) {
    if (r === r1 || r === r2) continue;
    if (grid[r][c1] === null && grid[r][c2] === null) {
      if (isLineClear(r1, c1, r, c1) && isLineClear(r, c1, r, c2) && isLineClear(r, c2, r2, c2)) {
        return [{ r: r1, c: c1 }, { r: r, c1: c1 }, { r: r, c: c2 }, { r: r2, c: c2 }];
      }
    }
  }

  return null;
}

function findAnyValidPair() {
  var grid = onetState.grid;
  var activeTiles = [];

  for (var r = 1; r <= onetState.rows; r++) {
    for (var c = 1; c <= onetState.cols; c++) {
      if (grid[r][c] !== null) {
        activeTiles.push({ r: r, c: c, tile: grid[r][c] });
      }
    }
  }

  for (var i = 0; i < activeTiles.length; i++) {
    for (var j = i + 1; j < activeTiles.length; j++) {
      var t1 = activeTiles[i];
      var t2 = activeTiles[j];
      if (t1.tile.id === t2.tile.id) {
        var path = findOnetPath(t1, t2);
        if (path) {
          return { p1: t1, p2: t2, path: path };
        }
      }
    }
  }
  return null;
}

// ---------------------------------------------------------
// User Interaction
// ---------------------------------------------------------
function handleOnetTileClick(r, c) {
  if (onetState.isProcessing) return;

  var grid = onetState.grid;
  var currentTile = grid[r][c];
  if (!currentTile) return;

  onetState.hintPair = null;

  // First selection
  if (!onetState.selected) {
    onetState.selected = { r: r, c: c };
    if (typeof playTonePop === 'function') playTonePop();
    renderOnetGrid();
    return;
  }

  // Clicked same tile -> deselect
  if (onetState.selected.r === r && onetState.selected.c === c) {
    onetState.selected = null;
    if (typeof playTonePop === 'function') playTonePop();
    renderOnetGrid();
    return;
  }

  var sel = onetState.selected;
  var prevTile = grid[sel.r][sel.c];

  // If different pictures -> switch selection to new tile
  if (prevTile.id !== currentTile.id) {
    onetState.selected = { r: r, c: c };
    if (typeof playTonePop === 'function') playTonePop();
    renderOnetGrid();
    return;
  }

  // Same picture -> test connection!
  var path = findOnetPath(sel, { r: r, c: c });
  if (path) {
    // Valid match!
    onetState.isProcessing = true;
    if (typeof playToneChime === 'function') playToneChime();

    // Draw connection line
    drawOnetConnectionLine(path);

    // Highlight tiles
    var el1 = document.getElementById('onet-tile-' + sel.r + '-' + sel.c);
    var el2 = document.getElementById('onet-tile-' + r + '-' + c);
    if (el1) el1.classList.add('onet-tile-matched');
    if (el2) el2.classList.add('onet-tile-matched');

    setTimeout(function() {
      // Clear tiles from grid
      grid[sel.r][sel.c] = null;
      grid[r][c] = null;
      onetState.selected = null;
      onetState.matchedPairs++;
      clearOnetLine();

      var statusEl = document.getElementById('onet-status-text');
      if (statusEl) {
        statusEl.innerHTML = `🎉 <b>Cocok! ${prevTile.emoji} ${prevTile.name}!</b> (${onetState.matchedPairs} / ${onetState.totalPairs})`;
      }

      // Check win condition
      if (onetState.matchedPairs >= onetState.totalPairs) {
        finishOnetVictory();
      } else {
        // Check if playable moves still exist, otherwise auto-shuffle
        if (!findAnyValidPair()) {
          setTimeout(function() {
            shuffleOnetRemainingTiles(true);
          }, 400);
        }
        onetState.isProcessing = false;
        renderOnetGrid();
      }
    }, 380);

  } else {
    // Same picture, but path blocked
    if (typeof playToneBoing === 'function') playToneBoing();
    var elA = document.getElementById('onet-tile-' + sel.r + '-' + sel.c);
    var elB = document.getElementById('onet-tile-' + r + '-' + c);
    if (elA) elA.classList.add('onet-tile-blocked');
    if (elB) elB.classList.add('onet-tile-blocked');

    var statusEl = document.getElementById('onet-status-text');
    if (statusEl) {
      statusEl.innerHTML = `🐾 <b>Jalurnya terhalang kartu lain!</b> Cari yang jalurnya bebas ya!`;
    }

    setTimeout(function() {
      if (elA) elA.classList.remove('onet-tile-blocked');
      if (elB) elB.classList.remove('onet-tile-blocked');
    }, 700);
  }
}

function triggerOnetHint() {
  if (onetState.isProcessing) return;
  var validMove = findAnyValidPair();
  if (validMove) {
    onetState.hintPair = { p1: validMove.p1, p2: validMove.p2 };
    if (typeof playToneWhistle === 'function') playToneWhistle();

    var statusEl = document.getElementById('onet-status-text');
    if (statusEl) {
      statusEl.innerHTML = `💡 <b>Petunjuk: Coba perhatikan kartu yang berkedip emas!</b>`;
    }
    renderOnetGrid();
  } else {
    shuffleOnetRemainingTiles(true);
  }
}

function shuffleOnetRemainingTiles(isNotice) {
  var grid = onetState.grid;
  var remainingTiles = [];
  var occupiedCoords = [];

  for (var r = 1; r <= onetState.rows; r++) {
    for (var c = 1; c <= onetState.cols; c++) {
      if (grid[r][c] !== null) {
        remainingTiles.push(grid[r][c]);
        occupiedCoords.push({ r: r, c: c });
      }
    }
  }

  if (remainingTiles.length <= 1) return;

  var attempts = 0;
  var found = false;
  while (!found && attempts < 20) {
    remainingTiles = (typeof shuffleArray === 'function') ? shuffleArray(remainingTiles) : remainingTiles.sort(function() { return 0.5 - Math.random(); });
    for (var i = 0; i < occupiedCoords.length; i++) {
      var coord = occupiedCoords[i];
      grid[coord.r][coord.c] = remainingTiles[i];
    }
    if (findAnyValidPair()) {
      found = true;
    }
    attempts++;
  }

  onetState.selected = null;
  onetState.hintPair = null;
  if (typeof playTonePop === 'function') playTonePop();

  var statusEl = document.getElementById('onet-status-text');
  if (statusEl && isNotice) {
    statusEl.innerHTML = `🪄 <b>Bim-Salabim! Kartu dikocok ulang biar ada jalan baru!</b>`;
    if (typeof speakNatural === 'function') {
      speakNatural("Kartu dikocok ulang!");
    }
  }

  renderOnetGrid();
}

function finishOnetVictory() {
  onetState.isProcessing = false;
  if (typeof playToneFanfare === 'function') playToneFanfare();
  if (typeof triggerConfetti === 'function') triggerConfetti();
  if (typeof addGameStars === 'function') addGameStars(3);

  if (typeof speakNatural === 'function') {
    speakNatural("Horeee! Semua kartu kembar berhasil kamu sambungkan! Kamu hebat dapat tiga bintang!");
  }

  var container = document.getElementById('onet-stage-container');
  if (!container) return;

  container.innerHTML = `
    <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:20px; background:linear-gradient(180deg, #E8F5E9, #FFF8E1); border-radius:24px;">
      <div style="font-size:64px; animation:bounce 1.5s infinite;">🏆 🀄 ✨</div>
      <h2 style="font-size:24px; color:#2E7D32; margin:10px 0 4px; font-weight:900;">HEBAT! PAPAN BERSIH!</h2>
      <p style="font-size:15px; color:#1B5E20; font-weight:800; max-width:320px; line-height:1.4;">
        Semua pasangan kartu berhasil kamu sambungkan dengan pintar!
      </p>
      <div style="background:#FFF; padding:8px 18px; border-radius:20px; border:2px solid #81C784; font-size:18px; font-weight:900; color:#2E7D32; margin:12px 0 20px;">
        Hadiah: +3 Bintang Bersama ⭐⭐⭐
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
        <button class="squish-btn btn-primary btn-pill" style="padding:12px 24px; font-size:16px; background:linear-gradient(180deg, #FF9800, #F57C00); border-color:#E65100;" onclick="initOnetBoard(onetState.rows, onetState.cols)">
          Main Lagi 🔄
        </button>
        <button class="squish-btn btn-pill" style="padding:12px 20px; font-size:16px; background:#E1F5FE; color:#0288D1; font-weight:800;" onclick="exitOnetToMap()">
          Peta Wahana 🗺️
        </button>
      </div>
    </div>
  `;
}

// ---------------------------------------------------------
// SVG Connection Line Rendering
// ---------------------------------------------------------
function drawOnetConnectionLine(path) {
  var svg = document.getElementById('onet-svg-overlay');
  var gridBox = document.getElementById('onet-board-inner');
  if (!svg || !gridBox || !path || path.length < 2) return;

  var gridRect = gridBox.getBoundingClientRect();
  svg.setAttribute('viewBox', '0 0 ' + gridRect.width + ' ' + gridRect.height);

  // Cell width and height including padding
  var cellW = gridRect.width / onetState.totalCols;
  var cellH = gridRect.height / onetState.totalRows;

  var pointsStr = path.map(function(pt) {
    var x = (pt.c + 0.5) * cellW;
    var y = (pt.r + 0.5) * cellH;
    return x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');

  svg.innerHTML = `
    <polyline points="${pointsStr}" class="onet-glow-line" stroke="#FFD54F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" />
    <polyline points="${pointsStr}" stroke="#FF9800" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" />
  `;
}

function clearOnetLine() {
  var svg = document.getElementById('onet-svg-overlay');
  if (svg) svg.innerHTML = '';
}

// ---------------------------------------------------------
// UI Rendering
// ---------------------------------------------------------
function renderOnetUI() {
  var container = document.getElementById('onet-stage-container');
  if (!container) return;

  var theme = ONET_THEMES[onetState.themeKey] || ONET_THEMES.animals;

  container.innerHTML = `
    <div style="flex:1; display:flex; flex-direction:column; gap:10px; max-width:480px; margin:0 auto; width:100%;">
      <!-- Control & Theme Bar -->
      <div style="display:flex; justify-content:space-between; align-items:center; background:#FFF; padding:8px 12px; border-radius:18px; border:2px solid #FFE082; box-shadow:0 2px 6px rgba(0,0,0,0.05); flex-wrap:wrap; gap:6px;">
        <div style="display:flex; align-items:center; gap:6px;">
          <span style="font-size:20px;">${theme.icon}</span>
          <select id="onet-theme-select" style="background:#FFF8E1; border:2px solid #FFB74D; border-radius:12px; padding:4px 8px; font-size:13px; font-weight:800; color:#E65100; cursor:pointer;" onchange="setOnetTheme(this.value)">
            <option value="animals" ${onetState.themeKey === 'animals' ? 'selected' : ''}>🦁 Satwa</option>
            <option value="fruits" ${onetState.themeKey === 'fruits' ? 'selected' : ''}>🍎 Buah</option>
            <option value="vehicles" ${onetState.themeKey === 'vehicles' ? 'selected' : ''}>🚗 Kendaraan</option>
          </select>

          <!-- Board Size Selector -->
          <select id="onet-size-select" style="background:#E8F5E9; border:2px solid #81C784; border-radius:12px; padding:4px 8px; font-size:13px; font-weight:800; color:#2E7D32; cursor:pointer;" onchange="var p=this.value.split('x'); setOnetBoardSize(parseInt(p[0]), parseInt(p[1]))">
            <option value="4x4" ${onetState.rows === 4 && onetState.cols === 4 ? 'selected' : ''}>🟢 4x4 (16 Kartu)</option>
            <option value="4x6" ${onetState.rows === 4 && onetState.cols === 6 ? 'selected' : ''}>🟡 4x6 (24 Kartu)</option>
            <option value="5x6" ${onetState.rows === 5 && onetState.cols === 6 ? 'selected' : ''}>🟠 5x6 (30 Kartu)</option>
            <option value="6x6" ${onetState.rows === 6 && onetState.cols === 6 ? 'selected' : ''}>🔥 6x6 (36 Kartu!)</option>
          </select>
        </div>
        <div style="display:flex; gap:6px;">
          <button class="squish-btn" style="background:#FFF9C4; color:#E65100; border:2px solid #FBC02D; border-radius:12px; padding:6px 12px; font-size:13px; font-weight:900;" onclick="triggerOnetHint()" title="Beri Petunjuk">
            💡 Bantuan
          </button>
          <button class="squish-btn" style="background:#E1F5FE; color:#0288D1; border:2px solid #81D4FA; border-radius:12px; padding:6px 10px; font-size:13px; font-weight:900;" onclick="shuffleOnetRemainingTiles(true)" title="Kocok Ulang Kartu">
            🔀 Kocok
          </button>
        </div>
      </div>

      <!-- Status Banner -->
      <div id="onet-status-text" style="background:#FFF; border-radius:16px; padding:8px 12px; text-align:center; font-size:14px; font-weight:800; color:#2E3A23; border:2px solid #C8E6C9; box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        👆 <b>Sentuh 2 kartu kembar yang jalurnya terbuka!</b>
      </div>

      <!-- Grid Arena with SVG Overlay -->
      <div style="flex:1; display:flex; align-items:center; justify-content:center; position:relative; min-height:0;">
        <div id="onet-board-inner" style="position:relative; width:100%; max-width:380px; aspect-ratio:1/1;">
          <svg id="onet-svg-overlay" style="position:absolute; top:0; left:0; width:100%; height:100%; pointer-events:none; z-index:25;"></svg>
          <div id="onet-grid-tiles" style="width:100%; height:100%; display:grid; grid-template-rows:repeat(${onetState.totalRows}, 1fr); grid-template-columns:repeat(${onetState.totalCols}, 1fr); gap:6px;">
            <!-- Rendered by renderOnetGrid() -->
          </div>
        </div>
      </div>
    </div>
  `;

  renderOnetGrid();
}

function renderOnetGrid() {
  var tilesBox = document.getElementById('onet-grid-tiles');
  if (!tilesBox) return;

  var grid = onetState.grid;
  var sel = onetState.selected;
  var hint = onetState.hintPair;
  var html = '';

  for (var r = 0; r < onetState.totalRows; r++) {
    for (var c = 0; c < onetState.totalCols; c++) {
      var tile = grid[r][c];

      // Border cells or cleared cells
      if (tile === null) {
        html += `<div class="onet-cell-empty"></div>`;
        continue;
      }

      var isSelected = (sel && sel.r === r && sel.c === c);
      var isHinted = (hint && ((hint.p1.r === r && hint.p1.c === c) || (hint.p2.r === r && hint.p2.c === c)));

      var extraClasses = [];
      if (isSelected) extraClasses.push('onet-tile-selected');
      if (isHinted) extraClasses.push('onet-tile-hinted');

      html += `
        <div id="onet-tile-${r}-${c}" class="squish-btn onet-tile ${extraClasses.join(' ')}" onclick="handleOnetTileClick(${r}, ${c})">
          <span style="font-size:26px;">${tile.emoji}</span>
        </div>
      `;
    }
  }

  tilesBox.innerHTML = html;
}
