const difficultyTimes = {
  "super easy": 75,
  easy: 70,
  normal: 60,
  hard: 50,
  extreme: 45,
  "super extreme": 40,
};

const WARNING_LIMIT = 2;

let selectedDifficulty = "normal";
let warnings = 0;
let timerInterval = null;
let remainingSeconds = difficultyTimes[selectedDifficulty] * 60;

const updateTimerDisplay = (examTimer) => {
  if (!examTimer) return;
  const minutes = Math.floor(remainingSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (remainingSeconds % 60).toString().padStart(2, "0");
  examTimer.textContent = `${minutes}:${seconds}`;
};

const setDifficulty = (level, timeHint, examTimer) => {
  if (!difficultyTimes[level]) return;
  selectedDifficulty = level;
  remainingSeconds = difficultyTimes[level] * 60;
  updateTimerDisplay(examTimer);
  if (timeHint) {
    timeHint.textContent = `Estimated time allocation: ${difficultyTimes[level]} minutes.`;
  }
  document.querySelectorAll("#difficultyGrid button").forEach((button) => {
    button.classList.toggle("active", button.dataset.level === level);
  });
};

const updateCheatSummary = (cheatSummary) => {
  if (!cheatSummary) return;
  cheatSummary.textContent = `Warnings: ${warnings} / ${WARNING_LIMIT}`;
  if (warnings >= WARNING_LIMIT) {
    cheatSummary.textContent = "Test terminated due to repeated suspicious activity.";
    cheatSummary.style.color = "#b91c1c";
  } else {
    cheatSummary.style.color = "#f59e0b";
  }
};

const stopExamTimer = () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const studentForm = document.getElementById("studentForm");
  const studentSummary = document.getElementById("studentSummary");
  const resetStudent = document.getElementById("resetStudent");
  const difficultyGrid = document.getElementById("difficultyGrid");
  const timeHint = document.getElementById("timeHint");
  const questionOutput = document.getElementById("questionOutput");
  const generateQuestions = document.getElementById("generateQuestions");
  const surroundingsCheck = document.getElementById("surroundingsCheck");
  const surroundingsStatus = document.getElementById("surroundingsStatus");
  const requestCamera = document.getElementById("requestCamera");
  const cameraStatus = document.getElementById("cameraStatus");
  const cameraPreview = document.getElementById("cameraPreview");
  const cameraPlaceholder = document.getElementById("cameraPlaceholder");
  const simulateCheat = document.getElementById("simulateCheat");
  const resetCheat = document.getElementById("resetCheat");
  const cheatSummary = document.getElementById("cheatSummary");
  const runEvaluation = document.getElementById("runEvaluation");
  const evaluationSummary = document.getElementById("evaluationSummary");
  const enterExam = document.getElementById("enterExam");
  const examStatus = document.getElementById("examStatus");
  const examTimer = document.getElementById("examTimer");
  const startJourney = document.getElementById("startJourney");

  if (studentForm && studentSummary) {
    studentForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(studentForm);
      studentSummary.innerHTML = `
        <h3>Current student profile</h3>
        <p><strong>Name:</strong> ${data.get("studentName")}</p>
        <p><strong>Roll no.:</strong> ${data.get("studentId")}</p>
        <p><strong>Board:</strong> ${data.get("board")}</p>
        <p><strong>Subject:</strong> ${data.get("subject")}</p>
        <p class="muted">Pattern cues are now aligned with the selected board.</p>
      `;
    });
  }

  if (resetStudent && studentForm && studentSummary) {
    resetStudent.addEventListener("click", () => {
      studentForm.reset();
      studentSummary.innerHTML = `
        <h3>Current student profile</h3>
        <p>Complete the form to lock in board-specific patterns.</p>
      `;
    });
  }

  if (difficultyGrid) {
    difficultyGrid.addEventListener("click", (event) => {
      if (event.target.tagName !== "BUTTON") return;
      setDifficulty(event.target.dataset.level, timeHint, examTimer);
    });
  }

  if (generateQuestions && questionOutput && studentForm) {
    generateQuestions.addEventListener("click", () => {
      const name = studentForm.elements.studentName?.value || "the student";
      const board = studentForm.elements.board?.value || "selected board";
      const subject = studentForm.elements.subject?.value || "the subject";
      questionOutput.innerHTML = `
        <h4>Adaptive ${subject} paper (${board})</h4>
        <ol>
          <li>MCQ: Identify the core concept taught in the last two ${board} papers. (2 marks)</li>
          <li>Short answer: Explain the key formula relevant to the current unit. (4 marks)</li>
          <li>Case-based: Apply the concept to a real-world scenario aligned to ${board} format. (6 marks)</li>
          <li>Long answer: Evaluate a complex problem and show complete reasoning. (8 marks)</li>
        </ol>
        <p class="muted">Generated for ${name} with ${selectedDifficulty} difficulty and balanced cognitive load.</p>
      `;
    });
  }

  if (surroundingsCheck && surroundingsStatus) {
    surroundingsCheck.addEventListener("click", () => {
      surroundingsStatus.textContent = "Surroundings check in progress...";
      setTimeout(() => {
        surroundingsStatus.textContent = "Surroundings verified. Clear desk confirmed.";
      }, 1800);
    });
  }

  if (cameraPlaceholder) {
    cameraPlaceholder.textContent = "Camera preview will appear here.";
  }

  const isSecureContext = window.isSecureContext || location.hostname === "localhost";
  if (!isSecureContext && cameraStatus && requestCamera) {
    cameraStatus.textContent = "Camera preview disabled until served over HTTPS or localhost.";
    requestCamera.disabled = true;
    requestCamera.classList.add("ghost");
    requestCamera.classList.remove("primary");
    if (cameraPlaceholder) {
      cameraPlaceholder.textContent = "Camera preview unavailable in insecure context.";
    }
  }

  if (requestCamera && cameraStatus && cameraPreview) {
    requestCamera.addEventListener("click", async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        cameraStatus.textContent =
          "Camera access is unavailable. Use HTTPS or localhost to enable permissions.";
        if (cameraPlaceholder) {
          cameraPlaceholder.textContent = "Camera preview unavailable in this browser.";
        }
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        cameraPreview.srcObject = stream;
        cameraStatus.textContent = "Camera active. Monitoring attention.";
        cameraPlaceholder?.classList.add("hidden");
      } catch (error) {
        cameraStatus.textContent = "Camera permission denied. Please allow to proceed.";
        if (cameraPlaceholder) {
          cameraPlaceholder.textContent = "Permission denied. Please allow camera access.";
        }
      }
    });
  }

  if (simulateCheat && cheatSummary) {
    simulateCheat.addEventListener("click", () => {
      if (warnings < WARNING_LIMIT) {
        warnings += 1;
      }
      updateCheatSummary(cheatSummary);
      if (warnings >= WARNING_LIMIT && examStatus) {
        examStatus.textContent = "Exam terminated due to repeated suspicious activity.";
        stopExamTimer();
      }
    });
  }

  if (resetCheat && cheatSummary) {
    resetCheat.addEventListener("click", () => {
      warnings = 0;
      updateCheatSummary(cheatSummary);
    });
  }

  if (runEvaluation && evaluationSummary) {
    runEvaluation.addEventListener("click", () => {
      evaluationSummary.textContent =
        "OCR scanning complete. Suggested score range: 82-88%. Flagged items sent for manual review.";
    });
  }

  if (enterExam && examStatus && examTimer) {
    enterExam.addEventListener("click", async () => {
      if (warnings >= WARNING_LIMIT) {
        examStatus.textContent = "Exam cannot start while warnings are active.";
        return;
      }
      if (document.fullscreenElement === null) {
        try {
          await document.documentElement.requestFullscreen();
          examStatus.textContent = "Exam in progress. Focus mode enabled.";
        } catch (error) {
          examStatus.textContent = "Fullscreen not supported in this environment.";
        }
      }
      stopExamTimer();
      updateTimerDisplay(examTimer);
      timerInterval = setInterval(() => {
        if (remainingSeconds > 0) {
          remainingSeconds -= 1;
          updateTimerDisplay(examTimer);
        } else {
          stopExamTimer();
          examStatus.textContent = "Exam finished. Submitting answers.";
        }
      }, 1000);
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      warnings = Math.min(WARNING_LIMIT, warnings + 1);
      updateCheatSummary(cheatSummary);
      if (warnings >= WARNING_LIMIT && examStatus) {
        examStatus.textContent = "Exam terminated due to repeated suspicious activity.";
        stopExamTimer();
      }
    }
  });

  if (startJourney) {
    startJourney.addEventListener("click", () => {
      document.getElementById("studentPanel")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  setDifficulty(selectedDifficulty, timeHint, examTimer);
  updateCheatSummary(cheatSummary);
  updateTimerDisplay(examTimer);
});
