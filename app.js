const TASKS = [
  {
    title: 'Привет, мир!',
    description: 'Напиши функцию `hello()`, которая выводит на экран строку `"Привет, мир!"`. Используй `print`.',
    starter: 'def hello():\n    ',
  },
  {
    title: 'Сложение двух чисел',
    description: 'Напиши функцию `add(a, b)`, которая возвращает сумму двух чисел.',
    starter: 'def add(a, b):\n    ',
  },
  {
    title: 'Приветствие',
    description: 'Напиши функцию `greet(name)`, которая выводит `"Привет, {name}!"` с помощью `print`.',
    starter: 'def greet(name):\n    ',
  },
  {
    title: 'Квадрат числа',
    description: 'Напиши функцию `square(n)`, которая возвращает квадрат числа n (n * n).',
    starter: 'def square(n):\n    ',
  },
  {
    title: 'Чётное или нечётное',
    description: 'Напиши функцию `is_even(n)`, которая возвращает `True`, если число чётное, и `False` — если нечётное.',
    starter: 'def is_even(n):\n    ',
  },
  {
    title: 'Длина строки',
    description: 'Напиши функцию `string_length(s)`, которая возвращает длину строки s. Используй `len()`.',
    starter: 'def string_length(s):\n    ',
  },
];

let currentTaskIndex = 0;
const inputEl = document.getElementById('code-input');
const outputEl = document.getElementById('output');
const runBtn = document.getElementById('run-btn');
const taskTitle = document.getElementById('task-title');
const taskDesc = document.getElementById('task-description');
const nextBtn = document.getElementById('next-btn');
const hintBtn = document.getElementById('hint-btn');

function loadTask(index) {
  const task = TASKS[index];
  taskTitle.textContent = `Задача ${index + 1}: ${task.title}`;
  taskDesc.textContent = task.description;
  inputEl.value = task.starter;
  outputEl.innerHTML = '';
  runBtn.disabled = false;
  runBtn.textContent = 'Отправить на проверку';
}

const SYSTEM_PROMPT = `Ты — тьютор по Python. Проверь код ученика и дай обратную связь.

Правила проверки:
- Код должен быть синтаксически корректным Python.
- Функция должна иметь правильное название.
- Функция должна возвращать правильный результат для любых входных данных.

Формат ответа:
1. Результат: ✅ Принято или ❌ Ошибка
2. Ошибки: описание ошибок (если есть)
3. Объяснение: что не так и как исправить
4. Подсказка: небольшая подсказка (без готового решения)

Будь дружелюбным и понятным. Отвечай на русском языке.`;

async function checkCode() {
  const code = inputEl.value.trim();
  if (!code) return;

  runBtn.disabled = true;
  runBtn.textContent = 'Проверяем...';
  outputEl.innerHTML = '<div class="loading">⏳ Проверка...</div>';

  try {
    const task = TASKS[currentTaskIndex];
    const userMessage = `Задача: ${task.title}\n\nОписание: ${task.description}\n\nКод ученика:\n\`\`\`python\n${code}\n\`\`\``;

    const reply = await aiChat([
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ]);

    outputEl.innerHTML = `<div class="feedback">${formatAI(reply)}</div>`;
  } catch (err) {
    outputEl.innerHTML = `<div class="error">⚠️ Ошибка: ${err.message}</div>`;
  } finally {
    runBtn.disabled = false;
    runBtn.textContent = 'Отправить на проверку';
  }
}

async function getHint() {
  const task = TASKS[currentTaskIndex];
  outputEl.innerHTML = '<div class="loading">⏳ Думаю над подсказкой...</div>';

  try {
    const reply = await aiChat([
      {
        role: 'system',
        content: 'Ты — тьютор по Python. Дай короткую подсказку к задаче, НЕ пиши готовое решение. Намекни, что использовать, в какую сторону думать. Отвечай на русском, 1-3 предложения.',
      },
      {
        role: 'user',
        content: `Задача: ${task.title}\n\nОписание: ${task.description}`,
      },
    ]);
    outputEl.innerHTML = `<div class="feedback"><strong>💡 Подсказка:</strong><br>${formatAI(reply)}</div>`;
  } catch (err) {
    outputEl.innerHTML = `<div class="error">⚠️ Ошибка: ${err.message}</div>`;
  }
}

function formatAI(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>')
    .replace(/```(\w*)/g, '<pre><code>')
    .replace(/```/g, '</code></pre>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^✅/gm, '<span class="ok">✅</span>')
    .replace(/^❌/gm, '<span class="fail">❌</span>');
}

function nextTask() {
  currentTaskIndex = (currentTaskIndex + 1) % TASKS.length;
  loadTask(currentTaskIndex);
}

runBtn.addEventListener('click', checkCode);
nextBtn.addEventListener('click', nextTask);
hintBtn.addEventListener('click', getHint);

loadTask(0);
