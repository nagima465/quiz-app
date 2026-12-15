// BrainBox — Quiz App with API Integration (Open Trivia DB)
const API = "https://opentdb.com/api.php";
const REQUEST_TIMEOUT = 10000;
const QUESTION_TIME = 20;

const $ = (id) => document.getElementById(id);
const screens = { start: $("startScreen"), loading: $("loadingScreen"), quiz: $("quizScreen"), result: $("resultScreen") };
const els = {
  api: $("apiStatus"), best: $("bestScore"), category: $("category"), difficulty: $("difficulty"), amount: $("amount"),
  startBtn: $("startBtn"), startError: $("startError"), progress: $("progress"), qNumber: $("qNumber"),
  timer: $("timer"), scoreNow: $("scoreNow"), qCategory: $("qCategory"), question: $("question"),
  answers: $("answers"), nextBtn: $("nextBtn"), finalScore: $("finalScore"), finalTotal: $("finalTotal"),
  verdict: $("verdict"), review: $("review"), again: $("againBtn"),
};

let questions = [], index = 0, score = 0, answered = false, timeLeft = QUESTION_TIME, timerId = null, history = [];

/* ---------- storage ---------- */
function loadBest() {
  try { const v = JSON.parse(localStorage.getItem("brainbox-best")); return v && typeof v.score === "number" ? v : null; }
  catch (e) { return null; }
}
function saveBest(v) { try { localStorage.setItem("brainbox-best", JSON.stringify(v)); } catch (e) { /* ignore */ } }
function showBest() {
  const b = loadBest();
  els.best.textContent = b ? b.score + " / " + b.total : "—";
}

/* ---------- helpers ---------- */
function show(name) { Object.keys(screens).forEach((k) => { screens[k].hidden = k !== name; }); }
function setApi(ok) { els.api.textContent = ok ? "API: подключено" : "API: недоступно"; els.api.className = "api-status " + (ok ? "ok" : "bad"); }
function decode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---------- API ---------- */
async function fetchQuestions(amount, category, difficulty) {
  const url = API + "?amount=" + amount + "&category=" + category + "&difficulty=" + difficulty + "&type=multiple&encode=url3986";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (res.status === 429) throw new Error("TOO_MANY");
    if (!res.ok) throw new Error("HTTP_" + res.status);
    const data = await res.json();
    if (!data || typeof data.response_code !== "number") throw new Error("EMPTY");
    if (data.response_code === 5) throw new Error("TOO_MANY");
    if (data.response_code !== 0 || !Array.isArray(data.results) || !data.results.length) throw new Error("NO_RESULTS");
    return data.results.map((r) => ({
      category: decode(r.category),
      text: decode(r.question),
      correct: decode(r.correct_answer),
      options: shuffle([r.correct_answer].concat(r.incorrect_answers).map(decode)),
    }));
  } finally {
    clearTimeout(timer);
  }
}

function getErrorMessage(err) {
  if (err && err.name === "AbortError") return "Сервер не отвечает (более 10 секунд). Попробуйте позже.";
  if (err && err.message === "TOO_MANY") return "Слишком много запросов. Подождите 5 секунд и нажмите «Начать» снова.";
  if (err && err.message === "NO_RESULTS") return "Для этих настроек не хватило вопросов. Выберите меньше вопросов или другую сложность.";
  if (err && err.message === "EMPTY") return "API вернул пустой результат.";
  if (err && /^HTTP_/.test(err.message)) return "Не удалось загрузить вопросы (ошибка " + err.message.slice(5) + ").";
  return "Нет соединения с интернетом или API недоступен.";
}

/* ---------- game ---------- */
async function startGame() {
  els.startError.hidden = true;
  els.startBtn.disabled = true;
  show("loading");
  try {
    questions = await fetchQuestions(els.amount.value, els.category.value, els.difficulty.value);
    setApi(true);
    index = 0; score = 0; history = [];
    show("quiz");
    showQuestion();
  } catch (err) {
    setApi(err.message === "TOO_MANY" || err.message === "NO_RESULTS");
    show("start");
    els.startError.textContent = getErrorMessage(err);
    els.startError.hidden = false;
  } finally {
    els.startBtn.disabled = false;
  }
}

function showQuestion() {
  const q = questions[index];
  answered = false;
  els.nextBtn.hidden = true;
  els.qNumber.textContent = (index + 1) + " / " + questions.length;
  els.scoreNow.textContent = "Очки: " + score;
  els.progress.style.width = (index / questions.length * 100) + "%";
  els.qCategory.textContent = q.category;
  els.question.textContent = q.text;
  els.answers.innerHTML = "";
  q.options.forEach((opt) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = opt;
    b.addEventListener("click", () => choose(b, opt));
    els.answers.appendChild(b);
  });
  startTimer();
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = QUESTION_TIME;
  renderTimer();
  timerId = setInterval(() => {
    timeLeft--;
    renderTimer();
    if (timeLeft <= 0) { clearInterval(timerId); if (!answered) choose(null, null); }
  }, 1000);
}
function renderTimer() {
  els.timer.textContent = Math.max(timeLeft, 0);
  els.timer.classList.toggle("low", timeLeft <= 5);
}

function choose(btn, opt) {
  if (answered) return;
  answered = true;
  clearInterval(timerId);
  const q = questions[index];
  const right = opt === q.correct;
  if (right) score++;
  history.push({ text: q.text, correct: q.correct, picked: opt, right });
  Array.from(els.answers.children).forEach((b) => {
    b.disabled = true;
    if (b.textContent === q.correct) b.classList.add("right");
  });
  if (btn && !right) btn.classList.add("wrong");
  els.scoreNow.textContent = "Очки: " + score;
  els.nextBtn.textContent = index === questions.length - 1 ? "Результат" : "Дальше";
  els.nextBtn.hidden = false;
}

function next() {
  if (index >= questions.length - 1) return finish();
  index++;
  showQuestion();
}

function finish() {
  clearInterval(timerId);
  els.progress.style.width = "100%";
  els.finalScore.textContent = score;
  els.finalTotal.textContent = questions.length;
  const pct = score / questions.length;
  els.verdict.textContent = pct >= 0.8 ? "Отлично!" : pct >= 0.5 ? "Хороший результат!" : "Попробуйте ещё раз!";
  const best = loadBest();
  if (!best || score / questions.length > best.score / best.total) saveBest({ score, total: questions.length });
  els.review.innerHTML = "";
  history.forEach((h, i) => {
    const li = document.createElement("li");
    li.className = h.right ? "ok" : "no";
    li.textContent = (i + 1) + ". " + h.text + " — " + h.correct + (h.right ? "" : (h.picked ? " (ваш ответ: " + h.picked + ")" : " (время вышло)"));
    els.review.appendChild(li);
  });
  show("result");
}

els.startBtn.addEventListener("click", startGame);
els.nextBtn.addEventListener("click", next);
els.again.addEventListener("click", () => { showBest(); show("start"); });

showBest();
show("start");

/* check that the API is reachable as soon as the page opens */
async function checkApi() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch("https://opentdb.com/api_count_global.php", { signal: ctrl.signal });
    if (!res.ok) throw new Error("HTTP_" + res.status);
    await res.json();
    setApi(true);
  } catch (e) {
    setApi(false);
  } finally {
    clearTimeout(timer);
  }
}
checkApi();
