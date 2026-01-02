// =========================================================
// UI-MANAGER.JS - Gestion de l'interface utilisateur
// =========================================================

// Gérer les transitions d'écrans
function switchScreen(screenId) {
    document
        .querySelectorAll(".screen")
        .forEach((s) => s.classList.remove("active"));
    document.getElementById(screenId).classList.add("active");

    // Gérer la visibilité du conteneur de démarrage
    const startRulesContainer = document.querySelector(".start-rules-container");
    if (startRulesContainer) {
        if (screenId === "start-screen") {
            startRulesContainer.style.display = "grid";
        } else {
            startRulesContainer.style.display = "none";
        }
    }
}

// Charger les paramètres sauvegardés
function loadSettings() {
    const savedControls = localStorage.getItem("tetris_controls");
    if (savedControls) keyBindings = JSON.parse(savedControls);

    const savedTheme = localStorage.getItem("tetris_theme");
    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
        document.getElementById("theme-toggle").checked = true;
    }

    updateSettingsUI();
}

// Mettre à jour l'affichage des contrôles
function updateSettingsUI() {
    document.querySelectorAll(".key-btn").forEach((btn) => {
        const action = btn.dataset.action;
        const code = keyBindings[action];
        if (code) {
            btn.textContent = keyNames[code] || code.replace("Key", "");
        }
    });
}

// Gérer l'upload de photo de profil
function handleProfileImage(file) {
    if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
            user.avatar = e.target.result;
            document.getElementById("profile-preview").src = user.avatar;
            document.getElementById("profile-drop-zone").classList.add("has-image");
        };
        reader.readAsDataURL(file);
    }
}

// Détecter la géolocalisation
function detectLocation() {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
                    );
                    const data = await response.json();
                    user.city = data.address.city || data.address.town || "Localisé";
                    document.getElementById("location-display").textContent = user.city;
                } catch (e) {
                    console.log("Location detection failed:", e);
                    user.city = "Unknown";
                    document.getElementById("location-display").textContent = "Non détecté";
                }
            },
            (error) => {
                console.log("Geolocation permission denied:", error);
                user.city = "Unknown";
                document.getElementById("location-display").textContent = "Non autorisé";
            },
            { timeout: 5000, maximumAge: 0 }
        );
    } else {
        user.city = "Unknown";
        document.getElementById("location-display").textContent = "Non disponible";
    }
}

// Ouvrir le modal des paramètres
function openSettings() {
    document.getElementById("settings-modal").classList.add("active");
}

// Fermer le modal des paramètres
function closeSettings() {
    document.getElementById("settings-modal").classList.remove("active");
    localStorage.setItem("tetris_controls", JSON.stringify(keyBindings));
}

// Commencer la reconfiguration d'une touche
function startKeyBinding(btn) {
    btn.textContent = "...";
    btn.classList.add("listening");

    const handler = (e) => {
        e.preventDefault();
        const code = e.code;
        const action = btn.dataset.action;

        for (let key in keyBindings) {
            if (keyBindings[key] === code && key !== action) {
                alert(`Touche déjà utilisée pour ${key}`);
                btn.textContent = keyNames[keyBindings[action]] || keyBindings[action];
                btn.classList.remove("listening");
                document.removeEventListener("keydown", handler);
                return;
            }
        }

        keyBindings[action] = code;
        keyNames[code] = e.key.toUpperCase();

        updateSettingsUI();
        btn.classList.remove("listening");
        document.removeEventListener("keydown", handler);
    };

    document.addEventListener("keydown", handler);
}

