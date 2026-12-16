
const QUIZ_STORAGE_KEY = "kalvi_daily_quiz";
const USED_STORAGE_KEY = "kalvi_used_question_ids";

const QUESTIONS_PER_DAY = 100;

let dailyQuestions = [];
let currentQuizIndex = 0;
let quizScore = 0;
let hasAnswered = false;

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getQuestionId(question) {
  return question.question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function shuffleQuestions(questions) {
  const shuffled = [...questions];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i]
    ];
  }

  return shuffled;
}

function prepareDailyQuestions() {
  const today = getTodayDate();

  const savedQuiz = JSON.parse(
    localStorage.getItem(QUIZ_STORAGE_KEY) || "null"
  );

  // Same date: reuse the saved questions.
  if (
    savedQuiz &&
    savedQuiz.date === today &&
    savedQuiz.questions.length === QUESTIONS_PER_DAY
  ) {
    dailyQuestions = savedQuiz.questions;
    return true;
  }

  // Collect questions from all subjects.
  const allQuestions = Object.values(dailyQuestionBank)
    .flat()
    .filter(question =>
      question &&
      question.question &&
      Array.isArray(question.options) &&
      question.options.length === 4 &&
      Number.isInteger(question.answer) &&
      question.answer >= 0 &&
      question.answer < 4
    );

  const usedIds = new Set(
    JSON.parse(localStorage.getItem(USED_STORAGE_KEY) || "[]")
  );

  // Exclude questions used on previous days.
  const unusedQuestions = allQuestions.filter(
    question => !usedIds.has(getQuestionId(question))
  );

  if (unusedQuestions.length < QUESTIONS_PER_DAY) {
    document.getElementById("quiz-question").textContent =
      "Today's 100 new questions are not available yet.";

    document.getElementById("quiz-options").innerHTML = "";

    document.getElementById("quiz-feedback").textContent =
      `Only ${unusedQuestions.length} unused questions are available. Please add more new questions to the question bank.`;

    document.getElementById("quiz-next-btn").style.display = "none";

    return false;
  }

  dailyQuestions = shuffleQuestions(unusedQuestions)
    .slice(0, QUESTIONS_PER_DAY);

  // Save today's questions and mark them as used.
  dailyQuestions.forEach(question => {
    usedIds.add(getQuestionId(question));
  });

  localStorage.setItem(
    USED_STORAGE_KEY,
    JSON.stringify([...usedIds])
  );

  localStorage.setItem(
    QUIZ_STORAGE_KEY,
    JSON.stringify({
      date: today,
      questions: dailyQuestions
    })
  );

  return true;
}

function loadDailyQuestion() {
  hasAnswered = false;

  const question = dailyQuestions[currentQuizIndex];

  document.getElementById("quiz-question").textContent =
    `Question ${currentQuizIndex + 1} of ${QUESTIONS_PER_DAY}: ${question.question}`;

  const optionsContainer =
    document.getElementById("quiz-options");

  optionsContainer.innerHTML = "";

  question.options.forEach((option, index) => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent =
      String.fromCharCode(65 + index) + ". " + option;

    button.className = "quiz-option";

    button.addEventListener("click", () => {
      checkQuizAnswer(index);
    });

    optionsContainer.appendChild(button);
  });

  document.getElementById("quiz-feedback").textContent = "";

  const nextButton =
    document.getElementById("quiz-next-btn");

  nextButton.textContent = "Next Question";
  nextButton.style.display = "inline-block";
}

function checkQuizAnswer(selectedIndex) {
  if (hasAnswered) return;

  const question = dailyQuestions[currentQuizIndex];

  const feedback =
    document.getElementById("quiz-feedback");

  const optionButtons =
    document.querySelectorAll(".quiz-option");

  optionButtons.forEach((button, index) => {
    button.disabled = true;

    if (index === question.answer) {
      button.style.border = "2px solid #22c55e";
      button.style.backgroundColor =
        "rgba(34, 197, 94, 0.12)";
    } else if (index === selectedIndex) {
      button.style.border = "2px solid #ef4444";
      button.style.backgroundColor =
        "rgba(239, 68, 68, 0.12)";
    }
  });

  if (selectedIndex === question.answer) {
    quizScore++;

    feedback.textContent =
      "Correct! " + question.explanation;
  } else {
    feedback.textContent =
      "Incorrect. Correct answer: " +
      question.options[question.answer] +
      ". " +
      question.explanation;
  }

  hasAnswered = true;
}

document
  .getElementById("quiz-next-btn")
  .addEventListener("click", () => {
    if (!hasAnswered) return;

    if (currentQuizIndex === dailyQuestions.length - 1) {
      document.getElementById("quiz-question").textContent =
        "Daily Quiz Completed!";

      document.getElementById("quiz-options").innerHTML = "";

      document.getElementById("quiz-feedback").textContent =
        `Your Final Score: ${quizScore} / ${QUESTIONS_PER_DAY}`;

      const nextButton =
        document.getElementById("quiz-next-btn");

      nextButton.textContent = "Play Again";

      nextButton.onclick = () => {
        currentQuizIndex = 0;
        quizScore = 0;
        loadDailyQuestion();
        nextButton.onclick = null;
      };

      return;
    }

    currentQuizIndex++;
    loadDailyQuestion();
  });

// Start today's quiz.
if (prepareDailyQuestions()) {
  loadDailyQuestion();
}
