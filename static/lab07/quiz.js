/* GIN446 – Chapter 8 - JavaScript Part 3 – Lab: Live Quiz with fetch()
   STARTER FILE – complete the 6 TODO tasks, in order.
   The questions are NOT written in this file: they are loaded from data/questions.json
   with fetch(). Open quiz.html with VS Code Live Server (fetch does not work from file://). */

const INFO_URL = "data/quiz-info.json";
const QUESTIONS_URL = "data/questions.json";
const BEST_KEY = "gin446-best-score";        // localStorage key

let info = null;        // contents of quiz-info.json  { title, passMark, version }
let questions = [];     // valid questions only
let current = 0;        // index of the question on screen
let score = 0;
let timerId = null;
let timeLeft = 15;
let answered = false;

// ---------- given helpers ----------
const $ = (id) => document.getElementById(id);
function show(id) { $(id).classList.remove("hidden"); }
function hide(id) { $(id).classList.add("hidden"); }
function wait(ms) {                                     // a Promise fulfilled after ms
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------- TASK 1 – download and parse one JSON file ----------
async function getJSON(url) {
  // TODO 1.1  const response = await fetch(url);
  const response = await fetch(url);
  // TODO 1.2  if response.ok is false: throw new Error(`HTTP ${response.status} for ${url}`)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  // TODO 1.3  return the parsed body: await response.json()
  return await response.json();
}

// ---------- TASK 2 – check one question; throw if it is not usable ----------
function validateQuestion(q) {
  // TODO 2.1  q.question must be a non-empty string        -> else throw new Error("missing question text")
  if (typeof q.question !== "string" || q.question.trim() === "") {
    throw new Error("missing question text");
  }
  // TODO 2.2  q.choices must be an array of 2 choices or more -> else throw new Error("needs at least 2 choices")
  if (!Array.isArray(q.choices) || q.choices.length < 2) {
    throw new Error("needs at least 2 choices");
  }
  // TODO 2.3  q.answer must be an integer, 0 <= answer < number of choices
  //           -> else throw new RangeError("answer index out of range: " + q.answer)
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) {
    throw new RangeError("answer index out of range: " + q.answer);
  }
}

// ---------- TASK 3 – load the quiz: loader, parallel requests, errors ----------
async function loadQuiz() {
  clearInterval(timerId);
  hide("error"); hide("warning"); hide("quiz"); hide("result");
  show("loader");
  questions = [];                                       // reset so "Try again" does not duplicate questions
  // TODO 3.1  try {
  //             await wait(600);                     // simulates a slow network
  //             start getJSON(INFO_URL) and getJSON(QUESTIONS_URL) WITHOUT await (parallel),
  //             then wait for both: const [quizInfo, all] = await Promise.all([infoPromise, questionsPromise]);
  //             info = quizInfo;
  try {
    await wait(600);
    const infoPromise = getJSON(INFO_URL);
    const questionsPromise = getJSON(QUESTIONS_URL);
    const [quizInfo, all] = await Promise.all([infoPromise, questionsPromise]);
    info = quizInfo;
  // TODO 3.2    keep the valid questions: for each q of all, try { validateQuestion(q); questions.push(q) }
  //             catch (err) -> remember `#${i + 1} ${err.name}: ${err.message}`
  //             no valid question at all -> throw new Error("the file contains no valid question")
  //             some skipped -> write them in #warning and show("warning")
    const skipped = [];
    for (let i = 0; i < all.length; i++) {
      try {
        validateQuestion(all[i]);
        questions.push(all[i]);
      } catch (err) {
        skipped.push(`#${i + 1} ${err.name}: ${err.message}`);
      }
    }
    if (questions.length === 0) {
      throw new Error("the file contains no valid question");
    }

   // Bonus B2: Render skipped list as a clean HTML unordered list inside #warning
    if (skipped.length > 0) {
      const warnBox = $("warning");
      warnBox.textContent = "";
      
      const summary = document.createElement("p");
      summary.textContent = `${skipped.length} question(s) skipped:`;
      summary.style.margin = "0 0 6px 0";
      warnBox.appendChild(summary);

      const list = document.createElement("ul");
      list.style.margin = "0";
      list.style.paddingLeft = "20px";
      
      skipped.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
      });
      
      warnBox.appendChild(list);
      show("warning");
    }
    
  // TODO 3.3    $("quiz-title").textContent = info.title;  startQuiz();
    $("quiz-title").textContent = info.title;
    startQuiz();
  // TODO 3.4  } catch (error) { "Could not load the quiz: " + error.message in #error-msg, show("error") }
  //           finally { hide("loader") }
  } catch (error) {
    $("error-msg").textContent = "Could not load the quiz: " + error.message;
    show("error");
  } finally {
    hide("loader");
  }
}

