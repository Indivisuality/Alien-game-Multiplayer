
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
const db = firebase.database();
const gameRef = db.ref('game7'); // fresh room

// =====================================================
// GAME SETTINGS
// =====================================================
const CANVAS_W = 800;
const CANVAS_H = 400;
const PLAYER_W = 20;
const PLAYER_H = 30;
const SPEED = 0.018;  // movement per frame (0-1 scale) — fast!
const LERP_SPEED = 0.25;   // how fast opponent position catches up (0=freeze, 1=instant)
const BULLET_SPD = 14;     // bullet pixels per host tick
const SHOOT_DELAY = 400;    // ms between shots
const HIT_DAMAGE = 10;
const HIT_SCORE = 10;
const RESPAWN_MS = 2000;
const POS_SYNC_MS = 20;     // sync MY position every 20ms (50fps) — smooth for opponent

// =====================================================
// GAME VARIABLES
// =====================================================
let mySide = null;
let amIHost = false;
let hostTimer = null;
let posTimer = null;
let myId = 'id_' + Math.floor(Math.random() * 9999999);
let hasJoined = false;

// MY local position — updated every frame, never from Firebase
let myY = 0.5;

// OPPONENT target position — updated from Firebase
// We lerp toward this for smooth display
let opponentTargetY = 0.5;

// Health, scores, bullets — from Firebase (authoritative)
let players = {
  left: { y: 0.5, health: 100, score: 0, name: 'P1', respawnAt: 0 },
  right: { y: 0.5, health: 100, score: 0, name: 'P2', respawnAt: 0 }
};
let bullets = [];
let started = false;

// Arrow keys state
let goUp = false, goDown = false;

// UI references
let nameInput, playBtn, waitLabel, overlayDiv, restartBtn;

// =====================================================
// SETUP — runs once
// =====================================================
function setup() {
  let cnv = createCanvas(CANVAS_W, CANVAS_H);
  cnv.elt.style.display = 'block';
  cnv.elt.style.margin = '0 auto';
  frameRate(60);

  // Wrap canvas so overlay floats on top
  let wrapper = document.createElement('div');
  wrapper.style.cssText = 'position:relative;width:' + CANVAS_W + 'px;margin:0 auto;';
  canvasEl = cnv.elt;
  canvasEl.parentNode.insertBefore(wrapper, canvasEl);
  wrapper.appendChild(canvasEl);

  // ---- JOIN OVERLAY ----
  overlayDiv = document.createElement('div');
  overlayDiv.style.cssText =
    'position:absolute;top:0;left:0;width:100%;height:100%;' +
    'background:rgba(0,0,0,0.9);display:flex;justify-content:center;' +
    'align-items:center;z-index:20;';
  wrapper.appendChild(overlayDiv);

  let panel = document.createElement('div');
  panel.style.cssText =
    'background:#1e1e1e;padding:32px 36px;border-radius:14px;' +
    'text-align:center;color:white;font-family:Arial,sans-serif;min-width:290px;' +
    'border:1px solid #444;';
  overlayDiv.appendChild(panel);

  panel.innerHTML =
    '<div style="font-size:36px;margin-bottom:6px">🎮</div>' +
    '<div style="color:#FFD700;font-size:22px;font-weight:bold;margin-bottom:6px">2 Player Shooter</div>' +
    '<div style="color:#888;font-size:13px;margin-bottom:20px;line-height:1.6">' +
    'Share the link with your friend<br>Works from any country 🌍</div>';

  // Name input — use DOM input so typing always works
  nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.placeholder = 'Enter your name';
  nameInput.maxLength = 12;
  nameInput.style.cssText =
    'padding:11px 14px;font-size:16px;border-radius:8px;border:2px solid #555;' +
    'background:#2a2a2a;color:white;width:200px;box-sizing:border-box;outline:none;';
  // Focus styles
  nameInput.onfocus = function () { this.style.borderColor = '#FFD700'; };
  nameInput.onblur = function () { this.style.borderColor = '#555'; };
  // Enter key joins game
  nameInput.addEventListener('keydown', function (e) {
    e.stopPropagation(); // STOP p5.js from seeing this keypress!
    if (e.key === 'Enter') joinGame();
  });
  nameInput.addEventListener('keyup', function (e) { e.stopPropagation(); });
  nameInput.addEventListener('keypress', function (e) { e.stopPropagation(); });
  panel.appendChild(nameInput);

  let br = document.createElement('div');
  br.style.height = '14px';
  panel.appendChild(br);

  playBtn = document.createElement('button');
  playBtn.textContent = '▶  Play';
  playBtn.style.cssText =
    'padding:12px 34px;font-size:16px;background:#FFD700;color:#111;' +
    'border:none;border-radius:8px;cursor:pointer;font-weight:bold;' +
    'transition:background 0.2s;';
  playBtn.onmouseover = function () { this.style.background = '#ffc200'; };
  playBtn.onmouseout = function () { this.style.background = '#FFD700'; };
  playBtn.onclick = joinGame;
  panel.appendChild(playBtn);

  waitLabel = document.createElement('div');
  waitLabel.textContent = '⏳  Waiting for other player...';
  waitLabel.style.cssText = 'color:#FFD700;display:none;margin-top:16px;font-size:14px;';
  panel.appendChild(waitLabel);

  // ---- RESTART BUTTON ----
  restartBtn = document.createElement('button');
  restartBtn.textContent = '🔄  Restart';
  restartBtn.style.cssText =
    'position:absolute;top:8px;left:50%;transform:translateX(-50%);' +
    'padding:5px 18px;font-size:13px;background:#333;color:white;' +
    'border:1px solid #666;border-radius:6px;cursor:pointer;z-index:5;display:none;';
  restartBtn.onclick = restartGame;
  wrapper.appendChild(restartBtn);

  // Auto-focus the name input
  setTimeout(function () { nameInput.focus(); }, 100);
}

