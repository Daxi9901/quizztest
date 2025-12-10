const Game1 = (() => {

  let allData = [];
  let dataQueue = [];
  let dataIndex = 0;

  let current = null;
  let clueIndex = 0;

  let timer = 60;
  let timerInterval = null;
  let nextGameInterval = null;

  let gameEnded = false;
  let roundScore = 0;

  const POINTS = [25, 20, 15, 10, 5];

  /* ===============================
       INIT
  =============================== */
  async function init() {
    clearAllIntervals();

    gameEnded = false;
    clueIndex = 0;
    roundScore = 0;
    timer = 60;

    // UČITAVANJE JSON - samo jednom
    if (allData.length === 0) {
      const res = await fetch("data/asocijacije.json");
      allData = await res.json();
      resetQueue();
    }

    current = getNextPuzzle();
    render();
    startMainTimer();
  }

  /* ===============================
       QUEUE SYSTEM
  =============================== */
  function resetQueue() {
    dataQueue = shuffle([...allData]);
    dataIndex = 0;
  }

  function getNextPuzzle() {
    if (dataIndex >= dataQueue.length) {
      resetQueue();
    }
    return dataQueue[dataIndex++];
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ===============================
       TIMER
  =============================== */
  function startMainTimer() {
    timerInterval = setInterval(() => {
      timer--;
      updateMainTimer();
      if (timer <= 0) endGame("VREME ISTEKLO", true);
    }, 1000);
  }

  function updateMainTimer() {
    const t = document.getElementById("timer");
    if (t) t.textContent = timer;
  }

  function clearAllIntervals() {
    clearInterval(timerInterval);
    clearInterval(nextGameInterval);
  }

  /* ===============================
       RENDER
  =============================== */
  function render(showNextTimer = false, nextTime = 0, showAnswer = false) {
    const screen = document.getElementById("screen");

    const cluesHtml = current.clues
      .slice(0, clueIndex + 1)
      .map((clue, i) => `
        <div class="asoc-single">
          <div class="asoc-number">${i + 1}</div>
          <div class="asoc-text">${clue}</div>
          <div class="asoc-score">${POINTS[i]}p</div>
        </div>
      `)
      .join("");

    const isLastClue = clueIndex >= current.clues.length - 1;

screen.innerHTML = `
  <div class="home-panel">

    <div class="game-header">
      <h2 class="game-title">ASOCIJACIJE</h2>
      <div class="game-hud">
        <span>⏱ <span id="timer">${timer}</span>s</span>
        <span>⭐ ${roundScore}</span>
      </div>
    </div>

    ${cluesHtml}

    <input
      id="answerInput"
      class="asoc-input"
      placeholder="Upiši asocijaciju..."
      ${gameEnded ? "disabled" : ""}
    />

    <div class="asoc-buttons">
      <button id="confirmBtn" class="neon-btn" ${gameEnded ? "disabled" : ""}>
        Potvrdi
      </button>
      <button id="nextBtn" class="neon-btn secondary" ${gameEnded ? "disabled" : ""}>
        ${isLastClue ? "Odustani" : "Dalje"}
      </button>
    </div>

    ${
      showAnswer
        ? `<div class="asoc-total answer-box">
             Tačan odgovor: <strong>${current.answer}</strong>
           </div>`
        : ""
    }

    ${
      showNextTimer
        ? `<div class="next-game-info">
             Sledeća igra počinje za
             <strong><span id="nextTimer">${nextTime}</span>s</strong>
           </div>`
        : ""
    }

    <div class="asoc-total">
      Ukupan skor: <strong>${GameEngine.getTotalScore()}</strong>
    </div>

  </div>
`;


    if (!gameEnded) {
      document.getElementById("confirmBtn").onclick = checkAnswer;
      document.getElementById("nextBtn").onclick = nextStep;
    }
  }

  /* ===============================
       ACTIONS
  =============================== */
  function nextStep() {
    if (gameEnded) return;

    if (clueIndex >= current.clues.length - 1) {
      endGame("ODUSTAO", true);
      return;
    }

    clueIndex++;
    render();
  }

  function checkAnswer() {
    if (gameEnded) return;

    const inputEl = document.getElementById("answerInput");
    const input = inputEl.value.trim().toLowerCase();
    if (!input) return;

    if (input === current.answer.toLowerCase()) {
      roundScore = POINTS[clueIndex];
      endGame("POGODJENO", false);
      return;
    }

    inputEl.value = "";

    if (clueIndex < current.clues.length - 1) {
      clueIndex++;
      render();
    }
  }

  /* ===============================
       END GAME
  =============================== */
  function endGame(reason, showAnswer) {
    if (gameEnded) return;
    gameEnded = true;

    clearAllIntervals();

    GameEngine.finish({
      winner: 1,
      points: roundScore,
      reason,
      silent: true
    });

    let nextTime = 5;

    render(true, nextTime, showAnswer);

    nextGameInterval = setInterval(() => {
      nextTime--;
      const el = document.getElementById("nextTimer");
      if (el) el.textContent = nextTime;

      if (nextTime <= 0) {
        clearInterval(nextGameInterval);
        GameEngine.nextGame();
      }
    }, 1000);
  }

  return { init };
})();
