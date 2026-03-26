const revealItems = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.16 });
revealItems.forEach(item => revealObserver.observe(item));

const counters = document.querySelectorAll('[data-counter]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const end = Number(el.dataset.counter);
    const suffix = el.dataset.suffix || '';
    let start = 0;
    const step = Math.max(1, Math.ceil(end / 45));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        el.textContent = end + suffix;
        clearInterval(timer);
      } else {
        el.textContent = start + suffix;
      }
    }, 22);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.35 });
counters.forEach(el => counterObserver.observe(el));

const switchBtns = document.querySelectorAll('.switch-btn');
switchBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    const parent = btn.closest('[data-switch-group]');
    parent.querySelectorAll('.switch-btn').forEach(x => x.classList.remove('active'));
    parent.querySelectorAll('.switch-panel').forEach(x => x.classList.remove('active'));
    btn.classList.add('active');
    parent.querySelector(`#${target}`)?.classList.add('active');
  });
});

const bars = document.querySelectorAll('.bar-fill');
const barObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.width = entry.target.dataset.width;
      barObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
bars.forEach(bar => barObserver.observe(bar));

const flipCards = document.querySelectorAll('.flip-card');
flipCards.forEach(card => {
  card.querySelectorAll('[data-flip]').forEach(btn => {
    btn.addEventListener('click', () => card.classList.toggle('flipped'));
  });
});

const quizData = [
  {
    q: 'Как часто короткие видео влияют на то, что хочется повторить, купить или срочно обсудить?',
    a: [
      ['Почти не влияют', 0],
      ['Иногда ловлю себя на этом', 1],
      ['Часто — особенно если это тренд', 2]
    ]
  },
  {
    q: 'Насколько важно, как выглядит жизнь у блогеров, которых ты смотришь?',
    a: [
      ['Скорее как фон', 0],
      ['Иногда сравниваю с собой', 1],
      ['Заметно влияет на ожидания от себя', 2]
    ]
  },
  {
    q: 'Что происходит после нескольких часов ленты подряд?',
    a: [
      ['Ничего особенного', 0],
      ['Сложнее сосредоточиться', 1],
      ['Хочется ещё, а внимание рассыпается', 2]
    ]
  },
  {
    q: 'Если тренд резко набирает популярность, какова вероятность, что ты тоже включишься?',
    a: [
      ['Низкая', 0],
      ['Средняя', 1],
      ['Высокая', 2]
    ]
  },
  {
    q: 'Как TikTok чаще всего влияет на настроение?',
    a: [
      ['Почти никак', 0],
      ['Иногда поднимает или портит', 1],
      ['Настроение реально завязано на ленту', 2]
    ]
  }
];

const quizRoot = document.querySelector('[data-quiz-root]');
if (quizRoot) {
  const progressBar = quizRoot.querySelector('.progress-bar');
  const stepLabel = quizRoot.querySelector('[data-step]');
  const questionBox = quizRoot.querySelector('[data-question]');
  const answersBox = quizRoot.querySelector('[data-answers]');
  const resultBox = quizRoot.querySelector('[data-result]');
  const restartBtn = quizRoot.querySelector('[data-restart]');
  const nextBtn = quizRoot.querySelector('[data-next]');

  let index = 0;
  let score = 0;
  let selected = null;

  function renderQuestion() {
    selected = null;
    const item = quizData[index];
    stepLabel.textContent = `Вопрос ${index + 1} из ${quizData.length}`;
    questionBox.textContent = item.q;
    progressBar.style.width = `${(index / quizData.length) * 100}%`;
    answersBox.innerHTML = '';
    item.a.forEach(([text, value]) => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.textContent = text;
      btn.addEventListener('click', () => {
        answersBox.querySelectorAll('.answer-btn').forEach(x => x.classList.remove('selected'));
        btn.classList.add('selected');
        selected = value;
      });
      answersBox.appendChild(btn);
    });
    nextBtn.textContent = index === quizData.length - 1 ? 'Показать результат' : 'Дальше';
  }

  function showResult() {
    progressBar.style.width = '100%';
    const resultTitle = resultBox.querySelector('[data-result-title]');
    const resultText = resultBox.querySelector('[data-result-text]');
    let title = '';
    let text = '';

    if (score <= 3) {
      title = 'Низкая зависимость от трендов';
      text = 'Лента скорее дополняет фон, чем управляет решениями. Но даже при этом короткий формат влияет на внимание и скорость переключения.';
    } else if (score <= 7) {
      title = 'Влияние заметно';
      text = 'TikTok влияет не напрямую, а через привычки: быстрее реагируешь на тренды, чаще сравниваешь себя с чужой картинкой и реже задерживаешься на длинном контенте.';
    } else {
      title = 'Высокая включённость в медиапоток';
      text = 'Платформа ощутимо влияет на настроение, ожидания от себя и поведение. Это не обязательно плохо, но такая среда уже задаёт ритм внимания и реакций.';
    }

    resultTitle.textContent = title;
    resultText.textContent = text;
    resultBox.classList.add('show');
    nextBtn.style.display = 'none';
  }

  nextBtn?.addEventListener('click', () => {
    if (selected === null) return;
    score += selected;
    if (index === quizData.length - 1) {
      showResult();
      return;
    }
    index += 1;
    renderQuestion();
  });

  restartBtn?.addEventListener('click', () => {
    index = 0;
    score = 0;
    selected = null;
    resultBox.classList.remove('show');
    nextBtn.style.display = 'inline-flex';
    renderQuestion();
  });

  renderQuestion();
}