// =====================================================
// DRAW — every frame at 60fps
// =====================================================
function draw() {

  // ── MY MOVEMENT (local, instant, no lag) ──────────
  if (mySide && started) {
    let p = players[mySide];
    if (p && p.health > 0) {
      if (goUp) myY = Math.max(0.04, myY - SPEED);
      if (goDown) myY = Math.min(0.96, myY + SPEED);
      players[mySide].y = myY; // update local render immediately
    }
  }

  // ── OPPONENT SMOOTH LERP ──────────────────────────
  // Instead of jumping to opponent's position, we smoothly
  // glide toward it each frame using linear interpolation (lerp)
  let opponent = mySide === 'left' ? 'right' : 'left';
  if (players[opponent]) {
    // Lerp: move 25% of the remaining distance each frame = smooth!
    players[opponent].y += (opponentTargetY - players[opponent].y) * LERP_SPEED;
  }

  // ── RENDER ───────────────────────────────────────
  background(13);

  // Centre dashed line
  stroke(55);
  strokeWeight(2);
  drawingContext.setLineDash([12, 10]);
  line(CANVAS_W / 2, 0, CANVAS_W / 2, CANVAS_H);
  drawingContext.setLineDash([]);
  noStroke();

  // Draw players
  drawPlayer(players.left, 30, 'left');
  drawPlayer(players.right, CANVAS_W - 50, 'right');

  // Draw bullets
  noStroke();
  for (let b of bullets) {
    fill(b.side === 'left' ? color(0, 200, 255) : color(255, 80, 60));
    ellipse(b.x, b.y, 10, 10);
  }

  // Scores
  textStyle(BOLD);
  textSize(18);
  noStroke();
  fill(68, 136, 255);
  textAlign(LEFT, TOP);
  text('🔵 ' + players.left.name + '   ' + players.left.score + ' pts', 14, 10);
  fill(255, 68, 68);
  textAlign(RIGHT, TOP);
  text(players.right.name + '   ' + players.right.score + ' pts 🔴', CANVAS_W - 14, 10);

  // Controls hint at bottom
  if (started && mySide) {
    fill(80);
    textSize(12);
    textStyle(NORMAL);
    textAlign(CENTER, BOTTOM);
    text('⬆⬇ Move   ENTER Shoot', CANVAS_W / 2, CANVAS_H - 6);
  }

  // Waiting overlay
  if (!started) {
    fill(0, 0, 0, 120);
    rect(0, 0, CANVAS_W, CANVAS_H);
    fill(255, 220, 0);
    textSize(22);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    text('⏳  Waiting for 2nd player...', CANVAS_W / 2, CANVAS_H / 2);
  }
}

