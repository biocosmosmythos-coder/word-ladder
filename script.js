// ---------------------------------------------------------------------------
// Word Ladder: a 6-level letter-guessing game.
//
// Level i (1-6): word length = i+2. Each level's answer literally contains
// every letter of the previous level's answer plus exactly one new letter —
// so every letter a player has ever used to spell a word stays required in
// every word that follows. Each chain below was mined from a real English
// dictionary and frequency list and verified to satisfy that rule exactly
// (see find_chains2.py / verify_chains.py in the project scratchpad).
// ---------------------------------------------------------------------------

const CHAINS = [
  ['BET', 'BELT', 'BELTS', 'SUBTLE', 'STUMBLE', 'STUMBLED'],
  ['RIG', 'GIRL', 'GRAIL', 'GARLIC', 'GLACIER', 'CLEARING'],
  ['SOD', 'PODS', 'POSED', 'POISED', 'IMPOSED', 'PROMISED'],
  ['GET', 'GATE', 'GREAT', 'GATHER', 'GATHERS', 'SHORTAGE'],
  ['ROE', 'ROPE', 'PRONE', 'PERSON', 'RESPOND', 'SPLENDOR'],
  ['SHE', 'HERS', 'HORSE', 'ASHORE', 'ROACHES', 'POACHERS'],
  ['ICE', 'MICE', 'MINCE', 'INCOME', 'DEMONIC', 'COMEDIAN'],
  ['CAP', 'CAMP', 'CRAMP', 'CRAMPS', 'CAMPERS', 'COMPARES'],
  ['PIT', 'TRIP', 'TRIPE', 'PERMIT', 'PERMITS', 'IMPOSTER'],
  ['ROT', 'SORT', 'SPORT', 'SPROUT', 'POSTURE', 'PROUDEST'],
  ['ODE', 'RODE', 'ADORE', 'ROAMED', 'COMRADE', 'COMPARED'],
  ['NAP', 'PAIN', 'PLAIN', 'ALPINE', 'SPANIEL', 'EXPLAINS'],
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const TOTAL_LEVELS = 6;
const TOTAL_HINTS = 3;

function pickChain() {
  return CHAINS[Math.floor(Math.random() * CHAINS.length)];
}

function pickDecoys(answer, count) {
  const remaining = ALPHABET.filter((l) => !answer.includes(l));
  return shuffle(remaining).slice(0, count);
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------------------
// Game state
// ---------------------------------------------------------------------------

let state = null;

function newGame() {
  const chain = pickChain();
  const levels = [];
  for (let lvl = 1; lvl <= TOTAL_LEVELS; lvl++) {
    const answer = chain[lvl - 1];
    const decoys = pickDecoys(answer, 3);
    const tiles = shuffle(
      answer.split('').map((letter) => ({ letter, decoy: false })).concat(
        decoys.map((letter) => ({ letter, decoy: true }))
      )
    ).map((t, i) => ({ ...t, id: `t${lvl}_${i}`, removed: false, placedInBox: null }));
    levels.push({ level: lvl, answer, tiles, boxes: new Array(answer.length).fill(null), lockedBoxes: new Array(answer.length).fill(false), hintsUsedInLevel: 0 });
  }
  state = {
    levels,
    currentLevel: 0,
    hintsUsed: 0,
    usedLetters: new Set(),
  };
  renderLevel();
  updateHintUI();
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

const boxesEl = document.getElementById('boxes');
const trayEl = document.getElementById('tray');
const railEl = document.getElementById('rail');
const feedbackEl = document.getElementById('feedback');
const gameStatusEl = document.getElementById('game-status');
const hintBtn = document.getElementById('hint-btn');
const hintPipsEl = document.getElementById('hint-pips');
const checkBtn = document.getElementById('check-btn');
const winScreenEl = document.getElementById('win-screen');
const gameEl = document.getElementById('game');
const legendEl = document.getElementById('legend');

function currentLevelState() {
  return state.levels[state.currentLevel];
}

function renderLevel() {
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  legendEl.classList.toggle('hidden', state.usedLetters.size === 0);
  renderRail();
  renderBoxes();
  renderTray();
  announce(`Level ${state.currentLevel + 1} of ${TOTAL_LEVELS}. Make a ${currentLevelState().answer.length}-letter word.`);
}

function announce(message) {
  gameStatusEl.textContent = '';
  window.setTimeout(() => {
    gameStatusEl.textContent = message;
  }, 0);
}

function renderRail() {
  railEl.innerHTML = '';
  for (let i = 0; i < TOTAL_LEVELS; i++) {
    const rung = document.createElement('li');
    rung.className = 'rung';
    if (i < state.currentLevel) {
      rung.classList.add('done');
      rung.setAttribute('aria-label', `Level ${i + 1}, completed`);
    } else if (i === state.currentLevel) {
      rung.classList.add('current');
      rung.setAttribute('aria-label', `Level ${i + 1}, current level`);
      rung.setAttribute('aria-current', 'step');
    } else {
      rung.setAttribute('aria-label', `Level ${i + 1}, not completed`);
    }

    const tick = document.createElement('span');
    tick.className = 'rung-tick';
    tick.textContent = i < state.currentLevel ? '✓' : String(i + 1);
    rung.appendChild(tick);

    if (i < TOTAL_LEVELS - 1) {
      const line = document.createElement('span');
      line.className = 'rung-line';
      rung.appendChild(line);
    }
    railEl.appendChild(rung);
  }
}

function renderBoxes() {
  const lvl = currentLevelState();
  boxesEl.innerHTML = '';
  lvl.boxes.forEach((tileId, idx) => {
    const box = document.createElement('button');
    box.type = 'button';
    box.className = 'box';
    box.setAttribute('aria-label', `Letter position ${idx + 1}, empty`);
    if (lvl.lockedBoxes[idx]) {
      box.classList.add('locked');
      box.disabled = true;
    }
    if (tileId) {
      const tile = lvl.tiles.find((t) => t.id === tileId);
      box.textContent = tile.letter;
      box.classList.add('filled');
      if (!lvl.lockedBoxes[idx]) {
        box.setAttribute('aria-label', `Letter position ${idx + 1}, ${tile.letter}. Remove letter`);
        box.addEventListener('click', () => returnTileFromBox(idx));
      } else {
        box.setAttribute('aria-label', `Letter position ${idx + 1}, ${tile.letter}, revealed by hint`);
      }
    } else {
      box.disabled = true;
    }
    boxesEl.appendChild(box);
  });
}

function renderTray() {
  const lvl = currentLevelState();
  trayEl.innerHTML = '';
  lvl.tiles.forEach((tile) => {
    if (tile.removed || tile.placedInBox !== null) return;
    const el = document.createElement('button');
    el.className = state.usedLetters.has(tile.letter) ? 'tile familiar' : 'tile';
    el.textContent = tile.letter;
    el.dataset.tileId = tile.id;
    const letterType = state.usedLetters.has(tile.letter) ? 'previously used letter' : 'new letter';
    el.setAttribute('aria-label', `Place ${letterType} ${tile.letter}`);
    el.addEventListener('click', () => placeTile(tile.id));
    trayEl.appendChild(el);
  });
}

function updateHintUI() {
  const remaining = TOTAL_HINTS - state.hintsUsed;
  hintBtn.disabled = remaining <= 0;
  hintPipsEl.setAttribute('aria-label', `${remaining} of ${TOTAL_HINTS} hints remaining`);
  hintPipsEl.innerHTML = '';
  for (let i = 0; i < TOTAL_HINTS; i++) {
    const pip = document.createElement('span');
    pip.className = i < remaining ? 'pip' : 'pip spent';
    hintPipsEl.appendChild(pip);
  }
}

// ---------------------------------------------------------------------------
// Interaction
// ---------------------------------------------------------------------------

function placeTile(tileId) {
  const lvl = currentLevelState();
  const emptyIdx = lvl.boxes.findIndex((b) => b === null);
  if (emptyIdx === -1) return;
  const tile = lvl.tiles.find((t) => t.id === tileId);
  tile.placedInBox = emptyIdx;
  lvl.boxes[emptyIdx] = tile.id;
  renderBoxes();
  renderTray();
  announce(`${tile.letter} placed in position ${emptyIdx + 1}.`);
  if (lvl.boxes.every((b) => b !== null)) checkAnswer();
  else trayEl.querySelector('button')?.focus();
}

function returnTileFromBox(boxIdx) {
  const lvl = currentLevelState();
  const tileId = lvl.boxes[boxIdx];
  if (!tileId) return;
  const tile = lvl.tiles.find((t) => t.id === tileId);
  tile.placedInBox = null;
  lvl.boxes[boxIdx] = null;
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  renderBoxes();
  renderTray();
  announce(`${tile.letter} removed from position ${boxIdx + 1}.`);
  trayEl.querySelector(`[data-tile-id="${tile.id}"]`)?.focus();
}

function checkAnswer() {
  const lvl = currentLevelState();
  const attempt = lvl.boxes.map((tileId) => lvl.tiles.find((t) => t.id === tileId).letter).join('');
  if (attempt === lvl.answer) {
    feedbackEl.textContent = 'Correct!';
    feedbackEl.className = 'feedback success';
    boxesEl.classList.add('success');
    setTimeout(() => {
      boxesEl.classList.remove('success');
      advanceLevel();
    }, 900);
  } else {
    feedbackEl.textContent = 'Not quite — click letters to rearrange.';
    feedbackEl.className = 'feedback error';
    boxesEl.classList.add('shake');
    setTimeout(() => boxesEl.classList.remove('shake'), 400);
  }
}

function advanceLevel() {
  const lvl = currentLevelState();
  lvl.answer.split('').forEach((ch) => state.usedLetters.add(ch));
  if (state.currentLevel + 1 >= TOTAL_LEVELS) {
    showWinScreen();
    return;
  }
  state.currentLevel++;
  renderLevel();
}

function useHint() {
  if (state.hintsUsed >= TOTAL_HINTS) return;
  state.hintsUsed++;
  const lvl = currentLevelState();
  lvl.hintsUsedInLevel++;
  const tier = lvl.hintsUsedInLevel;

  if (tier === 1) {
    const candidates = lvl.tiles.filter((t) => t.decoy && !t.removed && t.placedInBox === null);
    if (candidates.length > 0) {
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      pick.removed = true;
    }
  } else {
    const boxIdx = tier - 2; // tier 2 -> box 0, tier 3 -> box 1
    revealBox(boxIdx);
  }

  updateHintUI();
  renderBoxes();
  renderTray();
}

function revealBox(boxIdx) {
  const lvl = currentLevelState();
  const correctLetter = lvl.answer[boxIdx];

  // If something else occupies this box, return it to the tray first.
  const occupyingId = lvl.boxes[boxIdx];
  if (occupyingId) {
    const occupying = lvl.tiles.find((t) => t.id === occupyingId);
    occupying.placedInBox = null;
    lvl.boxes[boxIdx] = null;
  }

  // Each letter is unique within a level's tile set, so this is unambiguous.
  const tile = lvl.tiles.find((t) => t.letter === correctLetter);
  if (tile.placedInBox !== null && tile.placedInBox !== boxIdx) {
    lvl.boxes[tile.placedInBox] = null;
  }
  tile.placedInBox = boxIdx;
  lvl.boxes[boxIdx] = tile.id;
  lvl.lockedBoxes[boxIdx] = true;
}

function showWinScreen() {
  gameEl.classList.add('hidden');
  winScreenEl.classList.remove('hidden');
  document.getElementById('win-hints').textContent = `${TOTAL_HINTS - state.hintsUsed} of ${TOTAL_HINTS} hints left unused.`;
  document.getElementById('win-heading').focus();
}

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------

hintBtn.addEventListener('click', useHint);
checkBtn.addEventListener('click', checkAnswer);
document.getElementById('play-again-btn').addEventListener('click', () => {
  winScreenEl.classList.add('hidden');
  gameEl.classList.remove('hidden');
  newGame();
});

// Testing cheat: "h" refunds a hint so the hint tiers can be tried repeatedly
// without playing through the whole game. Not part of the real game rules.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'h' && e.key !== 'H') return;
  if (!state || state.hintsUsed <= 0) return;
  state.hintsUsed--;
  updateHintUI();
});

newGame();