// Configurer tous les event listeners
function setupEventListeners() {
    // Upload photo de profil
    const dropZone = document.getElementById("profile-drop-zone");
    const fileInput = document.getElementById("profile-input");

    dropZone.addEventListener("click", () => fileInput.click());
    dropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZone.style.borderColor = "var(--accent-color)";
    });
    dropZone.addEventListener("dragleave", () => {
        dropZone.style.borderColor = "var(--border-color)";
    });
    dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.style.borderColor = "var(--border-color)";
        if (e.dataTransfer.files.length)
            handleProfileImage(e.dataTransfer.files[0]);
    });
    fileInput.addEventListener("change", (e) => {
        if (fileInput.files.length) handleProfileImage(fileInput.files[0]);
    });

    // Boutons
    document.getElementById("start-btn").addEventListener("click", startGame);
    document.getElementById("pause-btn").addEventListener("click", togglePause);
    document.getElementById("replay-btn").addEventListener("click", resetGame);

    // Paramètres
    document
        .getElementById("settings-btn")
        .addEventListener("click", openSettings);
    document.getElementById("game-settings-btn").addEventListener("click", () => {
        if (!isPaused && !isGameOver) togglePause();
        openSettings();
    });
    document
        .getElementById("close-settings-btn")
        .addEventListener("click", closeSettings);

    document.querySelectorAll(".key-btn").forEach((btn) => {
        btn.addEventListener("click", () => startKeyBinding(btn));
    });

    // Toggles des paramètres
    document.getElementById("theme-toggle").addEventListener("change", (e) => {
        if (e.target.checked) {
            document.body.classList.add("light-mode");
            localStorage.setItem("tetris_theme", "light");
        } else {
            document.body.classList.remove("light-mode");
            localStorage.setItem("tetris_theme", "dark");
        }
    });

    document.getElementById("music-toggle").addEventListener("change", (e) => {
        isMusicEnabled = e.target.checked;
        if (
            isMusicEnabled &&
            !isGameOver &&
            document.getElementById("game-screen").classList.contains("active") &&
            !isPaused
        ) {
            bgMusic.play();
        } else {
            bgMusic.pause();
        }
    });

    document.getElementById("volume-slider").addEventListener("input", (e) => {
        bgMusic.volume = e.target.value;
    });

    // Contrôles clavier
    document.addEventListener("keydown", handleInput);

    // Contrôles souris
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mousedown", handleMouseClick);
}

// Gestion des entrées clavier
function handleInput(event) {
    if (isGameOver || (isPaused && event.code !== "KeyP")) return;

    const code = event.code;

    if (code === keyBindings.left) playerMove(-1);
    else if (code === keyBindings.right) playerMove(1);
    else if (code === keyBindings.down) playerDrop();
    else if (code === keyBindings.rotate) playerRotate();
    else if (code === keyBindings.hold) playerHold();
    else if (code === keyBindings.drop) {
        if (!piece) return;
        while (!collide(grid, piece)) piece.pos.y++;
        piece.pos.y--;
        merge(grid, piece);
        arenaSweep();
        resetPiece();
        dropCounter = 0;
    }
}

// Contrôle souris - mouvement
function handleMouseMove(e) {
    if (isGameOver || isPaused || !piece) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;

    // Calculer la colonne selon la position de la souris
    const col = Math.floor(x / BLOCK_SIZE);

    // Centrer la pièce sur la souris
    const pieceWidth = piece.matrix[0].length;
    let newX = col - Math.floor(pieceWidth / 2);

    // Limiter aux bordures
    if (newX < 0) newX = 0;
    if (newX + pieceWidth > COLS) newX = COLS - pieceWidth;

    // Mettre à jour uniquement si pas de collision
    const oldX = piece.pos.x;
    piece.pos.x = newX;
    if (collide(grid, piece)) {
        piece.pos.x = oldX; // Annuler si collision
    }
}

// Contrôle souris - clic (hard drop)
function handleMouseClick(e) {
    if (isGameOver || isPaused || !piece) return;

    // Hard Drop au clic
    while (!collide(grid, piece)) piece.pos.y++;
    piece.pos.y--;
    merge(grid, piece);
    arenaSweep();
    resetPiece();
    dropCounter = 0;
}
