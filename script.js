let quizData = [];
let currentQuestion = 0;
let score = 0;
let timer;
let timeLeft = 20;

function startQuiz() {
  const category = document.getElementById("category").value;
  const difficulty = document.getElementById("difficulty").value;

  fetch(`https://opentdb.com/api.php?amount=5&category=${category}&difficulty=${difficulty}&type=multiple`)
    .then(res => res.json())
    .then(data => {
      quizData = data.results;
      currentQuestion = 0;
      score = 0;

      document.getElementById("start-screen").classList.add("hidden");
      document.getElementById("quiz-screen").classList.remove("hidden");

      loadQuestion();
    });
}

function loadQuestion() {
  resetState();

  const q = quizData[currentQuestion];
  document.getElementById("question").innerHTML = decodeHTML(q.question);

  let options = [...q.incorrect_answers];
  options.splice(Math.floor(Math.random() * 4), 0, q.correct_answer);

  const optionsContainer = document.getElementById("options");
  options.forEach(opt => {
    const btn = document.createElement("button");
    btn.innerHTML = decodeHTML(opt);
    btn.onclick = () => checkAnswer(opt, q.correct_answer);
    optionsContainer.appendChild(btn);
  });

  updateProgress();
  startTimer();
}

function resetState() {
  clearInterval(timer);
  timeLeft = 20;
  document.getElementById("timer").textContent = `⏳ Time Left: ${timeLeft}s`;
  document.getElementById("options").innerHTML = "";
  document.getElementById("next-btn").style.display = "none";
}

function startTimer() {
  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").textContent = `⏳ Time Left: ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      document.getElementById("next-btn").style.display = "block";
      disableOptions();
    }
  }, 1000);
}

function checkAnswer(selected, correct) {
  clearInterval(timer);
  const buttons = document.querySelectorAll("#options button");
  buttons.forEach(btn => {
    if (btn.innerHTML === decodeHTML(correct)) {
      btn.style.background = "#2ecc71"; // green
    }
    if (btn.innerHTML === selected && selected !== correct) {
      btn.style.background = "#e74c3c"; // red
    }
    btn.disabled = true;
  });

  if (selected === correct) score++;
  document.getElementById("next-btn").style.display = "block";
}

function disableOptions() {
  document.querySelectorAll("#options button").forEach(btn => btn.disabled = true);
}

function nextQuestion() {
  currentQuestion++;
  if (currentQuestion < quizData.length) {
    loadQuestion();
  } else {
    showResult();
  }
}

function updateProgress() {
  const progress = ((currentQuestion + 1) / quizData.length) * 100;
  document.getElementById("progress-bar").style.width = progress + "%";
}

function showResult() {
  document.getElementById("quiz-screen").classList.add("hidden");
  document.getElementById("result-screen").classList.remove("hidden");
  document.getElementById("final-score").textContent = `${score} / ${quizData.length}`;
  updateLeaderboard(score);
}

function restartQuiz() {
  document.getElementById("result-screen").classList.add("hidden");
  document.getElementById("start-screen").classList.remove("hidden");
}

function decodeHTML(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

/* Leaderboard using Local Storage */
function updateLeaderboard(score) {
  let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];
  leaderboard.push(score);
  leaderboard.sort((a,b) => b-a);
  leaderboard = leaderboard.slice(0,5);
  localStorage.setItem("leaderboard", JSON.stringify(leaderboard));

  const board = document.getElementById("leaderboard");
  board.innerHTML = "";
  leaderboard.forEach((s, i) => {
    const li = document.createElement("li");
    li.textContent = `#${i+1} - ${s} points`;
    board.appendChild(li);
  });
}
