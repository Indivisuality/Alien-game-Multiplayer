
// STEP 1: FIREBASE
// =====================================================
const firebaseConfig = {
    apiKey: "AIzaSyA_cMuYbAEZZBbp9OXvtHqAm1gTzI0tM9M",
    authDomain: "game-11ad6.firebaseapp.com",
    databaseURL: "https://game-11ad6-default-rtdb.firebaseio.com",
    projectId: "game-11ad6",
    storageBucket: "game-11ad6.firebasestorage.app",
    messagingSenderId: "43976728852",
    appId: "1:43976728852:web:7ad50a0c53e48377c56201"
};
firebase.initializeApp(firebaseConfig);
const db      = firebase.database();
const gameRef = db.ref('game6'); // new room — avoids stale data

// =====================================================
// STEP 2: SETTINGS
// =====================================================
const CANVAS_W     = 800;
const CANVAS_H     = 400;
const PLAYER_W     = 20;
const PLAYER_H     = 30;
const MOVE_SPEED   = 5;      // pixels per frame — FAST local movement
const BULLET_SPEED = 14;     // pixels per tick
const SHOOT_DELAY  = 400;    // ms between shots
const HIT_DAMAGE   = 10;     // 10 hits to kill
const HIT_SCORE    = 10;     // points per hit
const RESPAWN_MS   = 2000;   // ms before respawn
const SYNC_MS      = 50;     // how often to sync position to Firebase

// =====================================================
// STEP 3: VARIABLES
// =====================================================
let mySide    = null;
let myName    = '';
let amIHost   = false;
let hostTimer = null;
let syncTimer = null;
let myId      = 'p_' + Math.floor(Math.random() * 999999);
let hasJoined = false;

// Keys held down right now
let keys = { up: false, down: false, shoot: false };
let lastShootTime = 0;

// LOCAL player positions (updated every frame — no lag!)
// These are the truth for MY player; opponent comes from Firebase
let localY = { left: 0.5, right: 0.5 };

// Full game state synced from Firebase
let gameState = {
  players: {
    left:  { y: 0.5, health: 100, score: 0, name: 'P1', respawnAt: 0 },
    right: { y: 0.5, health: 100, score: 0, name: 'P2', respawnAt: 0 }
  },
  bullets:  [],
  started:  false
};

// UI elements
let nameInput, playBtn, waitLabel, overlayDiv, restartBtn;

// =====================================================
// STEP 4: SETUP
// =====================================================
function setup() {
  let cnv = createCanvas(CANVAS_W, CANVAS_H);
  cnv.elt.style.display = 'block';
  cnv.elt.style.margin  = '0 auto';

  // Wrap canvas so overlay can float on top
  let wrapper  = document.createElement('div');
  wrapper.style.cssText = 'position:relative;width:' + CANVAS_W + 'px;margin:0 auto;';
  let canvasEl = cnv.elt;
  canvasEl.parentNode.insertBefore(wrapper, canvasEl);
  wrapper.appendChild(canvasEl);

  // --- JOIN OVERLAY ---
  overlayDiv = document.createElement('div');
  overlayDiv.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;' +
    'background:rgba(0,0,0,0.88);display:flex;justify-content:center;align-items:center;z-index:10;';
  wrapper.appendChild(overlayDiv);

  let panel = document.createElement('div');
  panel.style.cssText = 'background:#1a1a1a;padding:30px;border-radius:12px;' +
    'text-align:center;color:white;font-family:Arial;min-width:280px;';
  overlayDiv.appendChild(panel);

  panel.innerHTML =
    '<p style="color:#FFD700;font-size:22px;font-weight:bold;margin:0 0 8px 0">🎮 2 Player Shooter</p>' +
    '<p style="color:#aaa;font-size:13px;margin:0 0 16px 0;line-height:1.6">' +
    'Share this page link with your friend!<br>Works from any country 🌍</p>';

  nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.placeholder = 'Your name';
  nameInput.maxLength = 12;
  nameInput.style.cssText = 'padding:10px;font-size:16px;border-radius:8px;' +
    'border:none;width:175px;box-sizing:border-box;';
  nameInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') joinGame();
  });
  panel.appendChild(nameInput);

  panel.appendChild(document.createElement('br'));
  let gap = document.createElement('div');
  gap.style.height = '10px';
  panel.appendChild(gap);

  playBtn = document.createElement('button');
  playBtn.textContent = '▶ Play';
  playBtn.style.cssText = 'padding:11px 30px;font-size:16px;background:#FFD700;' +
    'border:none;border-radius:8px;cursor:pointer;font-weight:bold;';
  playBtn.onclick = joinGame;
  panel.appendChild(playBtn);

  waitLabel = document.createElement('p');
  waitLabel.textContent = '⏳ Waiting for other player...';
  waitLabel.style.cssText = 'color:yellow;display:none;margin-top:14px;font-size:14px;';
  panel.appendChild(waitLabel);

  // --- RESTART BUTTON ---
  restartBtn = document.createElement('button');
  restartBtn.textContent = '🔄 Restart';
  restartBtn.style.cssText = 'position:absolute;top:8px;left:50%;transform:translateX(-50%);' +
    'padding:5px 16px;font-size:13px;background:#333;color:white;' +
    'border:1px solid #777;border-radius:6px;cursor:pointer;z-index:5;display:none;';
  restartBtn.onclick = restartGame;
  wrapper.appendChild(restartBtn);
}

