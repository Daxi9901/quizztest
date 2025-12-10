// js/ui/home.js

const HomeScreen = (() => {

  function show() {
    const screen = document.getElementById("screen");

    screen.innerHTML = `
      <div class="home-wrapper">
        <div class="home-panel">

          <h1 class="home-title">QUIZ ARENA</h1>

          <div class="home-buttons">
            <button id="startBtn" class="neon-btn">Start Game</button>
            <button id="scoreBtn" class="neon-btn">High Score</button>
            <button id="connectBtn" class="neon-btn">Connect</button>
            <button id="rankBtn" class="neon-btn">Rang Lista</button>
          </div>

        </div>
      </div>
    `;

    document.getElementById("startBtn").onclick = () => {
      GameEngine.startGame(1);
    };

    document.getElementById("scoreBtn").onclick = () => {
      UIScreens.showHighScore();
    };

    document.getElementById("rankBtn").onclick = () => {
      UIScreens.showRankList();
    };
  }

  return {
    show
  };

})();