// ---------- TASK 4 – display a question and check the answer (Chapter 7) ----------
function startQuiz() {                                  // given
  current = 0;
  score = 0;
  hide("result");
  show("quiz");
  showQuestion();
}

function showQuestion() {
  clearInterval(timerId);
  answered = false;
  const q = questions[current];
  $("progress").textContent = `Question ${current + 1} / ${questions.length}`;
  $("question").textContent = q.question;
  $("feedback").textContent = "";
  $("feedback").className = "feedback";
  $("next").disabled = true;
  $("next").textContent = current === questions.length - 1 ? "See my score" : "Next";

  const box = $("choices");
  box.textContent = "";                                 // remove the previous buttons

  // Bonus B1: Shuffle choices while preserving original indices
  const indexedChoices = q.choices.map((choice, index) => ({ choice, index }));
  for (let i = indexedChoices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexedChoices[i], indexedChoices[j]] = [indexedChoices[j], indexedChoices[i]];
  }


  // TODO 4.1  for each choice of q.choices (index i):
  //           create a <button>, className "choice", textContent = choice,
  //           on click -> checkAnswer(i), append it to box
  indexedChoices.forEach(function ({ choice, index }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.dataset.index = String(index);
    btn.textContent = choice;
    btn.addEventListener("click", function () { checkAnswer(index); });
    box.appendChild(btn);
  });


// Bonus B4: Start 15-second countdown timer
  timeLeft = 15;
  let timerDisplay = $("timer-display");
  if (!timerDisplay) {
    timerDisplay = document.createElement("p");
    timerDisplay.id = "timer-display";
    timerDisplay.style.fontWeight = "bold";
    timerDisplay.style.color = "#e8822a";
    timerDisplay.style.margin = "4px 0 10px 0";
    $("quiz").insertBefore(timerDisplay, $("choices"));
  }
  timerDisplay.textContent = `Time left: ${timeLeft}s`;

  timerId = setInterval(function () {
    timeLeft--;
    if (timeLeft >= 0) {
      timerDisplay.textContent = `Time left: ${timeLeft}s`;
    }
    if (timeLeft <= 0) {
      clearInterval(timerId);
      checkAnswer(-1); // timeout counts as wrong answer
    }
  }, 1000);
}



function checkAnswer(i) {
  const q = questions[current];
  if (answered || !q || !Number.isInteger(i) || i < -1 || i >= q.choices.length) return;
  answered = true;
  clearInterval(timerId);
  const buttons = $("choices").querySelectorAll("button");
  // TODO 4.2  disable all the buttons; add the class "correct" to buttons[q.answer]
  buttons.forEach(function (b) { b.disabled = true; });
  const correctButton = Array.from(buttons).find(function (button) {
    return Number(button.dataset.index) === q.answer;
  });
  correctButton.classList.add("correct");
  // TODO 4.3  right answer: score++, "Correct!" in #feedback with class "ok"
  //           wrong answer: class "wrong" on buttons[i], "Wrong – the answer is: …" with class "bad"
  if (i === q.answer) {
    score++;
    $("feedback").textContent = "Correct!";
    $("feedback").className = "feedback ok";
  } else {
    if (i === -1) {
      $("feedback").textContent = "Time is up – the answer is: " + q.choices[q.answer];
    } else {
      const selectedButton = Array.from(buttons).find(function (button) {
        return Number(button.dataset.index) === i;
      });
      selectedButton.classList.add("wrong");
      $("feedback").textContent = "Wrong – the answer is: " + q.choices[q.answer];
    }
    $("feedback").className = "feedback bad";
  }
  // TODO 4.4  enable the Next button
  $("next").disabled = false;
}