// =====================================================
// STEP 5: DRAW — every frame
// =====================================================
function draw() {

  // === LOCAL MOVEMENT (runs every frame — instant, no Firebase lag) ===
  if (mySide && gameState.started) {
    let p = gameState.players[mySide];
    if (p && p.health > 0) {
      let currentY = p.y;
      if (keys.up)   currentY = Math.max(0.05, currentY - MOVE_SPEED / CANVAS_H);
      if (keys.down) currentY = Math.min(0.95, currentY + MOVE_SPEED / CANVAS_H);
      // Update local state immediately so it renders now
      gameState.players[mySide].y = currentY;
    }
  }

  // === RENDER ===
  background(13);

  // Dashed centre line
  stroke(60);
  strokeWeight(2);
  drawingContext.setLineDash([10, 10]);
  line(CANVAS_W / 2, 0, CANVAS_W / 2, CANVAS_H);
  drawingContext.setLineDash([]);
  noStroke();

  // Players
  drawPlayer(gameState.players.left,  30,            'left');
  drawPlayer(gameState.players.right, CANVAS_W - 50, 'right');

  // Bullets
  noStroke();
  for (let b of gameState.bullets) {
    fill(b.side === 'left' ? color(0, 191, 255) : color(255, 99, 71));
    ellipse(b.x, b.y, 10, 10);
  }

  // Scores
  textStyle(BOLD);
  noStroke();
  textSize(18);
  fill(68, 136, 255);
  textAlign(LEFT, TOP);
  text('🔵 ' + gameState.players.left.name + '  ' + gameState.players.left.score + ' pts', 14, 10);
  fill(255, 68, 68);
  textAlign(RIGHT, TOP);
  text(gameState.players.right.name + '  ' + gameState.players.right.score + ' pts 🔴', CANVAS_W - 14, 10);

  // Waiting overlay
  if (!gameState.started) {
    fill(0, 0, 0, 130);
    rect(0, 0, CANVAS_W, CANVAS_H);
    fill(255, 255, 0);
    textSize(22);
    textAlign(CENTER, CENTER);
    text('⏳ Waiting for 2nd player...', CANVAS_W / 2, CANVAS_H / 2);
  }
}

