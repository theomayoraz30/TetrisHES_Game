// ============================================
// CONSTANTS.JS - Configuration du jeu Tetris
// ============================================

// Dimensions de la grille
const COLS = 10;
const ROWS = 20;
let BLOCK_SIZE = 40;

// Formes des pièces Tetris (matrices)
const SHAPES = [
    [],
    [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0],
    ], // T
    [
        [0, 2, 0, 0],
        [0, 2, 0, 0],
        [0, 2, 0, 0],
        [0, 2, 0, 0],
    ], // I
    [
        [0, 3, 3],
        [3, 3, 0],
        [0, 0, 0],
    ], // S
    [
        [4, 4, 0],
        [0, 4, 4],
        [0, 0, 0],
    ], // Z
    [
        [0, 0, 5],
        [5, 5, 5],
        [0, 0, 0],
    ], // L
    [
        [6, 6],
        [6, 6],
    ], // O
    [
        [7, 0, 0],
        [7, 7, 7],
        [0, 0, 0],
    ], // J
];

// Couleurs des pièces
const PIECE_COLORS = [
    null,
    "#a855f7", // T - Purple
    "#06b6d4", // I - Cyan
    "#22c55e", // S - Green
    "#ef4444", // Z - Red
    "#f97316", // L - Orange
    "#eab308", // O - Yellow
    "#3b82f6", // J - Blue
];

// Configuration des contrôles par défaut
let keyBindings = {
    left: "KeyA",
    right: "KeyD",
    rotate: "KeyW",
    down: "KeyS",
    drop: "Space",
    hold: "KeyH",
};

// Noms affichés des touches
let keyNames = {
    KeyA: "A",
    KeyD: "D",
    KeyW: "W",
    KeyS: "S",
    Space: "SPACE",
    KeyH: "H",
    ArrowLeft: "←",
    ArrowRight: "→",
    ArrowUp: "↑",
    ArrowDown: "↓",
};

// Configuration audio
const bgMusic = document.getElementById("bg-music");
const sfxGameOver = document.getElementById("sfx-gameover");
let isMusicEnabled = true;

// Données utilisateur
let user = {
    name: "Player",
    city: "Unknown",
    avatar: null,
};
