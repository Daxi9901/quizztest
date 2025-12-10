/* ======================================
   QUIZ ARENA – GAME ENGINE
====================================== */

const GameEngine = (() => {

  const state = {
    currentGame: 1,
    totalGames: 7,
    currentPlayer: 1,

    // poeni po igraču (ako kasnije dodaš PvP)
    scores: {
      1: 0,
      2: 0
    },

    // ✅ UKUPAN SCORE (suma svih igara)
    totalScore: 0,

    gameRunning: false
  };

  /* ==========================
     CORE
  ========================== */

  function startGame(gameNumber) {
    state.currentGame = gameNumber;
    state.gameRunning = true;

    console.log(`▶ START GAME ${gameNumber}`);
    Router.loadGame(gameNumber);
  }

function finish(result) {
  
  if (!state.gameRunning) return;

  state.gameRunning = false;

  const points = result?.points || 0;
  const winner = result?.winner || 1;

  // per-player score
  state.scores[winner] += points;

  // ✅ TOTAL SCORE
  state.totalScore += points;

  console.log("■ GAME FINISHED", result);
  console.log("TOTAL SCORE:", state.totalScore);

  // ✅ samo ako NIJE silent
  if (!result?.silent && typeof UIScreens?.showEndGame === "function") {
    UIScreens.showEndGame({
      ...result,
      totalScore: state.totalScore
    });
  }
}


  function nextGame() {
    if (state.currentGame >= state.totalGames) {
      endMatch();
      return;
    }

    startGame(state.currentGame + 1);
  }

  function endMatch() {
    console.log("🏁 MATCH FINISHED");

    // ✅ BEST SCORE
    const best = Number(localStorage.getItem("quizarena_best") || 0);
    if (state.totalScore > best) {
      localStorage.setItem("quizarena_best", state.totalScore);
    }

    UIScreens.showEndMatch({
      scores: state.scores,
      totalScore: state.totalScore,
      bestScore: Math.max(best, state.totalScore)
    });
  }

  function getState() {
    return JSON.parse(JSON.stringify(state));
  }

  function getTotalScore() {
    return state.totalScore;
  }

  /* ==========================
     PUBLIC API
  ========================== */
  return {
    startGame,
    finish,
    nextGame,
    endMatch,
    getState,
    getTotalScore
  };

  window.GameEngine = GameEngine;
console.log("ENGINE LOADED ✅", GameEngine);

/* ==========================
   DEV / TEST MODE
========================== */
const params = new URLSearchParams(window.location.search);
const testGame = params.get("game");

if (testGame === "2") {
  console.log("DEV MODE: Game2");
  Game2.init();
} else if (testGame === "2") {
  console.log("DEV MODE: Game2");
  Game2.init();
}

})();




