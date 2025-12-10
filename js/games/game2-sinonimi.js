const Game2 = (() => {
  let allData = [];      // ✅ sva pitanja
  let dataQueue = [];   // ✅ shuffle-ovan red
  let dataIndex = 0;    // ✅ pokazivač u redu

  let questions = [];

  let index = 0;
  let timer = 60;
  let timerInterval = null;
  let nextGameInterval = null;

  let score = 0;
  let answered = false;
  let gameEnded = false;

  const TOTAL_QUESTIONS = 10;
  const POINTS_PER_CORRECT = 2;

  /* ===============================
     INIT
  =============================== */
  async function init() {
    stopAllTimers();

    gameEnded = false;
    answered = false;
    score = 0;
    index = 0;
    timer = 60;

    // ✅ učitaj sva pitanja jednom
    if (allData.length === 0) {
      const res = await fetch("data/sinonimi.json");
      allData = await res.json();
      resetQueue();
    }

    // ✅ uzmi sledećih 10 iz reda
    questions = [];
    for (let i = 0; i < TOTAL_QUESTIONS; i++) {
      questions.push(getNextQuestion());
    }

    render();
    startGameTimer();
  }

  /* ===============================
     QUEUE LOGIC
  =============================== */
  function resetQueue() {
    dataQueue = shuffle([...allData]);
    dataIndex = 0;
  }

  function getNextQuestion() {
    if (dataIndex >= dataQueue.length) {
      resetQueue(); // ✅ kad se potroše → novi krug
    }
    return dataQueue[dataIndex++];
  }

  /* ===============================
     TIMER
  =============================== */
  function startGameTimer() {
    stopGameTimer();
    timerInterval = setInterval(() => {
      timer--;
      updateGameTimer();
      if (timer <= 0) endGame("VREME ISTEKLO");
    }, 1000);
  }

  function stopGameTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateGameTimer() {
    const el = document.getElementById("timer");
    if (el) el.textContent = timer;
  }

  function stopAllTimers() {
    stopGameTimer();
    if (nextGameInterval) {
      clearInterval(nextGameInterval);
      nextGameInterval = null;
    }
  }

  /* ===============================
     RENDER
  =============================== */
  function render(showNextTimer = false, nextTime = 0) {
    if (gameEnded && !showNextTimer) return;

    const q = questions[index];
    const isLast = index === TOTAL_QUESTIONS - 1;
    const screen = document.getElementById("screen");
    const totalScore = GameEngine.getTotalScore() + score;
    const questionNum = index + 1;

screen.innerHTML = `
  <div class="home-panel">

    <div class="game-header">
      <div class="game-title">Sinonimi i Antonimi</div>
      <div class="game-hud">
        <span>⏱ <span id="timer">${timer}</span>s</span>
        <span>⭐ <span id="score">${score}</span></span>
      </div>
    </div>

    <div class="sin-question">${q.q}</div>

    <div id="feedback" class="sin-feedback"></div>

    <input
      id="answerInput"
      class="sin-input"
      placeholder="Upiši odgovor"
      autocomplete="off"
      ${answered || gameEnded ? "disabled" : ""}
    />

    <div class="game-footer">
      <button
        id="submitBtn"
        class="neon-btn"
        ${answered || gameEnded ? "disabled" : ""}
      >
        POTVRDI
      </button>

      <button id="nextBtn" class="neon-btn secondary">
        ${isLast ? "ODUSTANI" : "DALJE"}
      </button>
    </div>

    ${
      answered
        ? `<div class="answer-box asoc-total">
             Tačan odgovor: <strong>${q.a}</strong>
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
      Pitanje <strong>${questionNum} / ${TOTAL_QUESTIONS}</strong>
    </div>

    <div class="asoc-total">
      Ukupan skor: <strong>${totalScore}</strong>
    </div>

  </div>
`;


    if (!gameEnded) {
      document.getElementById("submitBtn").onclick = checkAnswer;
      document.getElementById("nextBtn").onclick = nextQuestion;
    }
  }

  /* ===============================
     GAME LOGIC
  =============================== */
  function checkAnswer() {
    if (gameEnded || answered) return;

    const input = document.getElementById("answerInput");
    if (!input) return;

    const user = input.value.trim().toLowerCase();
    const correct = questions[index].a.toLowerCase();
    if (!user) return;

    input.value = "";

    if (user === correct) {
      score += POINTS_PER_CORRECT;
      const scoreEl = document.getElementById("score");
      if (scoreEl) scoreEl.textContent = score;
    }

    answered = true;
    render();
  }

  function nextQuestion() {
    if (gameEnded) return;

    if (index >= TOTAL_QUESTIONS - 1) {
      endGame("ZAVRŠENO");
      return;
    }

    index++;
    answered = false;
    render();
  }

  /* ===============================
     END GAME
  =============================== */
  function endGame(reason) {
    if (gameEnded) return;
    gameEnded = true;

    stopAllTimers();

    GameEngine.finish({
      winner: 1,
      points: score,
      reason,
      silent: true
    });

    let nextTime = 5;
    render(true, nextTime);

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

  /* ===============================
     UTIL
  =============================== */
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  return { init };
})();
