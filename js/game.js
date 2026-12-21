/* game.js: Guess the Movie (moved out of game.html). Member 3. */
/* XHTML 1.0 Strict has no canvas tag, so the script creates it. */
(function () {
  var canvas = document.createElement('canvas');
  canvas.id = 'canvas';
  canvas.width = 800;
  canvas.height = 600;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Pixelated movie image to guess');
  var frame = document.getElementById('gameFrame');
  frame.insertBefore(canvas, frame.firstChild);
  var guess = document.getElementById('guess');
  guess.required = true;
  guess.placeholder = 'Type the movie title...';
})();

(function () {
  var MOVIES = [
    { title: "Spider-Man: No Way Home", src: "assets/images/spiderman.jpg", alias: ["spiderman no way home", "spiderman", "no way home"] },
    { title: "Avengers: Age of Ultron", src: "assets/images/avengers-ultron.jpg", alias: ["avengers age of ultron", "age of ultron"] },
    { title: "Aquaman", src: "assets/images/aquaman.jpg", alias: [] },
    { title: "Harry Potter and the Philosopher's Stone", src: "assets/images/harry-potter.jpg", alias: ["harry potter", "harry potter and the sorcerers stone", "philosophers stone"] },
    { title: "La La Land", src: "assets/images/la-la-land.jpg", alias: [] },
    { title: "Asal Eswed", src: "assets/images/asal-eswed.jpg", alias: ["asal aswad", "عسل اسود"] },
    { title: "The Blue Elephant", src: "assets/images/blue-elephant.jpg", alias: ["blue elephant", "الفيل الازرق"] },
    { title: "Gaalatny Mogriman", src: "assets/images/gaalatny-mogriman.jpg", alias: ["galatny mogriman", "جعلتني مجرما"] }
  ];
  var CELLS = [8, 12, 18, 28, 48, 90, 0];   // 0 = full resolution
  var ROUNDS = 5, MAX_LIVES = 5, MAX_HINTS = 2;

  var canvas = document.getElementById("canvas"), ctx = canvas.getContext("2d");
  var $ = function (id) { return document.getElementById(id); };
  var state, img;

  function norm(s) {
    return s.toLowerCase()
      .replace(/[\u064B-\u065F]/g, "")
      .replace(/[\u0623\u0625\u0622]/g, "\u0627")
      .replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647")
      .replace(/[^a-z0-9\u0600-\u06FF ]/g, "")
      .replace(/^the /, "").replace(/\s+/g, " ").trim();
  }
  function accepted(m) { return [m.title].concat(m.alias).map(norm); }

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function renderHearts() {
    var h = $("hearts"); h.innerHTML = "";
    for (var i = 0; i < MAX_LIVES; i++) {
      var im = document.createElement("img");
      im.src = "assets/images/heart.png"; im.alt = "";
      if (i >= state.lives) im.className = "lost";
      h.appendChild(im);
    }
    h.setAttribute("aria-label", state.lives + " lives left");
  }

  function draw() {
    var cw = canvas.width, ch = canvas.height;
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, cw, ch);
    if (!img || !img.complete) return;
    var s = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
    var w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
    var x = Math.round((cw - w) / 2), y = Math.round((ch - h) / 2);
    var cells = CELLS[state.level];
    if (!cells || state.revealed) {
      ctx.imageSmoothingEnabled = true; ctx.drawImage(img, x, y, w, h);
    } else {
      var sw = cells, sh = Math.max(1, Math.round(cells * h / w));
      var off = document.createElement("canvas"); off.width = sw; off.height = sh;
      off.getContext("2d").drawImage(img, 0, 0, sw, sh);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(off, x, y, w, h);
    }
  }

  function renderLevel() {
    var n = state.level + 1, max = CELLS.length;
    $("levelFill").style.width = (n / max * 100) + "%";
    $("levelText").textContent = n + " / " + max;
    $("levelTrack").setAttribute("aria-valuenow", n);
    $("reduceBtn").disabled = state.level >= max - 1 || state.over || state.revealed;
  }

  function setFeedback(msg, cls) { var f = $("feedback"); f.textContent = msg; f.className = "feedback" + (cls ? " " + cls : ""); }

  function hintText(m) {
    var words = m.title.split(" ");
    if (state.hints === 1) return "Title has " + words.length + " word" + (words.length > 1 ? "s" : "") + " and starts with <b>" + m.title.charAt(0).toUpperCase() + "</b>.";
    var pattern = words.map(function (w) { return w.charAt(0) + w.slice(1).replace(/[A-Za-z]/g, "_"); }).join("&nbsp;&nbsp;");
    return "Pattern: <b>" + pattern + "</b>";
  }

  function loadRound() {
    var m = state.queue[state.round - 1];
    state.level = 0; state.hints = 0; state.wrong = 0; state.reduces = 0; state.revealed = false;
    $("round").textContent = state.round; $("hintBox").innerHTML = ""; setFeedback("");
    $("hintBtn").disabled = false; $("guess").value = ""; $("guess").disabled = false; if (state.round > 1) $("guess").focus({ preventScroll: true });
    img = new Image(); img.onload = draw; img.src = m.src; renderLevel(); draw();
  }

  function endGame(win, text) {
    state.over = true;
    $("overTitle").textContent = win ? "You finished!" : "Game over";
    $("overText").textContent = text;
    $("gameOver").classList.add("show");
    $("reduceBtn").disabled = true; $("hintBtn").disabled = true; $("guess").disabled = true;
    $("playAgain").focus();
  }

  function start() {
    state = { queue: shuffle(MOVIES).slice(0, ROUNDS), round: 1, score: 0, lives: MAX_LIVES, over: false };
    $("total").textContent = ROUNDS; $("score").textContent = 0;
    $("gameOver").classList.remove("show");
    renderHearts(); loadRound();
  }

  $("reduceBtn").addEventListener("click", function () {
    if (state.level < CELLS.length - 1) { state.level++; state.reduces++; renderLevel(); draw(); }
  });

  $("hintBtn").addEventListener("click", function () {
    if (state.hints >= MAX_HINTS) return;
    state.hints++;
    $("hintBox").innerHTML = hintText(state.queue[state.round - 1]);
    if (state.hints >= MAX_HINTS) $("hintBtn").disabled = true;
  });

  $("guessForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (state.over || state.revealed) return;
    var g = norm($("guess").value); if (!g) return;
    var m = state.queue[state.round - 1];
    if (accepted(m).indexOf(g) !== -1) {
      var pts = Math.max(10, 100 - state.reduces * 12 - state.hints * 10 - state.wrong * 15);
      state.score += pts; $("score").textContent = state.score;
      state.revealed = true; draw(); renderLevel();
      $("hintBtn").disabled = true;
      setFeedback("Correct: " + m.title + " (+" + pts + ")", "ok");
      if (state.round >= ROUNDS) { setTimeout(function () { endGame(true, "Final score: " + state.score + " / " + ROUNDS * 100); }, 1400); }
      else { state.round++; setTimeout(loadRound, 1600); }
    } else {
      state.wrong++; state.lives--; renderHearts();
      $("guess").select();
      if (state.lives <= 0) {
        state.revealed = true; draw();
        setFeedback("");
        endGame(false, "The movie was " + m.title + ". Final score: " + state.score);
      } else {
        setFeedback("Not it. " + state.lives + " " + (state.lives === 1 ? "life" : "lives") + " left.", "bad");
      }
    }
  });

  $("playAgain").addEventListener("click", start);
  start();
})();
