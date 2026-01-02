// =================================================
// GAME-LOGIC.JS - Logique pure du jeu Tetris
// =================================================

// Variables d'état du jeu
let canvas, ctx, nextCanvas, nextCtx, holdCanvas, holdCtx;
let grid;
let piece;
let nextPiece;
let heldPiece;
let canHold = true;
let score = 0;
let lines = 0;
let level = 1;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let isPaused = false;
let isGameOver = false;
let requestId;

// Créer une grille vide
function createGrid(w, h) {
    const matrix = [];
    while (h--) matrix.push(new Array(w).fill(0));
    return matrix;
}

// Créer une nouvelle pièce
function createPiece(type) {
    return { matrix: SHAPES[type], colorIndex: type, pos: { x: 0, y: 0 } };
}

// Réinitialiser la pièce courante
function resetPiece() {
    if (!nextPiece) nextPiece = createPiece(Math.floor(Math.random() * 7) + 1);

    piece = nextPiece;
    piece.pos = {
        x: ((COLS / 2) | 0) - ((piece.matrix[0].length / 2) | 0),
        y: 0,
    };

    nextPiece = createPiece(Math.floor(Math.random() * 7) + 1);
    drawNextPiece();
    drawHoldPiece();
    canHold = true;

    if (collide(grid, piece)) gameOver();
}

// Dessiner la prochaine pièce
function drawNextPiece() {
    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    const size = 25;
    const offsetX = (nextCanvas.width / size - nextPiece.matrix[0].length) / 2;
    const offsetY = (nextCanvas.height / size - nextPiece.matrix.length) / 2;

    nextPiece.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                nextCtx.fillStyle = PIECE_COLORS[value];
                nextCtx.fillRect(
                    (x + offsetX) * size,
                    (y + offsetY) * size,
                    size,
                    size
                );
                nextCtx.strokeStyle = "rgba(255,255,255,0.3)";
                nextCtx.strokeRect(
                    (x + offsetX) * size,
                    (y + offsetY) * size,
                    size,
                    size
                );
            }
        });
    });
}

// Dessiner la pièce en réserve (hold)
function drawHoldPiece() {
    holdCtx.clearRect(0, 0, holdCanvas.width, holdCanvas.height);

    if (!heldPiece) return;

    const size = 25;
    const offsetX = (holdCanvas.width / size - heldPiece.matrix[0].length) / 2;
    const offsetY = (holdCanvas.height / size - heldPiece.matrix.length) / 2;

    heldPiece.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                holdCtx.fillStyle = PIECE_COLORS[value];
                holdCtx.fillRect(
                    (x + offsetX) * size,
                    (y + offsetY) * size,
                    size,
                    size
                );
                holdCtx.strokeStyle = "rgba(255,255,255,0.3)";
                holdCtx.strokeRect(
                    (x + offsetX) * size,
                    (y + offsetY) * size,
                    size,
                    size
                );
            }
        });
    });
}

// Dessiner le jeu
function draw() {
    // Effacer canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dessiner la grille
    ctx.strokeStyle = document.body.classList.contains("light-mode")
        ? "rgba(0, 0, 0, 0.05)"
        : "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * BLOCK_SIZE, 0);
        ctx.lineTo(x * BLOCK_SIZE, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * BLOCK_SIZE);
        ctx.lineTo(canvas.width, y * BLOCK_SIZE);
        ctx.stroke();
    }

    // Dessiner les blocs fixes
    grid.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) drawBlock(ctx, x, y, value);
        });
    });

    // Dessiner la pièce fantôme
    if (piece) {
        const ghost = {
            matrix: piece.matrix,
            pos: { ...piece.pos },
            colorIndex: piece.colorIndex,
        };
        while (!collide(grid, ghost)) {
            ghost.pos.y++;
        }
        ghost.pos.y--;

        ghost.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    drawBlock(ctx, x + ghost.pos.x, y + ghost.pos.y, value, true);
                }
            });
        });

        // Dessiner la pièce active
        piece.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0)
                    drawBlock(ctx, x + piece.pos.x, y + piece.pos.y, value);
            });
        });
    }
}

// Dessiner un bloc
function drawBlock(context, x, y, colorIndex, isGhost = false) {
    const color = PIECE_COLORS[colorIndex];
    const size = BLOCK_SIZE;

    if (isGhost) {
        context.globalAlpha = 0.2;
        context.fillStyle = color;
        context.fillRect(x * size, y * size, size, size);
        context.strokeStyle = color;
        context.strokeRect(x * size, y * size, size, size);
        context.globalAlpha = 1.0;
    } else {
        context.fillStyle = color;
        context.fillRect(x * size, y * size, size, size);

        context.lineWidth = 2;
        context.strokeStyle = "rgba(255,255,255,0.4)";
        context.strokeRect(x * size, y * size, size, size);

        context.fillStyle = "rgba(0,0,0,0.1)";
        context.fillRect(x * size + 4, y * size + 4, size - 8, size - 8);
    }
}

