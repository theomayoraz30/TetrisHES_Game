// =========================================================
// LEADERBOARD.JS - Gestion des scores et classement
// =========================================================

// Sauvegarder le score actuel
function saveScore() {
    const scores = JSON.parse(localStorage.getItem("tetris_scores")) || [];
    const newEntry = {
        name: user.name,
        city: user.city,
        score: score,
        avatar: user.avatar,
        date: new Date().toISOString(),
    };
    scores.push(newEntry);
    scores.sort((a, b) => b.score - a.score);
    scores.splice(5); // Garder seulement top 5
    localStorage.setItem("tetris_scores", JSON.stringify(scores));
}

// Charger et afficher le leaderboard
function loadLeaderboard() {
    // Charger dans l'écran game over
    const list = document.getElementById("leaderboard");
    if (list) {
        list.innerHTML = "";
    }

    // Charger dans l'écran de démarrage
    const startList = document.getElementById("start-leaderboard");
    const emptyMsg = document.getElementById("empty-leaderboard");

    const scores = JSON.parse(localStorage.getItem("tetris_scores")) || [];

    // Afficher/masquer le message vide
    if (startList) {
        startList.innerHTML = "";
        if (emptyMsg) {
            emptyMsg.style.display = scores.length === 0 ? "flex" : "none";
        }
    }

    scores.forEach((entry) => {
        const li = document.createElement("li");
        li.className = "leaderboard-item";
        const avatarSrc = entry.avatar || "ressources/images/default.jpg";
        li.innerHTML = `
                    <div class="player-info">
                        <img src="${avatarSrc}" class="player-avatar" onerror="this.src='ressources/images/default.jpg'"/>
                        <div class="player-details">
                            <span class="player-name">${entry.name}</span>
                            <span class="player-city">${entry.city}</span>
                        </div>
                    </div>
                    <span class="player-score">${entry.score}</span>
                `;

        // Ajouter à l'écran game over si existe
        if (list) {
            const liClone = li.cloneNode(true);
            list.appendChild(liClone);
        }

        // Ajouter à l'écran de démarrage si existe
        if (startList) {
            startList.appendChild(li);
        }
    });
}