// =====================================================
// DRAW ONE PLAYER
// =====================================================
function drawPlayer(p, px, side) {
  if (!p) return;
  const py = p.y * CANVAS_H - PLAYER_H / 2;
  const isAlive = p.health > 0;

  noStroke();

  // Body
  if (side === 'left')
    fill(isAlive ? color(51, 153, 255) : color(51, 153, 255, 35));
  else
    fill(isAlive ? color(255, 65, 65) : color(255, 65, 65, 35));
  rect(px, py, PLAYER_W, PLAYER_H, 5);

  // Eyes / skull
  if (isAlive) {
    fill(255);
    let ex = (side === 'left') ? px + 13 : px + 3;
    rect(ex, py + 6, 4, 5);
    rect(ex, py + 16, 4, 5);
  } else {
    textSize(16);
    textAlign(CENTER, CENTER);
    text('💀', px + PLAYER_W / 2, py + PLAYER_H / 2);
  }

  // Health bar background
  fill(50);
  rect(px, py - 11, PLAYER_W, 6);
  // Health bar fill
  if (p.health > 60) fill(50, 230, 50);
  else if (p.health > 30) fill(240, 210, 0);
  else fill(240, 50, 50);
  rect(px, py - 11, (p.health / 100) * PLAYER_W, 6);
}

// =====================================================
// JOIN GAME
// =====================================================
function joinGame() {
  if (hasJoined) return;
  let name = nameInput.value.trim();
  if (!name) {
    nameInput.style.borderColor = '#ff4444';
    nameInput.placeholder = 'Please enter a name!';
    return;
  }

  hasJoined = true;
  playBtn.disabled = true;
  playBtn.style.opacity = '0.5';
  waitLabel.style.display = 'block';

  let claimedSide = null;

  gameRef.child('players').transaction(function (data) {
    if (!data) data = {};
    if (!data.left) {
      claimedSide = 'left';
      data.left = newPlayer(name);
    } else if (!data.right) {
      claimedSide = 'right';
      data.right = newPlayer(name);
    } else {
      return undefined; // full
    }
    return data;

  }, function (err, committed) {
    if (err || !committed || !claimedSide) {
      hasJoined = false;
      playBtn.disabled = false;
      playBtn.style.opacity = '1';
      waitLabel.style.display = 'none';
      alert('Game is full — ask your friend to click Restart!');
      return;
    }

    mySide = claimedSide;
    myY = 0.5;
    players[mySide].y = 0.5;

    // Remove slot when tab closes
    gameRef.child('players/' + mySide).onDisconnect().remove();

    // Host election — first writer wins
    gameRef.child('hostId').transaction(function (h) {
      if (!h) { amIHost = true; return myId; }
      return h;
    }, function (e, ok) {
      if (ok && amIHost) {
        gameRef.child('hostId').onDisconnect().remove();
        gameRef.child('started').onDisconnect().set(false);
      }
      // Start listening after host is decided
      startListening();
    });
  });
}

function newPlayer(name) {
  return { y: 0.5, health: 100, score: 0, name: name, respawnAt: 0, lastShot: 0, clientId: myId };
}

