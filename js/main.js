// =========================================================
// MAIN.JS - Point d'entrée et initialisation du jeu
// =========================================================

// Initialisation au chargement du DOM
document.addEventListener("DOMContentLoaded", () => {
    // Récupérer les références des canvas
    canvas = document.getElementById("game-canvas");
    ctx = canvas.getContext("2d");
    nextCanvas = document.getElementById("next-canvas");
    nextCtx = nextCanvas.getContext("2d");
    holdCanvas = document.getElementById("hold-canvas");
    holdCtx = holdCanvas.getContext("2d");

    // Calculer la taille des blocs
    BLOCK_SIZE = canvas.width / COLS;

    // Initialiser le volume audio
    bgMusic.volume = 0.3;

    // Charger les paramètres, configurer les listeners, etc.
    loadSettings();
    setupEventListeners();
    detectLocation();
    loadLeaderboard();
});
