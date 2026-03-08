let snake;                 // the head sprite
let blockSize = 40;        // size of the square
let dirX = 1;              // current direction
let dirY = 0;

let database;
let snakeHeadRef;
let updatingFromFirebase = false;

const firebaseConfig = {
    apiKey: "AIzaSyA_cMuYbAEZZBbp9OXvtHqAm1gTzI0tM9M",
    authDomain: "game-11ad6.firebaseapp.com",
    databaseURL: "https://game-11ad6-default-rtdb.firebaseio.com",
    projectId: "game-11ad6",
    storageBucket: "game-11ad6.firebasestorage.app",
    messagingSenderId: "43976728852",
    appId: "1:43976728852:web:7ad50a0c53e48377c56201"
};
// to do the initialisation
function setup() {

    createCanvas(800, 600);   // adjust to your liking

    // 1. Create the snake head
  snake = createSprite(width / 2, height / 2, blockSize, blockSize);
            snake.shapeColor = color(0, 255, 0);   // green

            // 2. Initialize Firebase
            firebase.initializeApp(firebaseConfig);
            database = firebase.database();
            snakeHeadRef = database.ref('snakeHead');


    // read and write operations

    //ref ()- it refers to the location where you would like to read and write
//on- act as a listener
//set- sets the value in the database

//read operation
 snakeHeadRef.on('value', (snapshot) => {
                const data = snapshot.val();
                if (data && !updatingFromFirebase && snake) {
                    updatingFromFirebase = true;
                    // Update head position (and optionally direction)
                    snake.position.x = data.x;
                    snake.position.y = data.y;
                    // Also restore direction if you want to sync it
                    dirX = data.dirX;
                    dirY = data.dirY;
                    updatingFromFirebase = false;
                }
            }, (error) => {
                console.error('Firebase read error:', error);
            });

            // 4. Write the initial position to Firebase
            updateFirebaseHead();

            // Set frame rate for smooth movement
            frameRate(10);
        }

        function draw() {
            background(50);

            // Move the snake only if not updating from Firebase
            if (!updatingFromFirebase) {
                handleInput();
                moveSnake();
            }

            // Draw all sprites
            drawSprites();

            // Display current coordinates
            fill(255);
            textSize(16);
            text(`Head: (${snake.position.x}, ${snake.position.y})`, 10, 20);
        }

        // ==================== CUSTOM FUNCTIONS ====================
        function handleInput() {
            if (keyWentDown('up') && dirY !== 1) {
                dirX = 0;
                dirY = -1;
            }
            if (keyWentDown('down') && dirY !== -1) {
                dirX = 0;
                dirY = 1;
            }
            if (keyWentDown('left') && dirX !== 1) {
                dirX = -1;
                dirY = 0;
            }
            if (keyWentDown('right') && dirX !== -1) {
                dirX = 1;
                dirY = 0;
            }
        }

        function moveSnake() {
            // Calculate new position
            let newX = snake.position.x + dirX * blockSize;
            let newY = snake.position.y + dirY * blockSize;

            // Keep inside canvas (optional, you can also wrap or die)
            if (newX < 0) newX = 0;
            if (newX > width - blockSize) newX = width - blockSize;
            if (newY < 0) newY = 0;
            if (newY > height - blockSize) newY = height - blockSize;

            // Update sprite position
            snake.position.x = newX;
            snake.position.y = newY;

            // Sync to Firebase
            updateFirebaseHead();
        }

        function updateFirebaseHead() {
            // Only write if not currently receiving an update
            if (!updatingFromFirebase && snake) {
                snakeHeadRef.set({
                    x: snake.position.x,
                    y: snake.position.y,
                    dirX: dirX,
                    dirY: dirY
                }).catch((error) => {
                    console.error('Firebase write error:', error);
                });
            }
        }

        // Optional: restart button (simple reset)
        function keyPressed() {
            if (key === 'r' || key === 'R') {
                resetSnake();
            }
        }

        function resetSnake() {
            if (snake) {
                snake.position.x = width / 2;
                snake.position.y = height / 2;
                dirX = 1;
                dirY = 0;
                updateFirebaseHead();
            }
        }























