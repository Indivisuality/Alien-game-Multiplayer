let snake;
let walls = [];
let teleportApples = [];
let teleportActive = false;
let teleportWaitingRespawn = false;
let teleportRespawnTimer = 0;

let snakebody = [];
let food;
let extraFoods = [];
let pendingWalls = []; // {x, y, delay}

let score = 0;
let level = 1;

let blockSize = 40;
let dirX = 1;
let dirY = 0;

let gameover = false;

// MESSAGE CONTROL
let showMessage = false;
let messageText = "";
let messageStartTime = 0;
let firstWallMessageShown = false;

// RESTART BUTTON
let restartButton;

function setup() {
  createCanvas(2304, 1094);

  // Create restart button
   restartButton = document.createElement('button');
  restartButton.innerHTML = 'Restart';
  restartButton.style.position = 'absolute';
  restartButton.style.left = (width - 120) + 'px'; // place near top‑right
  restartButton.style.top = '20px';
  restartButton.style.width = '100px';
  restartButton.style.height = '30px';
  restartButton.style.zIndex = 100; // ensure it's above the canvas
  restartButton.onclick = restartGame;
  document.body.appendChild(restartButton);

  snake = createSprite(width / 2, height / 2, blockSize, blockSize);
  snake.shapeColor = "blue";

  frameRate(10);

  fooder(); // initial red apple
}

function draw() {
  background("green");

  fill("white");
  textSize(25);
  textAlign(LEFT);
  text("Score: " + score, 20, 30);
  text("Level: " + level, 20, 60);

  if (!gameover) {
    controls();
    moveSnake();
    handlePendingWalls();
    DIE();

    // ================= NORMAL FOOD (only when teleport is OFF) =================
    if (!teleportActive) {
      if (food && snake.isTouching(food)) {
        food.remove();
        fooder();          // spawn new red apple
        addBody();
        score += 5;

        if (score % 5 === 0) {
          walldy();
          if (!firstWallMessageShown) {
            showMessageBox("Wall has been added");
            firstWallMessageShown = true;
          }
        }

        if (score === 10) {
          startLevel2();
        }
      }
    } else {
      // If teleport is active, ensure no red apple remains
      if (food) {
        food.remove();
        food = null;
      }
    }

    // ================= LEVEL 2 ORANGE APPLES =================
    if (level === 2) {
      for (let i = extraFoods.length - 1; i >= 0; i--) {
        if (snake.isTouching(extraFoods[i])) {
          pendingWalls.push({
            x: extraFoods[i].position.x,
            y: extraFoods[i].position.y,
            delay: 1
          });
          extraFoods[i].remove();
          extraFoods.splice(i, 1);
        }
      }
    }

    // ================= TELEPORT APPLES =================
    if (teleportActive && teleportApples.length === 2) {
      for (let i = teleportApples.length - 1; i >= 0; i--) {
        if (snake.isTouching(teleportApples[i])) {
          let otherIndex = i === 0 ? 1 : 0;
          let target = teleportApples[otherIndex];

          let oldHeadX = snake.position.x;
          let oldHeadY = snake.position.y;

          snake.position.x = target.position.x;
          snake.position.y = target.position.y;

          for (let j = snakebody.length - 1; j > 0; j--) {
            snakebody[j].position.x = snakebody[j - 1].position.x;
            snakebody[j].position.y = snakebody[j - 1].position.y;
          }
          if (snakebody.length > 0) {
            snakebody[0].position.x = oldHeadX;
            snakebody[0].position.y = oldHeadY;
          }

          score += 10;   // +10 for teleport apple

          teleportApples[0].remove();
          teleportApples[1].remove();
          teleportApples = [];

          teleportWaitingRespawn = true;
          teleportRespawnTimer = 30;   // 3 seconds at 10fps

          showMessageBox("Teleported! +10");
          break;
        }
      }
    }

    // ================= TELEPORT RESPAWN =================
    if (teleportActive && teleportWaitingRespawn && score < 100) {
      teleportRespawnTimer--;
      if (teleportRespawnTimer <= 0) {
        let apple1 = createRandomBlock("purple");
        let apple2 = createRandomBlock("pink");
        teleportApples.push(apple1, apple2);
        teleportWaitingRespawn = false;
        showMessageBox("Teleport apples reappeared!");
      }
    }

    // ================= ACTIVATE TELEPORTATION AT SCORE 30 =================
    if (score === 30 && !teleportActive && teleportApples.length === 0) {
      activateTeleportation();
    }

    // ================= LEVEL 4 AT SCORE 100 =================
    if (score === 100 && level < 4) {
      startLevel4();
    }
  }

  drawSprites();

  // ================= MESSAGE =================
  if (showMessage) {
    if (millis() - messageStartTime < 5000) {
      fill("yellow");
      textSize(40);
      textAlign(CENTER);
      text(messageText, width / 2, height / 2);
    } else {
      showMessage = false;
    }
  }

  if (gameover) {
    fill("red");
    textSize(60);
    textAlign(CENTER);
    text("GAME OVER", width / 2, height / 2);
  }
}

// ======================================================
// ================= FUNCTIONS ==========================
// ======================================================