// =====================================================
// STEP 6: DRAW ONE PLAYER
// =====================================================
function drawPlayer(player, px, side) {
  if (!player) return;
  const py      = player.y * CANVAS_H - PLAYER_H / 2;
  const isAlive = player.health > 0;

  noStroke();
  if (side === 'left')
    fill(isAlive ? color(51, 153, 255) : color(51, 153, 255, 40));
  else
    fill(isAlive ? color(255, 68, 68) : color(255, 68, 68, 40));
  rect(px, py, PLAYER_W, PLAYER_H, 4);

  if (isAlive) {
    fill(255);
    let ex = (side === 'left') ? px + 13 : px + 3;
    rect(ex, py + 6,  4, 4);
    rect(ex, py + 15, 4, 4);
  } else {
    textSize(15);
    textAlign(CENTER, CENTER);
    text('💀', px + PLAYER_W / 2, py + PLAYER_H / 2);
  }

  // Health bar
  fill(70);
  rect(px, py - 10, PLAYER_W, 6);
  if      (player.health > 60) fill(68, 255, 68);
  else if (player.health > 30) fill(255, 220, 0);
  else                         fill(255, 60, 60);
  rect(px, py - 10, (player.health / 100) * PLAYER_W, 6);
}

// =====================================================
// STEP 7: JOIN GAME
// =====================================================
function joinGame() {
  if (hasJoined) return;
  myName = nameInput.value.trim();
  if (!myName) { alert('Please enter your name!'); return; }

  hasJoined = true;
  playBtn.disabled = true;
  waitLabel.style.display = 'block';

  let claimingSide = null;

  gameRef.child('players').transaction(function (players) {
    if (!players) players = {};
    if (!players.left) {
      claimingSide = 'left';
      players.left = freshPlayer(myName);
    } else if (!players.right) {
      claimingSide = 'right';
      players.right = freshPlayer(myName);
    } else {
      return undefined; // full
    }
    return players;

  }, function (error, committed) {
    if (error || !committed || !claimingSide) {
      hasJoined = false;
      playBtn.disabled = false;
      waitLabel.style.display = 'none';
      alert('Game is full! Ask your friend to click Restart.');
      return;
    }

    mySide = claimingSide;

    // Clean up on disconnect
    gameRef.child('players/' + mySide).onDisconnect().remove();

    // === HOST ELECTION via Firebase ===
    // First player to write wins — avoids duplicate-tab double-host bug
    gameRef.child('hostId').transaction(function (current) {
      if (!current) {
        amIHost = true;
        return myId; // claim host
      }
      return current; // someone else is host already
    }, function(err, committed) {
      if (committed) amIHost = true;

      // Clean up host slot on disconnect
      if (amIHost) {
        gameRef.child('hostId').onDisconnect().remove();
        gameRef.child('started').onDisconnect().set(false);
      }

      // Start listening for game state changes
      listenToGame();
    });
  });
}

// =====================================================
// STEP 8: LISTEN TO FIREBASE
// =====================================================
function listenToGame() {
  gameRef.on('value', function (snap) {
    const data = snap.val();
    if (!data) return;

    // Update opponent's position from Firebase (not ours — we move ours locally)
    if (data.players) {
      let opponent = mySide === 'left' ? 'right' : 'left';
      // Always take opponent from Firebase
      if (data.players[opponent]) {
        gameState.players[opponent] = data.players[opponent];
      }
      // Take health/score for both from Firebase (authoritative)
      if (data.players.left)  {
        gameState.players.left.health    = data.players.left.health;
        gameState.players.left.score     = data.players.left.score;
        gameState.players.left.name      = data.players.left.name;
        gameState.players.left.respawnAt = data.players.left.respawnAt;
        if (mySide !== 'left') gameState.players.left.y = data.players.left.y;
      }
      if (data.players.right) {
        gameState.players.right.health    = data.players.right.health;
        gameState.players.right.score     = data.players.right.score;
        gameState.players.right.name      = data.players.right.name;
        gameState.players.right.respawnAt = data.players.right.respawnAt;
        if (mySide !== 'right') gameState.players.right.y = data.players.right.y;
      }
    }

    gameState.bullets = toArr(data.bullets);
    gameState.started = data.started || false;

    if (gameState.started) {
      overlayDiv.style.display = 'none';
      restartBtn.style.display = 'block';
      startPositionSync(); // start syncing MY position to Firebase
    }

    // Host starts game when both players joined
    if (amIHost && !gameState.started
        && data.players && data.players.left && data.players.right) {
      startGame();
    }

    // If host left, next player becomes host
    if (!data.hostId && mySide && gameState.started) {
      gameRef.child('hostId').transaction(function (h) {
        if (!h) { amIHost = true; return myId; }
        return h;
      }, function(err, committed) {
        if (committed) {
          amIHost = true;
          gameRef.child('hostId').onDisconnect().remove();
          runHostLoop(); // take over the host loop
        }
      });
    }
  });
}