// =====================================================
// LISTEN TO FIREBASE — updates our local state
// =====================================================
function startListening() {
  let opponent = mySide === 'left' ? 'right' : 'left';

  // Listen ONLY to opponent's Y — very fast, tiny data
  gameRef.child('players/' + opponent + '/y').on('value', function (snap) {
    let val = snap.val();
    if (val !== null) opponentTargetY = val; // lerp target updated
  });

  // Listen to health/score/respawn for both players
  gameRef.child('players').on('value', function (snap) {
    let data = snap.val();
    if (!data) return;

    ['left', 'right'].forEach(function (s) {
      if (data[s]) {
        players[s].health = data[s].health || 100;
        players[s].score = data[s].score || 0;
        players[s].name = data[s].name || s;
        players[s].respawnAt = data[s].respawnAt || 0;
        players[s].lastShot = data[s].lastShot || 0;
        // Only update Y for opponent — my Y is local
        if (s !== mySide) players[s].y = data[s].y || 0.5;
      }
    });
  });

  // Listen to bullets
  gameRef.child('bullets').on('value', function (snap) {
    let raw = snap.val();
    if (!raw) { bullets = []; return; }
    bullets = Object.values(raw);
  });

  // Listen to game started flag
  gameRef.child('started').on('value', function (snap) {
    started = snap.val() || false;
    if (started) {
      overlayDiv.style.display = 'none';
      restartBtn.style.display = 'block';
      startPositionSync(); // begin syncing MY position
    }
  });

  // Listen for host leaving — take over if needed
  gameRef.child('hostId').on('value', function (snap) {
    if (!snap.val() && mySide && started && !amIHost) {
      gameRef.child('hostId').transaction(function (h) {
        if (!h) { amIHost = true; return myId; }
        return h;
      }, function (e, ok) {
        if (ok && amIHost) {
          gameRef.child('hostId').onDisconnect().remove();
          runHostLoop();
        }
      });
    }
  });

  // Check if both players are ready and start game
  gameRef.child('players').once('value', function (snap) {
    let data = snap.val();
    if (amIHost && data && data.left && data.right && !started) {
      startGame();
    }
  });
  // Also watch for the 2nd player joining
  gameRef.child('players').on('value', function (snap) {
    let data = snap.val();
    if (amIHost && data && data.left && data.right && !started) {
      startGame();
    }
  });
}

// =====================================================
// SYNC MY POSITION to Firebase every 20ms
// Opponent receives this and lerps to it smoothly
// =====================================================
function startPositionSync() {
  if (posTimer) clearInterval(posTimer);
  posTimer = setInterval(function () {
    if (!mySide || !started) return;
    // Only write Y — tiny payload = very fast
    gameRef.child('players/' + mySide + '/y').set(myY);
  }, POS_SYNC_MS); // 20ms = 50 updates per second
}

// =====================================================
// START GAME (host only)
// =====================================================
function startGame() {
  if (!amIHost) return;
  gameRef.child('started').set(true);
  gameRef.child('bullets').set({});
  gameRef.child('inputs').set({
    left: { shoot: false },
    right: { shoot: false }
  });
  runHostLoop();
}

// =====================================================
// RESTART (either player can click)
// =====================================================
function restartGame() {
  if (!mySide) return;
  if (hostTimer) clearInterval(hostTimer);

  let updates = {};
  updates['players/left/health'] = 100;
  updates['players/left/score'] = 0;
  updates['players/left/y'] = 0.5;
  updates['players/left/respawnAt'] = 0;
  updates['players/left/lastShot'] = 0;
  updates['players/right/health'] = 100;
  updates['players/right/score'] = 0;
  updates['players/right/y'] = 0.5;
  updates['players/right/respawnAt'] = 0;
  updates['players/right/lastShot'] = 0;
  updates['bullets'] = {};
  updates['inputs'] = { left: { shoot: false }, right: { shoot: false } };
  gameRef.update(updates);

  myY = 0.5;
  opponentTargetY = 0.5;

  if (amIHost) runHostLoop();
}

// =====================================================
// HOST LOOP — every 50ms
// Only handles: shooting trigger, bullet movement, hit detection
// (Movement is local on each player's device)
// =====================================================
function runHostLoop() {
  if (hostTimer) clearInterval(hostTimer);

  hostTimer = setInterval(function () {
    gameRef.child('players').once('value', function (pSnap) {
      gameRef.child('inputs').once('value', function (iSnap) {
        let pd = pSnap.val() || {};
        let inp = iSnap.val() || {};
        let L = pd.left || newPlayer('P1');
        let R = pd.right || newPlayer('P2');
        let li = inp.left || {};
        let ri = inp.right || {};
        const now = Date.now();

        // ── SHOOTING ─────────────────────────────────
        let updates = {};

        if (L.health > 0 && li.shoot && now - (L.lastShot || 0) > SHOOT_DELAY) {
          gameRef.child('bullets').push({ x: 55, y: L.y * CANVAS_H, side: 'left' });
          updates['players/left/lastShot'] = now;
          updates['inputs/left/shoot'] = false;
        }
        if (R.health > 0 && ri.shoot && now - (R.lastShot || 0) > SHOOT_DELAY) {
          gameRef.child('bullets').push({ x: CANVAS_W - 55, y: R.y * CANVAS_H, side: 'right' });
          updates['players/right/lastShot'] = now;
          updates['inputs/right/shoot'] = false;
        }

        if (Object.keys(updates).length) gameRef.update(updates);

        // ── BULLET MOVEMENT + HITS ────────────────────
        moveBullets(L, R, now);
      });
    });
  }, 50);
}

