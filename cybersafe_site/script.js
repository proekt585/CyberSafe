const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

// Mobile navigation
$("menuToggle").addEventListener("click", () => {
  const open = $("nav").classList.toggle("open");
  $("menuToggle").setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".nav a").forEach(a => a.addEventListener("click", () => {
  $("nav").classList.remove("open");
  $("menuToggle").setAttribute("aria-expanded", "false");
}));

// Password strength checker: all checks happen locally in this browser.
const passwordInput = $("passwordInput");
const rules = {
  length: $("lengthRule"), case: $("caseRule"),
  number: $("numberRule"), symbol: $("symbolRule")
};
function checkPassword() {
  const value = passwordInput.value;
  const checks = {
    length: value.length >= 12,
    case: /[a-zа-я]/.test(value) && /[A-ZА-Я]/.test(value),
    number: /\d/.test(value),
    symbol: /[^A-Za-zА-Яа-яЁё0-9]/.test(value)
  };
  Object.entries(checks).forEach(([key, ok]) => rules[key].classList.toggle("ok", ok));
  const score = Object.values(checks).filter(Boolean).length;
  const labels = ["Пока не проверен", "Очень слабый", "Слабый", "Средний", "Хороший"];
  $("strengthText").textContent = value ? labels[score] : labels[0];
  $("strengthText").style.color = score >= 3 ? "#269c74" : score === 2 ? "#d59a3c" : "#d16b6b";
  $("strengthBar").style.width = value ? `${score * 25}%` : "0";
  $("strengthBar").style.background = score >= 3 ? "#36b887" : score === 2 ? "#e8ad4e" : "#e17c7c";
}
passwordInput.addEventListener("input", checkPassword);
$("togglePassword").addEventListener("click", () => {
  const show = passwordInput.type === "password";
  passwordInput.type = show ? "text" : "password";
  $("togglePassword").setAttribute("aria-label", show ? "Скрыть пароль" : "Показать пароль");
});

// Scenario trainer
const scenarios = [
  {tag:"ПОДОЗРИТЕЛЬНОЕ СООБЩЕНИЕ",title:"«Ваш аккаунт будет заблокирован!»",text:"Тебе приходит сообщение якобы от службы поддержки: «Мы заметили подозрительную активность. Срочно перейдите по ссылке и подтвердите пароль, иначе аккаунт будет удалён через 10 минут».",options:["Перейти по ссылке и ввести пароль","Не переходить по ссылке, открыть официальный сайт или приложение самостоятельно","Переслать сообщение друзьям"],correct:1,explain:"Верно! Срочность и угроза блокировки — типичные приёмы давления. Проверяй уведомления только через официальный сайт или приложение, открытое самостоятельно."},
  {tag:"НЕОЖИДАННЫЙ ФАЙЛ",title:"«Скачай подарок!»",text:"В игровом чате незнакомец присылает архив с названием «Бесплатные бонусы» и просит отключить антивирус, чтобы файл установился.",options:["Отключить защиту и установить файл","Скачать архив, но не открывать его сразу","Не скачивать файл и пожаловаться на сообщение"],correct:2,explain:"Правильно. Неизвестные файлы могут содержать вредоносные программы. Просьба отключить антивирус — серьёзный тревожный сигнал."},
  {tag:"ЗАПРОС КОДА",title:"«Назови код из SMS»",text:"Человек представляется сотрудником поддержки и говорит, что для защиты аккаунта ему нужно продиктовать код подтверждения из SMS.",options:["Не сообщать код никому, завершить разговор и обратиться в поддержку самостоятельно","Продиктовать код, если собеседник знает твоё имя","Отправить только первые цифры кода"],correct:0,explain:"Именно так. Коды подтверждения — секрет. Настоящая поддержка не должна просить сообщать их собеседнику."},
  {tag:"ОБЩЕСТВЕННЫЙ WI-FI",title:"Покупка через открытую сеть",text:"Ты подключился к открытой Wi-Fi сети в кафе. Нужно срочно войти в важный аккаунт и оплатить покупку.",options:["Использовать любую сеть с похожим названием","По возможности переключиться на мобильный интернет и проверить HTTPS и адрес сайта","Отключить пароль на телефоне, чтобы сеть работала быстрее"],correct:1,explain:"Хороший выбор. Открытые сети могут быть поддельными или небезопасными. Для важных операций лучше использовать мобильный интернет или доверенную сеть."},
  {tag:"ЛИЧНЫЕ ДАННЫЕ",title:"Публикация фотографии",text:"Ты хочешь выложить фото нового пропуска или билета. На снимке видны фамилия, номер документа и QR-код.",options:["Опубликовать — это всего лишь фотография","Закрыть личные данные и коды либо не публиковать снимок","Отправить фото в несколько открытых чатов"],correct:1,explain:"Верно. Документы, QR-коды, адреса и номера могут раскрыть личную информацию. Перед публикацией проверяй фон и детали изображения."}
];
let scenarioIndex = 0, scenarioScore = 0, scenarioAnswered = false;
function renderScenario() {
  const s = scenarios[scenarioIndex];
  $("scenarioCounter").textContent = `СИТУАЦИЯ ${String(scenarioIndex+1).padStart(2,"0")} / 05`;
  $("scenarioTag").textContent = s.tag; $("scenarioTitle").textContent = s.title; $("scenarioText").textContent = s.text;
  $("scenarioScore").textContent = `Верных ответов: ${scenarioScore}`;
  $("scenarioDots").innerHTML = scenarios.map((_,i)=>`<span class="${i<scenarioIndex?'done':i===scenarioIndex?'active':''}"></span>`).join("");
  $("scenarioOptions").innerHTML = "";
  s.options.forEach((option,i)=>{
    const b=document.createElement("button"); b.className="scenario-option"; b.textContent=option;
    b.addEventListener("click",()=>answerScenario(i)); $("scenarioOptions").appendChild(b);
  });
  $("scenarioFeedback").hidden=true; $("scenarioFeedback").className="feedback";
  $("nextScenario").disabled=true; $("nextScenario").innerHTML = scenarioIndex===scenarios.length-1 ? "Завершить практику ✓" : 'Следующая ситуация <span>→</span>';
  scenarioAnswered=false;
}
function answerScenario(choice) {
  if(scenarioAnswered)return; scenarioAnswered=true;
  const s=scenarios[scenarioIndex], correct=choice===s.correct;
  if(correct)scenarioScore++;
  [...$("scenarioOptions").children].forEach((b,i)=>{
    b.disabled=true;if(i===s.correct)b.classList.add("correct");else if(i===choice)b.classList.add("wrong");
  });
  const f=$("scenarioFeedback");f.hidden=false;f.className=`feedback ${correct?'good':'bad'}`;
  f.textContent=(correct?"✓ Отлично! ":"✕ Не совсем. ")+s.explain;
  $("scenarioScore").textContent=`Верных ответов: ${scenarioScore}`;
  $("nextScenario").disabled=false;
}
$("nextScenario").addEventListener("click",()=>{
  if(scenarioIndex<scenarios.length-1){scenarioIndex++;renderScenario();}
  else {scenarioIndex=0;scenarioScore=0;renderScenario();$("scenarioTitle").textContent="Практика завершена!";$("scenarioText").textContent="Ты разобрал пять жизненных ситуаций. Попробуй пройти их ещё раз, чтобы закрепить навыки."; $("scenarioOptions").innerHTML="";$("scenarioFeedback").hidden=true;$("nextScenario").disabled=true;}
});
renderScenario();

// Knowledge quiz
const questions=[
 {q:"Какой пароль безопаснее?",a:["12345678","qwerty2026","R3ka!Most_91Z","имя + дата рождения"],c:2,why:"Длинный уникальный пароль с разными типами символов сложнее подобрать. Лучше использовать менеджер паролей."},
 {q:"Что такое фишинг?",a:["Способ ускорить интернет","Обман с целью получить личные данные","Обновление антивируса","Резервное копирование"],c:1,why:"Фишинг — это попытка выманить данные через поддельные сообщения, сайты или формы входа."},
 {q:"Можно ли сообщать кому-то код из SMS для входа?",a:["Да, если человек представился поддержкой","Да, если он знает моё имя","Нет, код должен оставаться секретным","Можно отправить скриншот"],c:2,why:"Код подтверждения позволяет войти или подтвердить действие. Никому его не сообщай."},
 {q:"Зачем нужна двухфакторная аутентификация?",a:["Чтобы добавить второй уровень проверки личности","Чтобы пароль стал короче","Чтобы отключить обновления","Чтобы скрыть профиль из поиска"],c:0,why:"Даже если пароль стал известен злоумышленнику, второй фактор может помешать входу."},
 {q:"Что делать с подозрительной ссылкой?",a:["Сразу открыть","Переслать всем знакомым","Проверить отправителя и адрес, не вводить данные на сомнительном сайте","Открыть в режиме инкогнито"],c:2,why:"Режим инкогнито не делает опасную ссылку безопасной. Лучше не переходить по сомнительным адресам."},
 {q:"Как безопаснее обновлять программы?",a:["Через случайные сайты","Через официальные магазины и встроенные механизмы обновления","По ссылке из неизвестного письма","Никак — обновления не нужны"],c:1,why:"Официальные источники снижают риск установки поддельного или заражённого программного обеспечения."},
 {q:"Что не стоит публиковать в открытом доступе?",a:["Общий отзыв о фильме","Личную информацию и фото документов","Ссылку на официальный сайт музея","Рисунок без личных данных"],c:1,why:"Документы, адреса, телефоны и другие личные данные могут быть использованы против тебя."},
 {q:"Что делать, если аккаунт мог быть взломан?",a:["Ничего не менять","Удалить все сообщения","С безопасного устройства сменить пароль, завершить неизвестные сеансы и включить 2FA","Сообщить свой пароль другу"],c:2,why:"Смени пароль через официальный сервис, выйди из неизвестных сеансов, проверь способы восстановления и включи 2FA."}
];
let quizIndex=0,quizScore=0,quizChoice=null;
function renderQuiz(){
 const q=questions[quizIndex];$("quizStep").textContent=`ВОПРОС ${quizIndex+1} ИЗ ${questions.length}`;$("quizPercent").textContent=`${Math.round((quizIndex+1)/questions.length*100)}%`;$("quizProgressBar").style.width=`${(quizIndex+1)/questions.length*100}%`;$("quizQuestion").textContent=q.q;$("quizAnswers").innerHTML="";
 q.a.forEach((answer,i)=>{const b=document.createElement("button");b.className="quiz-answer";b.innerHTML=`<span class="letter">${String.fromCharCode(65+i)}</span><span></span>`;b.querySelector("span:last-child").textContent=answer;b.addEventListener("click",()=>{quizChoice=i;document.querySelectorAll(".quiz-answer").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");$("quizNext").disabled=false;});$("quizAnswers").appendChild(b);});
 $("quizNext").textContent=quizIndex===questions.length-1?"Узнать результат ✓":"Ответить →";$("quizNext").disabled=true;quizChoice=null;$("quizQuestionArea").hidden=false;$("quizResult").hidden=true;
}
$("quizNext").addEventListener("click",()=>{
 if(quizChoice===null)return;
 if(quizChoice===questions[quizIndex].c)quizScore++;
 quizIndex++;
 if(quizIndex<questions.length)renderQuiz();else showQuizResult();
});
function showQuizResult(){
 $("quizQuestionArea").hidden=true;$("quizResult").hidden=false;
 const pct=Math.round(quizScore/questions.length*100);
 const message=pct>=88?"Отличный результат! Ты хорошо ориентируешься в цифровой безопасности. Продолжай применять эти привычки.":pct>=63?"Хорошая база! Повтори темы, в которых сомневался, и закрепи правила на практике.":"Это хорошая возможность научиться новому. Вернись к разделам сайта и попробуй тест ещё раз.";
 $("quizResult").innerHTML=`<div class="eyebrow">ТВОЙ РЕЗУЛЬТАТ</div><div class="quiz-result-score">${quizScore}<small> / ${questions.length}</small></div><h3>${pct>=88?"Отличная работа!":pct>=63?"Уже неплохо!":"Продолжай учиться!"}</h3><p class="quiz-result-text">${message}</p><button class="btn btn-primary" id="retryQuiz">Пройти ещё раз ↻</button>`;
 $("retryQuiz").addEventListener("click",()=>{quizIndex=0;quizScore=0;renderQuiz();});
}
renderQuiz();