// Boucle de jeu
function updateLoop(time = 0) {
    if (isGameOver || isPaused) return;

    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        playerDrop();
    }

    draw();
    requestId = requestAnimationFrame(updateLoop);
}

// Faire descendre la pièce
function playerDrop() {
    if (!piece) return;
    piece.pos.y++;
    if (collide(grid, piece)) {
        piece.pos.y--;
        merge(grid, piece);
        arenaSweep();
        resetPiece();
        dropCounter = 0;
    }
    dropCounter = 0;
}

// Déplacer la pièce horizontalement
function playerMove(dir) {
    if (!piece) return;
    piece.pos.x += dir;
    if (collide(grid, piece)) {
        piece.pos.x -= dir;
    }
}

// Rotation de la pièce
function playerRotate() {
    if (!piece) return;
    const pos = piece.pos.x;
    let offset = 1;
    rotate(piece.matrix);
    while (collide(grid, piece)) {
        piece.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > piece.matrix[0].length) {
            rotate(piece.matrix, -1);
            piece.pos.x = pos;
            return;
        }
    }
}

// Fonction de rotation de matrice
function rotate(matrix, dir = 1) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    if (dir > 0) matrix.forEach((row) => row.reverse());
    else matrix.reverse();
}

// Fonction Hold
function playerHold() {
    if (!canHold) return;

    canHold = false;

    // Échanger pièce courante avec pièce en réserve
    if (heldPiece === null) {
        // Premier hold : stocker pièce et prendre la suivante
        heldPiece = createPiece(piece.colorIndex);
        piece = nextPiece;
        piece.pos = {
            x: ((COLS / 2) | 0) - ((piece.matrix[0].length / 2) | 0),
            y: 0,
        };
        nextPiece = createPiece(Math.floor(Math.random() * 7) + 1);
    } else {
        // Échanger avec pièce en réserve
        const temp = createPiece(piece.colorIndex);
        piece = createPiece(heldPiece.colorIndex);
        piece.pos = {
            x: ((COLS / 2) | 0) - ((piece.matrix[0].length / 2) | 0),
            y: 0,
        };
        heldPiece = temp;
    }

    drawNextPiece();
    drawHoldPiece();

    if (collide(grid, piece)) {
        gameOver();
    }
}

// Détecter collision
function collide(arena, player) {
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 && (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

// Fusionner pièce dans la grille
function merge(arena, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                arena[y + player.pos.y][x + player.pos.x] = value;
            }
        });
    });
}

// Effacer les lignes complètes
function arenaSweep() {
    let rowCount = 0;
    outer: for (let y = grid.length - 1; y > 0; --y) {
        for (let x = 0; x < grid[y].length; ++x) {
            if (grid[y][x] === 0) continue outer;
        }
        const row = grid.splice(y, 1)[0].fill(0);
        grid.unshift(row);
        ++y;
        rowCount++;
    }

    if (rowCount > 0) {
        const points = [0, 100, 300, 500, 800];
        score += points[rowCount] * level;
        lines += rowCount;
        level = Math.floor(lines / 10) + 1;
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
        updateScore();
    }
}

// Mettre à jour l'affichage du score
function updateScore() {
    document.getElementById("score").innerText = score;
    document.getElementById("level").innerText = level;
    document.getElementById("lines").innerText = lines;
}

// Game Over
function gameOver() {
    isGameOver = true;
    cancelAnimationFrame(requestId);
    bgMusic.pause();
    if (isMusicEnabled)
        sfxGameOver.play().catch((e) => console.log("SFX failed"));

    saveScore();
    document.getElementById("final-score").innerText = score;
    loadLeaderboard();
    switchScreen("game-over-screen");
}

// Toggle Pause
function togglePause() {
    if (isGameOver) return;
    isPaused = !isPaused;
    document.getElementById("pause-btn").innerHTML = isPaused
        ? '<i class="fas fa-play"></i> Reprendre'
        : '<i  class="fas fa-pause"></i> Pause';
    if (!isPaused) {
        lastTime = performance.now();
        if (isMusicEnabled) bgMusic.play();
        updateLoop();
    } else {
        bgMusic.pause();
    }
}

// Démarrer le jeu
function startGame() {
    const nameInput = document.getElementById("username").value.trim();
    if (nameInput) user.name = nameInput;

    grid = createGrid(COLS, ROWS);
    score = 0;
    lines = 0;
    level = 1;
    dropInterval = 1000;
    isGameOver = false;
    isPaused = false;
    heldPiece = null;
    canHold = true;

    updateScore();
    resetPiece();
    switchScreen("game-screen");

    if (isMusicEnabled) {
        bgMusic.currentTime = 0;
        bgMusic.play().catch((e) => console.log("Audio play failed"));
    }

    updateLoop();
}

// Réinitialiser le jeu
function resetGame() {
    switchScreen("start-screen");
}