$("next").addEventListener("click", function () {     // given
  if (!answered || current >= questions.length) return;
  current++;
  if (current < questions.length) {
    showQuestion();
  } else {
    finishQuiz();
  }
});

// ---------- TASK 5 – best score in localStorage (JSON) ----------
function readBestScore() {
  // TODO 5.1  const text = localStorage.getItem(BEST_KEY);  null -> return null
  const text = localStorage.getItem(BEST_KEY);
  if (text === null) return null;
  // TODO 5.2  try { JSON.parse(text); check that score and total are numbers (else throw); return it }
  //           catch (err) { localStorage.removeItem(BEST_KEY); return null }   // corrupted value
  try {
    const best = JSON.parse(text);
    if (best === null || typeof best.score !== "number" || typeof best.total !== "number") {
      throw new TypeError("saved best score is malformed");
    }
    return best;
  } catch (err) {
    localStorage.removeItem(BEST_KEY);
    return null;
  }
}

function saveBestScore(score, total) {
  // TODO 5.3  no best score yet, or score / total better than the saved one:
  //           localStorage.setItem(BEST_KEY, JSON.stringify({ score, total, date: new Date().toLocaleDateString() }))
  //           return true;   otherwise return false
  const best = readBestScore();
  if (best === null || score / total > best.score / best.total) {
    localStorage.setItem(BEST_KEY, JSON.stringify({ score, total, date: new Date().toLocaleDateString() }));
    return true;
  }
  return false;
}

function showBestScore() {                              // given
  const best = readBestScore();
  $("best").textContent = best ? `Best score: ${best.score} / ${best.total} (${best.date})` : "Best score: – (no game yet)";

  // Bonus B3: Dynamic Reset Best Score button setup
  let resetBtn = $("reset-best");
  if (!resetBtn) {
    resetBtn = document.createElement("button");
    resetBtn.id = "reset-best";
    resetBtn.className = "btn-secondary";
    resetBtn.style.fontSize = "12px";
    resetBtn.style.padding = "4px 8px";
    resetBtn.style.marginLeft = "10px";
    resetBtn.textContent = "Reset best score";
    resetBtn.addEventListener("click", function () {
      localStorage.removeItem(BEST_KEY);
      showBestScore();
    });
    $("best").appendChild(resetBtn);
  }
  resetBtn.style.display = best ? "inline-block" : "none";
}




// ---------- TASK 6 – result ----------
function finishQuiz() {
  clearInterval(timerId);
  hide("quiz");
  show("result");
  // TODO 6.1  percent = Math.round(score / questions.length * 100); write "4 / 6  (67 %)" in #score
  const percent = Math.round(score / questions.length * 100);
  $("score").textContent = `${score} / ${questions.length}  (${percent} %)`;
  // TODO 6.2  passed if percent >= info.passMark: #verdict "Passed ✔" (class "verdict ok")
  //           otherwise "Not passed – 60 % needed" (class "verdict bad")
  if (percent >= info.passMark) {
    $("verdict").textContent = "Passed ✔";
    $("verdict").className = "verdict ok";
  } else {
    $("verdict").textContent = `Not passed – ${info.passMark} % needed`;
    $("verdict").className = "verdict bad";
  }
  // TODO 6.3  if saveBestScore(...) returns true, add " · New best score!" to #verdict; then showBestScore()
  if (saveBestScore(score, questions.length)) {
    $("verdict").textContent += " · New best score!";
  }
  showBestScore();
}

$("retry").addEventListener("click", loadQuiz);         // given
$("restart").addEventListener("click", startQuiz);

// ---------- start ----------
showBestScore();
loadQuiz();
