const UIScreens = (() => {

  function showEndGame(data) {
    const screen = document.getElementById("screen");

    screen.innerHTML = `
      <h2>Game Finished</h2>
      <p>${data?.reason || ""}</p>
      <button id="nextGameBtn">Next Game</button>
    `;

    document
      .getElementById("nextGameBtn")
      .onclick = () => GameEngine.nextGame();
  }

  function showEndMatch(data) {
    const screen = document.getElementById("screen");

    screen.innerHTML = `
      <h1>MATCH FINISHED</h1>
      <p>Player 1: ${data.scores[1]}</p>
      <p>Player 2: ${data.scores[2]}</p>
    `;
  }

  return {
    showEndGame,
    showEndMatch
  };

})();

function showHighScore() {
  const best = localStorage.getItem("quizarena_best") || 0;

  document.getElementById("screen").innerHTML = `
    <h2>HIGH SCORE</h2>
    <p>${best}</p>
    <button onclick="HomeScreen.show()">Back</button>
  `;
}

function showRankList() {
  const ranks = JSON.parse(localStorage.getItem("quizarena_ranks")) || [];

  let html = "<h2>RANK LIST</h2><ul>";
  ranks.forEach(r => {
    html += `<li>${r.name} – ${r.score}</li>`;
  });
  html += "</ul><button onclick='HomeScreen.show()'>Back</button>";

  document.getElementById("screen").innerHTML = html;
}


