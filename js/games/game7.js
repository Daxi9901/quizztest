// GAME 7 – Kreativna rečenica (single player)

const Game7 = (() => {

  let allWords = [];
  let currentWords = [];

  let timer = 120;
  let timerInterval = null;
  let gameEnded = false;

  let liveScore = 0;

  const WORDS_PER_ROUND = 25;
  const MAX_POINTS = 60;

  /* ===============================
     INIT
  =============================== */
  async function init() {
    clearInterval(timerInterval);
    gameEnded = false;
    timer = 120;
    liveScore = 0;

    const res = await fetch("data/kreativne_reci.json");
    allWords = await res.json();

    generateWords();
    render();
    startTimer();
  }

  /* ===============================
     TIMER
  =============================== */
  function startTimer() {
    updateTimer();
    timerInterval = setInterval(() => {
      timer--;
      updateTimer();
      if (timer <= 0) finishGame();
    }, 1000);
  }

  function updateTimer() {
    const el = document.getElementById("timer");
    if (el) el.textContent = timer;
  }

  /* ===============================
     WORD SET
  =============================== */
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function generateWords() {
    currentWords = shuffle([...allWords]).slice(0, WORDS_PER_ROUND);
  }

  /* ===============================
     SCORING (ANTI-SPAM)
  =============================== */
  function normalize(w) {
    return w.toLowerCase()
      .replace(/đ/g,"dj").replace(/š/g,"s")
      .replace(/ž/g,"z").replace(/č/g,"c").replace(/ć/g,"c");
  }

  function grade(text) {
    if (!text || text.length < 10) return 0;

    const tokens = text
      .split(/[^a-zA-ZčćšđžČĆŠĐŽ]+/)
      .map(normalize)
      .filter(Boolean);

    const unique = new Set(tokens);
    if (unique.size < 4) return 0;

    const given = new Set(currentWords.map(normalize));
    let used = 0;

    unique.forEach(w => {
      if (given.has(w)) used++;
    });

    let pts = used * 3 + unique.size;

    if (tokens.length > unique.size * 3) {
      pts -= 10;
    }

    return Math.max(0, Math.min(pts, MAX_POINTS));
  }

  /* ===============================
     RENDER
  =============================== */
  function render() {
    const screen = document.getElementById("screen");
    const totalScore = GameEngine.getTotalScore() + liveScore;

screen.innerHTML = `
  <div class="home-panel">

    <div class="game-header">
      <h2 class="game-title">KREATIVNA REČ</h2>

      <div class="game-hud">
        <span>⏱ <span id="timer">${timer}</span>s</span>
        <span>⭐ <span id="score">${liveScore}</span></span>
      </div>
    </div>

    <p class="kreativna-desc">
      Iskoristi što više <strong>različitih reči</strong> i napiši
      <strong>smislenu rečenicu</strong>.
    </p>

    <div class="words-box">
      ${currentWords.map(w => `
        <span class="word-pill">${w}</span>
      `).join("")}
    </div>

    <textarea
      id="sentence"
      class="kreativna-textarea"
      placeholder="Piši ovde..."
    ></textarea>

    <button id="sendBtn" class="neon-btn kreativna-btn">
      ZAVRŠI IGRU
    </button>

    <div class="asoc-total">
      Ukupan skor: <strong>${totalScore}</strong>
    </div>

  </div>
`;



    document.getElementById("sentence").addEventListener("input", onTyping);
    document.getElementById("sendBtn").onclick = finishGame;
  }

  function onTyping() {
    if (gameEnded) return;

    const text = document.getElementById("sentence").value;
    liveScore = grade(text);

    document.getElementById("score").textContent = liveScore;
    document.querySelector(".asoc-total strong").textContent =
      GameEngine.getTotalScore() + liveScore;
  }

  /* ===============================
     FINISH
  =============================== */
  function finishGame() {
    if (gameEnded) return;
    gameEnded = true;
    clearInterval(timerInterval);

    const ta = document.getElementById("sentence");
    if (ta) ta.disabled = true;

    const btn = document.getElementById("sendBtn");
    btn.disabled = true;
    btn.textContent = "IGRA ZAVRŠENA";

    GameEngine.finish({
      winner: 1,
      points: liveScore,
      reason: "KREATIVNA REČ",
      silent: true
    });

    const panel = document.querySelector(".kreativna-panel");

    const wrap = document.createElement("div");
    wrap.style.marginTop = "18px";
    wrap.style.textAlign = "center";

    wrap.innerHTML = `
      <button id="homeBtn" class="neon-btn">🏠 Početna strana</button>
    `;

    panel.appendChild(wrap);

    document.getElementById("homeBtn").onclick = () => {
      window.location.href = "index.html";
    };
  }

  return { init };
})();
