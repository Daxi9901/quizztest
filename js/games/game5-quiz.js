const Game5 = (() => {

  let allData = [];      // 🔹 sva pitanja iz JSON-a
  let dataQueue = [];   // 🔹 shuffle-ovan red
  let dataIndex = 0;    // 🔹 pozicija u redu

  let current = null;
  let currentIndex = 0;

  let timer = 60;
  let timerInterval = null;

  let score = 0;
  let gameEnded = false;

  const TOTAL_QUESTIONS = 10;
  const POINTS_PER_CORRECT = 2;

  /* ===============================
     INIT
  =============================== */
  async function init() {
    stopTimer();

    score = 0;
    currentIndex = 0;
    timer = 60;
    gameEnded = false;

    // ✅ JSON se učitava samo jednom
    if (allData.length === 0) {
      const res = await fetch("data/game5.json");
      allData = await res.json();
      resetQueue();
    }

    startTimer();
    loadNext();
  }

  /* ===============================
     QUEUE SYSTEM
  =============================== */
  function resetQueue() {
    dataQueue = shuffle([...allData]);
    dataIndex = 0;
  }

  function getNextQuestion() {
    if (dataIndex >= dataQueue.length) {
      resetQueue(); // ✅ potrošena sva pitanja → novi shuffle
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
     LOAD QUESTION
  =============================== */
  function loadNext() {
    if (currentIndex >= TOTAL_QUESTIONS) {
      endGame("ZAVRŠENO");
      return;
    }

    current = getNextQuestion();
    render();
  }

  /* ===============================
     RENDER
  =============================== */
  function render() {
    if (gameEnded) return;

    const screen = document.getElementById("screen");
    const totalScore = GameEngine.getTotalScore() + score;

screen.innerHTML = `
  <div class="home-panel">

    <div class="home-header">
      <div class="game-title">Opšte Znanje</div>
      <div class="game-hud">
        <span>⏱ <span id="timer">${timer}</span>s</span>
        <span>⭐ <span id="score">${score}</span></span>
      </div>
    </div>

    <div class="opste-question">
      ${current.question}
    </div>

    <div class="opste-answers">
      ${current.options.map((opt, i) => `
        <button class="opste-btn" data-i="${i}">
          ${opt}
        </button>
      `).join("")}
    </div>

    <div class="opste-footer">
      Pitanje ${currentIndex + 1} / ${TOTAL_QUESTIONS}
    </div>

    <div class="asoc-total">
      Ukupan skor: <strong>${totalScore}</strong>
    </div>

  </div>
`;


    document.querySelectorAll(".opste-btn").forEach(btn => {
      btn.onclick = () => checkAnswer(btn);
    });
  }

  /* ===============================
     CHECK ANSWER
  =============================== */
  function checkAnswer(btn) {
    if (gameEnded) return;

    const index = Number(btn.dataset.i);
    const correct = current.correct;

    document.querySelectorAll(".opste-btn").forEach(b => {
      b.disabled = true;
      if (Number(b.dataset.i) === correct) {
        b.classList.add("correct");
      }
    });

    if (index === correct) {
      score += POINTS_PER_CORRECT;
      document.getElementById("score").textContent = score;
    } else {
      btn.classList.add("wrong");
    }

    currentIndex++;
    setTimeout(loadNext, 700);
  }

  /* ===============================
     END GAME
  =============================== */
  function endGame(reason) {
    if (gameEnded) return;
    gameEnded = true;

    stopTimer();

    GameEngine.finish({
      winner: 1,
      points: score,
      reason,
      silent: true
    });

    let nextTime = 5;

    const panel = document.querySelector(".opste-panel");
    if (panel) {
      const info = document.createElement("div");
      info.className = "next-game-info";
      info.innerHTML = `
        Sledeća igra počinje za
        <strong><span id="nextTimer">${nextTime}</span>s</strong>
      `;
      panel.appendChild(info);
    }

    const countdown = setInterval(() => {
      nextTime--;
      const el = document.getElementById("nextTimer");
      if (el) el.textContent = nextTime;

      if (nextTime <= 0) {
        clearInterval(countdown);
        GameEngine.nextGame();
      }
    }, 1000);
  }

  return { init };
})();
