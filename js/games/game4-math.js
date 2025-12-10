const Game4 = (() => {

  let data = [];
  let current = null;

  let globalIndex = 0;
  let timer = 60;
  let timerInterval = null;
  let gameEnded = false;

  let score = 0;
  const POINTS_PER_TASK = 5;

  /* ===============================
     INIT
  =============================== */
  async function init() {
    stopTimer();

    gameEnded = false;
    timer = 60;
    score = 0;

    const res = await fetch("data/matematika.json");
    data = await res.json();

    let idx = Number(localStorage.getItem("mathIndex") || 0);
    if (idx >= data.length) idx = 0;

    globalIndex = idx;
    current = data[globalIndex];

    localStorage.setItem("mathIndex", globalIndex);

    render();
    startTimer();
  }

  /* ===============================
     TIMER
  =============================== */
  function startTimer() {
    stopTimer();

    timerInterval = setInterval(() => {
      timer--;
      updateTimer();

      if (timer <= 0) {
        endGame("VREME ISTEKLO");
      }
    }, 1000);
  }

  function updateTimer() {
    const el = document.getElementById("timer");
    if (el) el.textContent = timer;
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  /* ===============================
     RENDER
  =============================== */
  function render() {
    if (gameEnded) return;

    const screen = document.getElementById("screen");

    // ✅ live total score
    const totalScore = GameEngine.getTotalScore() + score;

screen.innerHTML = `
  <div class="home-panel">

    <div class="game-header">
      <div class="game-title">Matematika</div>
      <div class="game-hud">
        <span>⏱ <span id="timer">${timer}</span>s</span>
        <span>⭐ <span id="score">${score}</span></span>
      </div>
    </div>

    <div class="matematika-task">
      <div>ZADATAK</div>
      <strong>${current.q}</strong>
    </div>

    <input
      id="answerInput"
      class="matematika-input"
      placeholder="Unesi rezultat"
      inputmode="numeric"
      autocomplete="off"
    />

    <div class="matematika-feedback" id="feedback"></div>

    <div class="matematika-buttons">
      <button class="matematika-btn" id="submitBtn">POTVRDI</button>
      <button class="matematika-btn danger" id="giveUpBtn">ODUSTANI</button>
    </div>

    <div class="asoc-total">
      Ukupan skor: <strong>${totalScore}</strong>
    </div>

  </div>
`;


    document.getElementById("submitBtn").onclick = checkAnswer;
    document.getElementById("giveUpBtn").onclick = () => {
      if (!gameEnded) endGame("ODUSTAO");
    };
  }

  /* ===============================
     FEEDBACK
  =============================== */
  function showFeedback(text, ok) {
    const fb = document.getElementById("feedback");
    if (!fb) return;

    fb.textContent = text;
    fb.style.color = ok ? "lime" : "#ff5555";
  }

  function loadNextQuestion() {
    if (gameEnded) return;

    globalIndex++;
    if (globalIndex >= data.length) globalIndex = 0;

    localStorage.setItem("mathIndex", globalIndex);
    current = data[globalIndex];
    render();
  }

  /* ===============================
     CHECK ANSWER
  =============================== */
  function checkAnswer() {
    if (gameEnded) return;

    const input = document.getElementById("answerInput");
    const raw = input.value.trim();
    if (!raw) return;

    input.value = "";

    const userVal = Number(raw);
    if (Number.isNaN(userVal)) {
      showFeedback("Netačan odgovor", false);
      return;
    }

    if (userVal === Number(current.a)) {
      score += POINTS_PER_TASK;
      document.getElementById("score").textContent = score;
      showFeedback("Tačan odgovor!", true);

      setTimeout(loadNextQuestion, 400);
    } else {
      showFeedback("Netačan odgovor", false);
    }
  }

  /* ===============================
     END GAME (COUNTDOWN ONLY)
  =============================== */
function endGame(reason) {
  if (gameEnded) return;
  gameEnded = true;

  stopTimer();

  // prijavi poene engine-u
  GameEngine.finish({
    winner: 1,
    points: score,
    reason,
    silent: true
  });

  let nextTime = 5;

  const panel = document.querySelector(".home-panel"); // ✅ ispravno
  if (panel) {
    const info = document.createElement("div");
    info.className = "next-game-info";
    info.innerHTML = `
      Sledeća igra počinje za
      <strong><span id="nextTimer">${nextTime}</span>s</strong>
    `;
    panel.appendChild(info);
  }

  const interval = setInterval(() => {
    nextTime--;
    const el = document.getElementById("nextTimer");
    if (el) el.textContent = nextTime;

    if (nextTime <= 0) {
      clearInterval(interval);
      GameEngine.nextGame();
    }
  }, 1000);
}

  return { init };
})();