function freshPlayer(name) {
  return { y: 0.5, health: 100, score: 0, name: name, respawnAt: 0, clientId: myId };
}

function toArr(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  return Object.values(val);
}

// =====================================================
// STEP 9: SYNC MY POSITION TO FIREBASE
// Runs every 50ms — keeps opponent's screen updated
// (movement itself is instant/local in draw())
// =====================================================
function startPositionSync() {
  if (syncTimer) clearInterval(syncTimer);
  syncTimer = setInterval(function () {
    if (!mySide || !gameState.started) return;
    let p = gameState.players[mySide];
    if (p) {
      gameRef.child('players/' + mySide + '/y').set(p.y);
    }
  }, SYNC_MS);
}

// =====================================================
// STEP 10: START GAME (host only)
// =====================================================
function startGame() {
  gameRef.child('started').set(true);
  gameRef.child('bullets').set({});
  runHostLoop();
}

// =====================================================
// STEP 11: RESTART (either player)
// =====================================================
function restartGame() {
  if (!mySide) return;

  if (hostTimer) clearInterval(hostTimer);

  gameRef.child('players').transaction(function (players) {
    if (!players) return players;
    ['left', 'right'].forEach(function (s) {
      if (players[s]) {
        players[s].health    = 100;
        players[s].score     = 0;
        players[s].y         = 0.5;
        players[s].respawnAt = 0;
        players[s].lastShot  = 0;
      }
    });
    return players;
  });

  gameState.players.left.y  = 0.5;
  gameState.players.right.y = 0.5;
  gameRef.child('bullets').set({});
  lastShootTime = 0;

  if (amIHost) {
    gameRef.child('started').set(true);
    runHostLoop();
  }
}

// =====================================================
// STEP 12: HOST LOOP — runs every 50ms
// Handles: shooting, bullet movement, hit detection
// Movement is NO LONGER handled here (it's local now)
// =====================================================
function runHostLoop() {
  if (hostTimer) clearInterval(hostTimer);

  hostTimer = setInterval(function () {
    gameRef.child('players').once('value', function (pSnap) {
      gameRef.child('inputs').once('value', function (iSnap) {
        let p   = pSnap.val() || {};
        let inp = iSnap.val() || {};
        let L   = p.left   || freshPlayer('P1');
        let R   = p.right  || freshPlayer('P2');
        let li  = inp.left  || {};
        let ri  = inp.right || {};
        const now = Date.now();

        // --- SHOOT (host decides bullets exist) ---
        let newBullets = [];
        if (L.health > 0 && li.shoot && now - (L.lastShot || 0) > SHOOT_DELAY) {
          newBullets.push({ x: 55, y: L.y * CANVAS_H, side: 'left' });
          L.lastShot = now;
        }
        if (R.health > 0 && ri.shoot && now - (R.lastShot || 0) > SHOOT_DELAY) {
          newBullets.push({ x: CANVAS_W - 55, y: R.y * CANVAS_H, side: 'right' });
          R.lastShot = now;
        }

        // Add new bullets to Firebase
        newBullets.forEach(function (b) { gameRef.child('bullets').push(b); });

        // Reset shoot flags
        if (li.shoot) gameRef.child('inputs/left/shoot').set(false);
        if (ri.shoot) gameRef.child('inputs/right/shoot').set(false);

        // Only update lastShot and score/health (not y — that's local)
        let updates = {};
        updates['players/left/lastShot']  = L.lastShot || 0;
        updates['players/right/lastShot'] = R.lastShot || 0;
        gameRef.update(updates);

        // Move bullets and check hits
        moveBulletsAndCheckHits(L, R, now);
      });
    });
  }, 50);
}

