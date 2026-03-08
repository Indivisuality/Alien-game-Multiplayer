// Refactored version of your game code with screen compatibility and refined ship selection UI

let spaceship;
let e1, e2, e3, e4, e5;
let spaceshipimg, e1img, e2img, e3img, e4img, e5img, starsimg;
let bullets = [], bullets2 = [], starscounter = [];
let lifes = 1;
let score = 0;
let bulletspeed = 30;
let gamestate = "start";
let edges;
let enemiesSpawned = false;

let placeholder310 = 4; // Controls fire rate
let placeholder311 = 4; // Controls fire rate

let iframe = 0, count = 1;
let e1lives = 100, e2lives = 6, e3lives = 3, e4lives = 30, e5lives = 30;

let bulletTimers = {
  e1_1: 135,
  e1_2: 45,
  e1_special1: 100,
  e1_special2: 8,
  e2: 40,
  e3: 8,
  e4: 55,
  e5: 55
};

function preload() {
  spaceshipimg = loadImage("./pictures/ps1.png");
  e1img = loadImage("./pictures/e1.png");
  e2img = loadImage("./pictures/e2.png");
  e3img = loadImage("./pictures/e3.png");
  e4img = loadImage("./pictures/e4.png");
  e5img = loadImage("./pictures/e5.png");
  starsimg = loadImage("./pictures/stars.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  edges = createEdgeSprites();
  spaceship = createSprite(100, height / 2);
  spaceship.addImage("Spaceship", spaceshipimg);
  spaceship.scale = 0.33;

  e1 = createEnemy(width - 200, e1img, 2, 3);
  e2 = createEnemy(width - 110, e2img, 0.5, 4);
  e3 = createEnemy(width - 110, e3img, 0.5, 8);
}

function createEnemy(x, img, scale, velocityY) {
  let enemy = createSprite(x, random(height / 3, height / 2));
  enemy.addImage(img);
  enemy.scale = scale;
  enemy.velocityY = velocityY;
  return enemy;
}

function draw() {
  background("black");

  if (gamestate === "start") {
    displayStartScreen();
  } else if (gamestate === "start2") {
    displayStart2();
  } else if (gamestate === "play") {
    runGameplay();
  } else if (gamestate === "lost") {
    showGameOver("You Lost!");
  } else if (gamestate === "win") {
    showGameOver("You Win!");
  }
  if (frameCount%60==0)
  {
  iframe-=1
  }
}

function displayStartScreen() {
  fill("white");
  textSize(30);
  textAlign(CENTER);
  text("Choose your starting ship:", width / 2, height / 2 - 60);
  text("I - Light Assault Frigate (Speed: High, Life: 4)", width / 2, height / 2 - 20);
  text("O - Destroyer Class (Speed: Medium, Life: 6)", width / 2, height / 2 + 20);
  text("P - Capitol Class (Speed: Low, Life: 10)", width / 2, height / 2 + 60);

  if (keyDown("i")) setupShip(0.3, 100, 2, 100);
  if (keyDown("o")) setupShip(0.5, 100, 8, 6);
  if (keyDown("p")) setupShip(0.8, 175, 7, 10);
}

function setupShip(scale, x, rate, lives) {
  spaceship.scale = scale;
  spaceship.x = x;
  placeholder310 = rate;
  lifes = lives;
  gamestate = "start2";
}

function displayStart2() {
  fill("white");
  textSize(30);
  textAlign(CENTER);
  text("Press ENTER to play", width / 2, height / 2);
  if (keyDown("enter")) gamestate = "play";
}

function runGameplay() {
  textSize(30);
  fill("white");
  textAlign(LEFT);
  text("Score: " + score, 150, 50);
  text("Lives: " + lifes, 50, 50);
  text("Boss Lives: " + e1lives, 350, 50);

  if (lifes <= 0) gamestate = "lost";

  handleControls();
  handleFiring();
  handleCollisions();
  drawSprites();
}

function handleControls() {
  if (keyDown("s")) spaceship.y += 15;
  if (keyDown("w")) spaceship.y -= 15;

  [spaceship, e1, e2, e3].forEach(e => edgebounce(e));
  if (e1lives <= 60 && enemiesSpawned) {
    e4.velocityY = e1.velocityY;
    e5.velocityY = e1.velocityY;
    [e4, e5].forEach(e => {
      e.y += 8 * Math.sin(frameCount / 15);
      e.x += 8 * Math.cos(frameCount / 15);
    });
  }
}

function handleFiring() {
  if (keyDown("space") && frameCount % placeholder310 === 0) shootBasic(spaceship);
  if (frameCount % bulletTimers.e1_1 === 0&&e1lives>=40) shootSpreadBullets(e1, 5);
  if (frameCount % bulletTimers.e1_2 === 0&&e1lives>=40) shootSpreadBullets(e1, 3);
  if (frameCount % bulletTimers.e2 === 0&&e2lives>0) shootSpreadBullets(e2);
  if (frameCount % bulletTimers.e3 === 0&&e3lives>0) shootSingleBullet(e3);

  if (e1lives <= 80 && frameCount % bulletTimers.e1_special1 === 0&&e1lives>=40) shootSpreadBullets(e1, 6, 40, "red", -bulletspeed - 25);
  if (e1lives <= 40 && frameCount % bulletTimers.e1_special2 === 0) shootSpreadBullets(e1, 2, 170);

  if (e1lives <= 60 && count === 1) spawnSupportEnemies();
  if (e1lives <= 60 && frameCount % bulletTimers.e4 === 0&&e4lives>0) shootLaserBeam(e4);
  if (e1lives <= 60 && frameCount % bulletTimers.e5 === 0&&e5lives>0) shootLaserBeam(e5);
  if (e1lives <= 20) {
    for (let i = 0; i < 3; i++) shootRandomBullets(e1);
  }
}

function shootBasic(e) {
  let yOffsets = [-50, -20, 0, 20, 50];
  yOffsets.forEach(offset => {
    let bullet = createSprite(e.x + 50, e.y + offset, 30, 7.5);
    bullet.shapeColor = "blue";
    bullet.velocityX = bulletspeed;
    bullet.velocityY = offset / 10;
    bullets.push(bullet);
  });
}

function shootSingleBullet(e) {
  let bullet = createSprite(e.x - 20, e.y, 30, 7.5);
  bullet.shapeColor = "red";
  bullet.velocityX = -bulletspeed;
  bullets2.push(bullet);
}

function shootSingleBullet2(e) {
  let bullet = createSprite(e.x - 20, e.y, 30, 7.5);
  bullet.shapeColor = "blue";
  bullet.velocityX = bulletspeed;
  bullets2.push(bullet);
}

function shootSpreadBullets(e, count = 3, spreadY = 20, color = "red", velocityX = -bulletspeed, offset = -20) {
  let startY = e.y - ((count - 1) / 2) * spreadY;
  for (let i = 0; i < count; i++) {
    let bullet = createSprite(e.x + offset, startY + i * spreadY, 30, 7.5);
    bullet.shapeColor = color;
    bullet.velocityX = velocityX;
    bullet.velocityY = (i - Math.floor(count / 2)) * 2;
    bullets2.push(bullet);
  }
}

function shootLaserBeam(e) {
  let bullet = createSprite(e.x, e.y, 1000, 10);
  bullet.shapeColor = "red";
  bullet.velocityX = -500;
  bullets2.push(bullet);
}

function shootRandomBullets(e) {
  let bullet = createSprite(e.x, e.y, 50, 15);
  bullet.shapeColor = "red";
  bullet.velocityX = random(-40, -20);
  bullet.velocityY = random(30, -30);
  bullets2.push(bullet);
}

function spawnSupportEnemies() {
  count--;
  e4 = createEnemy(width - 500, e4img, 0.5, e1.velocityY);
  e4.y = e1.y + 150;
  e5 = createEnemy(width - 500, e5img, 0.5, e1.velocityY);
  e5.y = e1.y - 150;
  enemiesSpawned = true;
}

function handleCollisions() {
  bullets2.forEach((b, i) => {
    if (b.isTouching(spaceship)) {
      lifes--;
      b.destroy();
    }
  });

  checkCollisionWithEnemies();
  if (enemiesSpawned) checkCollisionWithNewEnemies();
}

function checkCollisionWithEnemies() {
  bullets.forEach((b, i) => {
    if (b.isTouching(e1)&&iframe<=0) {
      e1lives--;
      b.destroy();
      if (e1lives <= 0) {
        e1.destroy();
        score += 10;
        gamestate = "win";
      }
    } else if (b.isTouching(e2)) {
      e2lives--;
      b.destroy();
      if (e2lives <= 0) e2.destroy();
    } else if (b.isTouching(e3)) {
      e3lives--;
      b.destroy();
      if (e3lives <= 0) e3.destroy();
    }
  });
}

function checkCollisionWithNewEnemies() {
  bullets.forEach((b, i) => {
    if (e4 && b.isTouching(e4)) {
      e4lives--;
      b.destroy();
      if (e4lives <= 0) e4.destroy();
    }
    if (e5 && b.isTouching(e5)) {
      e5lives--;
      b.destroy();
      if (e5lives <= 0) e5.destroy();
    }
  });
}

function showGameOver(textMessage) {
  textSize(100);
  textAlign(CENTER);
  text(textMessage, width / 2, height / 2);
  noLoop();
}

function edgebounce(e) {
  e.bounceOff(edges[2]);
  e.bounceOff(edges[3]);
}

function keyPressed() {
  if (key === 'e' || key === 'E') {
    lifes++;
  }
}


// setInterval(() => { bulletspeed++; }, 1000);