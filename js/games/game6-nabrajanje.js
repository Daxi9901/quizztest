const Game6 = (() => {

  let data = [];
  let category = "";
  let letter = "";

  let timer = 60;
  let timerInterval = null;

  let score = 0;
  const POINTS = 2;

  let usedWords = [];
  let gameEnded = false;

  const categories = [
    { name: "države", file: "data/game6_drzave.json" },
    { name: "gradovi", file: "data/game6_gradovi.json" },
    { name: "životinje", file: "data/game6_zivotinje.json" },
    { name: "predmeti", file: "data/game6_predmeti.json" }
  ];

  const letters = "abcdefghijklmnopqrstuvwxyz".split("");

  /* ===============================
     INIT
  =============================== */
  async function init() {
    stopTimer();

    score = 0;
    timer = 60;
    gameEnded = false;
    usedWords = [];

    const cat = categories[Math.floor(Math.random() * categories.length)];
    category = cat.name;
    letter = letters[Math.floor(Math.random() * letters.length)];

    const res = await fetch(cat.file);
    const raw = await res.json();
    data = raw.map(w => normalize(w));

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

      const t = document.getElementById("timer");
      if (t) t.textContent = timer;

      if (timer <= 0) endGame("VREME ISTEKLO");
    }, 1000);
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
    const totalScore = GameEngine.getTotalScore() + score;

screen.innerHTML = `
  <div class="home-panel">

    <div class="game-header">
      <div class="game-title">NABRAJANJE</div>
      <div class="game-hud">
        <span>⏱ <span id="timer">${timer}</span>s</span>
        <span>⭐ <span id="score">${score}</span></span>
      </div>
    </div>

    <div class="asoc-content">
      <div><strong>Kategorija:</strong> ${category.toUpperCase()}</div>
      <div>
        <strong>Slovo:</strong>
        <span class="highlight-letter">${letter.toUpperCase()}</span>
      </div>
    </div>

    <div class="game-footer">
      <input id="answerInput" placeholder="Upiši reč..." autocomplete="off" />
      <button class="neon-btn" id="submitBtn">DODAJ</button>
      <button class="neon-btn secondary" id="giveUpBtn">ODUSTANI</button>
    </div>

    <div class="asoc-total">
      Ukupan skor: <strong>${totalScore}</strong>
    </div>

    <div class="used-words-box">
      <div class="used-words-title">Pogođeno:</div>
      <div id="wordsList" class="used-words-list"></div>
    </div>

  </div>
`;


    document.getElementById("submitBtn").onclick = submit;
    document.getElementById("giveUpBtn").onclick = () => endGame("ODUSTAO");
    document.getElementById("answerInput").onkeydown = e => {
      if (e.key === "Enter") submit();
    };
  }

  /* ===============================
     GAME LOGIC
  =============================== */
  function submit() {
    if (gameEnded) return;

    const input = document.getElementById("answerInput");
    const word = normalize(input.value);
    input.value = "";

    // tiha validacija
    if (!word) return;
    if (!word.startsWith(letter)) return;
    if (!data.includes(word)) return;
    if (usedWords.includes(word)) return;

    usedWords.push(word);
    score += POINTS;

    // update score
    document.getElementById("score").textContent = score;
    document.querySelector(".asoc-total strong").textContent =
      GameEngine.getTotalScore() + score;

    // update lista
    document.getElementById("wordsList").innerHTML =
      usedWords.map(w => `<div class="used-word">${w}</div>`).join("");
  }

  /* ===============================
     NORMALIZE (BEZ KVAČICA)
  =============================== */
  function normalize(str) {
    return str
      .toLowerCase()
      .trim()
      .replace(/č|ć/g, "c")
      .replace(/š/g, "s")
      .replace(/đ/g, "d")
      .replace(/ž/g, "z")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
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
    const panel = document.querySelector(".game-panel");

    const info = document.createElement("div");
    info.className = "next-game-info";
    info.innerHTML = `
      Sledeća igra počinje za
      <strong><span id="nextTimer">${nextTime}</span>s</strong>
    `;
    panel.appendChild(info);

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
