const Game3 = (() => {

  let allData = [];      // 🔹 sva pitanja iz JSON-a
  let dataQueue = [];   // 🔹 shuffle-ovani red
  let dataIndex = 0;    // 🔹 pozicija u redu

  let current = null;

  let currentIndex = 0; // ✅ pitanje X / 10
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

    currentIndex = 0;
    score = 0;
    gameEnded = false;
    timer = 60;

    // ✅ učitaj JSON samo jednom
    if (allData.length === 0) {
      const res = await fetch("data/jezici.json");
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
      resetQueue(); // ✅ sve potrošeno → novi shuffle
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
      if (timer <= 0) endGame("VREME ISTEKLO");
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
    const screen = document.getElementById("screen");
    const options = generateOptions(current);
    const totalScore = GameEngine.getTotalScore() + score;

screen.innerHTML = `
  <div class="home-panel">

    <div class="game-header">
      <div class="game-title">Strane Reči</div>
      <div class="game-hud">
        <span>⏱ <span id="timer">${timer}</span>s</span>
        <span>⭐ <span id="score">${score}</span></span>
      </div>
    </div>

    <div class="jezici-box">
      <div class="jezici-label">JEZIK</div>
      <div class="jezici-word">${current.lang}</div>

      <div class="jezici-label" style="margin-top:10px;">REČ</div>
      <div class="jezici-word">${current.word}</div>
    </div>

    <div class="jezici-answers">
      ${options.map(o => `
        <button class="jezici-btn" data-answer="${o}">
          ${o}
        </button>
      `).join("")}
    </div>

    <div class="asoc-total">
      Pitanje ${currentIndex + 1} / ${TOTAL_QUESTIONS}
    </div>

    <div class="asoc-total">
      Ukupan skor: <strong>${totalScore}</strong>
    </div>

  </div>
`;


    document.querySelectorAll(".jezici-btn").forEach(btn => {
      btn.onclick = () => checkAnswer(btn);
    });
  }

  /* ===============================
     OPTIONS
  =============================== */
  function generateOptions(item) {
    const set = new Set();
    set.add(item.meaning);

    while (set.size < 4) {
      set.add(allData[Math.floor(Math.random() * allData.length)].meaning);
    }

    return [...set].sort(() => Math.random() - 0.5);
  }

  /* ===============================
     CHECK ANSWER
  =============================== */
  function checkAnswer(btn) {
    if (gameEnded) return;

    const user = btn.dataset.answer;
    const correct = current.meaning;

    document.querySelectorAll(".jezici-btn").forEach(b => {
      b.classList.add("disabled");
      if (b.dataset.answer === correct) b.classList.add("correct");
    });

    if (user !== correct) {
      btn.classList.add("wrong");
    } else {
      score += POINTS_PER_CORRECT;
    }

    currentIndex++;
    setTimeout(loadNext, 800);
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

    const panel = document.querySelector(".jezici-panel");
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
