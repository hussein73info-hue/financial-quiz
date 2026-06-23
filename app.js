const SHEET_URL = "https://opensheet.elk.sh/1rwy91hiWvarBD6gfowFr4kWiTcv5d1NtLfRFuibDyso/questions.csv";

let allQuestions = [];
let quizQuestions = [];
let currentIndex = 0;
let answers = [];

// تحميل الأسئلة من Google Sheets
async function loadQuestions() {
  const res = await fetch(SHEET_URL);
  const data = await res.json();
  allQuestions = data.filter(q => q.active === "TRUE");
}
loadQuestions();

function startQuiz() {
  const unit = document.getElementById("unitSelect").value;
  const count = parseInt(document.getElementById("qCount").value);

  let filtered = unit === "all"
    ? allQuestions
    : allQuestions.filter(q => q.unit == unit);

  if (filtered.length === 0) {
    alert("لا توجد أسئلة في هذه الوحدة");
    return;
  }

  quizQuestions = filtered.sort(() => Math.random() - 0.5).slice(0, count);
  currentIndex = 0;
  answers = new Array(quizQuestions.length).fill(null);

  document.querySelector(".setup").style.display = "none";
  document.getElementById("quizArea").style.display = "block";
  renderQuestion();
}

function renderQuestion() {
  const q = quizQuestions[currentIndex];
  const area = document.getElementById("quizArea");

  area.innerHTML = `
    <div class="question">
      <h3>السؤال ${currentIndex + 1} من ${quizQuestions.length}</h3>
      <p>${q.question}</p>
    </div>
    ${["A","B","C","D"].map(letter => `
      <div class="option ${answers[currentIndex]===letter?'selected':''}"
           onclick="selectOption('${letter}')">
        ${letter}) ${q["option"+letter]}
      </div>
    `).join("")}
    <div style="display:flex;gap:10px;margin-top:15px;">
      ${currentIndex > 0 ? '<button onclick="prev()">⬅ السابق</button>' : ''}
      ${currentIndex < quizQuestions.length - 1
        ? '<button onclick="next()">التالي ➡</button>'
        : '<button onclick="submitQuiz()">✅ إنهاء الاختبار</button>'}
    </div>
  `;
}

function selectOption(letter) {
  answers[currentIndex] = letter;
  renderQuestion();
}
function next() { currentIndex++; renderQuestion(); }
function prev() { currentIndex--; renderQuestion(); }

function submitQuiz() {
  let correct = 0;
  let review = "";

  quizQuestions.forEach((q, i) => {
    const userAns = answers[i];
    const correctAns = q.answer;
    const isCorrect = userAns === correctAns;
    if (isCorrect) correct++;

    review += `
      <div class="question">
        <p><b>س${i+1}:</b> ${q.question}</p>
        <p>إجابتك: ${userAns || "—"} ${isCorrect ? "✅" : "❌"}</p>
        <p>الإجابة الصحيحة: ${correctAns}</p>
      </div>
    `;
  });

  const percent = Math.round((correct / quizQuestions.length) * 100);
  document.getElementById("quizArea").style.display = "none";
  const result = document.getElementById("resultArea");
  result.style.display = "block";
  result.innerHTML = `
    <div class="score">
      نتيجتك: ${correct} / ${quizQuestions.length} (${percent}%)
    </div>
    ${review}
    <button onclick="location.reload()">🔄 اختبار جديد</button>
  `;
}