function controls() {
  if (keyWentDown("up") && dirY !== 1) { dirX = 0; dirY = -1; }
  if (keyWentDown("down") && dirY !== -1) { dirX = 0; dirY = 1; }
  if (keyWentDown("left") && dirX !== 1) { dirX = -1; dirY = 0; }
  if (keyWentDown("right") && dirX !== -1) { dirX = 1; dirY = 0; }
}

function moveSnake() {
  let prevX = snake.position.x;
  let prevY = snake.position.y;

  snake.position.x += dirX * blockSize;
  snake.position.y += dirY * blockSize;

  for (let i = snakebody.length - 1; i > 0; i--) {
    snakebody[i].position.x = snakebody[i - 1].position.x;
    snakebody[i].position.y = snakebody[i - 1].position.y;
  }

  if (snakebody.length > 0) {
    snakebody[0].position.x = prevX;
    snakebody[0].position.y = prevY;
  }
}

function handlePendingWalls() {
  for (let i = pendingWalls.length - 1; i >= 0; i--) {
    if (pendingWalls[i].delay > 0) {
      pendingWalls[i].delay--;
      continue;
    }

    let wall = createSprite(
      pendingWalls[i].x,
      pendingWalls[i].y,
      blockSize,
      blockSize
    );
    wall.shapeColor = "grey";
    walls.push(wall);

    pendingWalls.splice(i, 1);
  }
}

function DIE() {
  if (
    snake.position.x < 0 ||
    snake.position.x >= width ||
    snake.position.y < 0 ||
    snake.position.y >= height
  ) {
    gameover = true;
  }

  for (let i = 0; i < snakebody.length; i++) {
    if (snake.isTouching(snakebody[i])) gameover = true;
  }

  for (let i = 0; i < walls.length; i++) {
    if (snake.isTouching(walls[i])) gameover = true;
  }
}

function addBody() {
  let x, y;

  if (snakebody.length === 0) {
    x = snake.position.x - dirX * blockSize;
    y = snake.position.y - dirY * blockSize;
  } else {
    x = snakebody[snakebody.length - 1].position.x;
    y = snakebody[snakebody.length - 1].position.y;
  }

  let body = createSprite(x, y, blockSize, blockSize);
  body.shapeColor = "lightblue";
  snakebody.push(body);
}

function fooder() {
  // Remove any existing food first (safety)
  if (food) food.remove();

  let cols = floor(width / blockSize);
  let rows = floor(height / blockSize);

  food = createSprite(
    floor(random(cols)) * blockSize,
    floor(random(rows)) * blockSize,
    blockSize,
    blockSize
  );
  food.shapeColor = "red";
}

function walldy() {
  let wall = createRandomBlock("grey");
  walls.push(wall);
}

function startLevel2() {
  level = 2;
  showMessageBox("Level 2 - Multiple apples added");

  for (let i = 0; i < 2; i++) {
    let extra = createRandomBlock("orange");
    extraFoods.push(extra);
  }
}

function startLevel4() {
  level = 4;
  showMessageBox("Level 4 - Teleportation ends!");

  // Disable teleportation and remove any existing teleport apples
  teleportActive = false;
  teleportWaitingRespawn = false;
  for (let apple of teleportApples) {
    apple.remove();
  }
  teleportApples = [];

  // Bring back the red apple
  fooder();
}

function createRandomBlock(color) {
  let cols = floor(width / blockSize);
  let rows = floor(height / blockSize);

  let sprite = createSprite(
    floor(random(cols)) * blockSize,
    floor(random(rows)) * blockSize,
    blockSize,
    blockSize
  );
  sprite.shapeColor = color;

  return sprite;
}

function showMessageBox(textMsg) {
  messageText = textMsg;
  showMessage = true;
  messageStartTime = millis();
}

function activateTeleportation() {
  // Remove any leftover apples (just in case)
  for (let apple of teleportApples) {
    apple.remove();
  }
  teleportApples = [];

  // Remove the red apple – it won't come back until level 4
  if (food) {
    food.remove();
    food = null;
  }

  teleportActive = true;
  teleportWaitingRespawn = false;
  showMessageBox("Teleport Apples Activated!");

  let apple1 = createRandomBlock("purple");
  let apple2 = createRandomBlock("pink");
  teleportApples.push(apple1, apple2);
}

// ================= RESTART FUNCTION =================
function restartGame() {
  // Reset game state variables
  gameover = false;
  score = 0;
  level = 1;
  dirX = 1;
  dirY = 0;

  teleportActive = false;
  teleportWaitingRespawn = false;
  teleportRespawnTimer = 0;

  firstWallMessageShown = false;
  showMessage = false;

  // Remove all sprites
  if (snake) snake.remove();
  if (food) food.remove();

  for (let w of walls) w.remove();
  for (let b of snakebody) b.remove();
  for (let e of extraFoods) e.remove();
  for (let t of teleportApples) t.remove();

  // Clear all arrays
  walls = [];
  snakebody = [];
  extraFoods = [];
  teleportApples = [];
  pendingWalls = [];   // pending walls are not sprites, just data

  // Recreate snake and food
  snake = createSprite(width / 2, height / 2, blockSize, blockSize);
  snake.shapeColor = "blue";

  fooder(); // fresh red apple

 
}