// =====================================================
// STEP 13: MOVE BULLETS + HIT DETECTION
// =====================================================
function moveBulletsAndCheckHits(L, R, now) {
  gameRef.child('bullets').once('value', function (bSnap) {
    let raw  = bSnap.val();
    if (!raw) return;

    let keys    = Object.keys(raw);
    let updates = {};
    let leftHealth  = L.health;
    let rightHealth = R.health;
    let leftScore   = L.score;
    let rightScore  = R.score;

    keys.forEach(function (k) {
      let b = raw[k];
      if (!b) return;

      // Move bullet
      let newX = b.x + (b.side === 'left' ? BULLET_SPEED : -BULLET_SPEED);

      // Off screen — delete
      if (newX <= 0 || newX >= CANVAS_W) {
        updates['bullets/' + k] = null;
        return;
      }

      // Check hit on RIGHT player (by left bullet)
      if (b.side === 'left' && rightHealth > 0) {
        let py = R.y * CANVAS_H - PLAYER_H / 2;
        let px = CANVAS_W - 50;
        if (newX > px && newX < px + PLAYER_W && b.y > py && b.y < py + PLAYER_H) {
          rightHealth -= HIT_DAMAGE;
          leftScore   += HIT_SCORE;
          if (rightHealth <= 0) { rightHealth = 0; R.respawnAt = now + RESPAWN_MS; }
          updates['bullets/' + k] = null;
          return;
        }
      }

      // Check hit on LEFT player (by right bullet)
      if (b.side === 'right' && leftHealth > 0) {
        let py = L.y * CANVAS_H - PLAYER_H / 2;
        let px = 30;
        if (newX > px && newX < px + PLAYER_W && b.y > py && b.y < py + PLAYER_H) {
          leftHealth  -= HIT_DAMAGE;
          rightScore  += HIT_SCORE;
          if (leftHealth <= 0) { leftHealth = 0; L.respawnAt = now + RESPAWN_MS; }
          updates['bullets/' + k] = null;
          return;
        }
      }

      // Still alive — update position
      updates['bullets/' + k + '/x'] = newX;
    });

    // Respawn
    if (leftHealth  <= 0 && now >= L.respawnAt && L.respawnAt > 0) { leftHealth  = 100; L.respawnAt = 0; }
    if (rightHealth <= 0 && now >= R.respawnAt && R.respawnAt > 0) { rightHealth = 100; R.respawnAt = 0; }

    // Write health/score/respawn back
    updates['players/left/health']    = leftHealth;
    updates['players/left/score']     = leftScore;
    updates['players/left/respawnAt'] = L.respawnAt;
    updates['players/right/health']   = rightHealth;
    updates['players/right/score']    = rightScore;
    updates['players/right/respawnAt']= R.respawnAt;

    gameRef.update(updates);
  });
}

// =====================================================
// STEP 14: KEYBOARD — p5.js built-in functions
// Arrow Up/Down = move  |  Enter = shoot
// =====================================================
function keyPressed() {
  if (keyCode === UP_ARROW)   keys.up   = true;
  if (keyCode === DOWN_ARROW) keys.down = true;

  // Shoot — tell Firebase once per press
  if (keyCode === ENTER && mySide && gameState.started) {
    gameRef.child('inputs/' + mySide + '/shoot').set(true);
  }

  return false; // prevent page scroll
}

function keyReleased() {
  if (keyCode === UP_ARROW)   keys.up   = false;
  if (keyCode === DOWN_ARROW) keys.down = false;
  return false;
}