// =====================================================
// MOVE BULLETS + CHECK HITS
// =====================================================
function moveBullets(L, R, now) {
  gameRef.child('bullets').once('value', function (bSnap) {
    let raw = bSnap.val();
    if (!raw) return;

    let bKeys = Object.keys(raw);
    let updates = {};
    let lHP = L.health, rHP = R.health;
    let lSc = L.score, rSc = R.score;

    bKeys.forEach(function (k) {
      let b = raw[k];
      if (!b) return;

      let nx = b.x + (b.side === 'left' ? BULLET_SPD : -BULLET_SPD);

      // Off screen
      if (nx <= 0 || nx >= CANVAS_W) {
        updates['bullets/' + k] = null;
        return;
      }

      // Hit RIGHT player (left bullet)
      if (b.side === 'left' && rHP > 0) {
        let rpx = CANVAS_W - 50;
        let rpy = R.y * CANVAS_H - PLAYER_H / 2;
        if (nx > rpx && nx < rpx + PLAYER_W && b.y > rpy && b.y < rpy + PLAYER_H) {
          rHP -= HIT_DAMAGE;
          lSc += HIT_SCORE;
          if (rHP <= 0) { rHP = 0; R.respawnAt = now + RESPAWN_MS; }
          updates['bullets/' + k] = null;
          return;
        }
      }

      // Hit LEFT player (right bullet)
      if (b.side === 'right' && lHP > 0) {
        let lpx = 30;
        let lpy = L.y * CANVAS_H - PLAYER_H / 2;
        if (nx > lpx && nx < lpx + PLAYER_W && b.y > lpy && b.y < lpy + PLAYER_H) {
          lHP -= HIT_DAMAGE;
          rSc += HIT_SCORE;
          if (lHP <= 0) { lHP = 0; L.respawnAt = now + RESPAWN_MS; }
          updates['bullets/' + k] = null;
          return;
        }
      }

      updates['bullets/' + k + '/x'] = nx; // update bullet position
    });

    // Respawn check
    if (lHP <= 0 && L.respawnAt > 0 && now >= L.respawnAt) { lHP = 100; L.respawnAt = 0; }
    if (rHP <= 0 && R.respawnAt > 0 && now >= R.respawnAt) { rHP = 100; R.respawnAt = 0; }

    // Write all changes in one batch update
    updates['players/left/health'] = lHP;
    updates['players/left/score'] = lSc;
    updates['players/left/respawnAt'] = L.respawnAt;
    updates['players/right/health'] = rHP;
    updates['players/right/score'] = rSc;
    updates['players/right/respawnAt'] = R.respawnAt;

    gameRef.update(updates);
  });
}

// =====================================================
// KEYBOARD — p5.js built-in
// =====================================================
function keyPressed() {
  // CRITICAL: if user is typing in the name box, do nothing!
  if (document.activeElement === nameInput) return;

  if (keyCode === UP_ARROW) goUp = true;
  if (keyCode === DOWN_ARROW) goDown = true;

  if (keyCode === ENTER && mySide && started) {
    gameRef.child('inputs/' + mySide + '/shoot').set(true);
  }

  if (started) return false; // prevent page scroll during game
}

function keyReleased() {
  if (document.activeElement === nameInput) return;
  if (keyCode === UP_ARROW) goUp = false;
  if (keyCode === DOWN_ARROW) goDown = false;
  if (started) return false;
}