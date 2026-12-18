
// ======================================================
// ЧАСЫ НА ПАНЕЛИ ЗАДАЧ
// ======================================================

const clock = document.getElementById('clock');

function updateClock() {
  if (!clock) return;

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  clock.textContent = `${hh}:${mm}`;
}

updateClock();
setInterval(updateClock, 10000);


// ======================================================
// СИСТЕМНОЕ ОКНО
// ======================================================

const modal = document.getElementById('modal');
const modalWin = modal?.querySelector('.modal__win');
const modalTitle = document.getElementById('modalTitle');
const modalIcon = document.getElementById('modalIcon');
const modalIconWrap = document.getElementById('modalIconWrap');
const modalContent = document.getElementById('modalContent');

let lastFocus = null;

function showModal(title, content, type = 'info') {
  if (!modal || !modalWin || !modalContent) return;

  lastFocus = document.activeElement;

  modalTitle.textContent = title;
  modalContent.innerHTML = '';

  if (type === 'image') {
    const img = document.createElement('img');

    img.src = content;
    img.alt = title;
    img.className = 'modal-image';

    img.onerror = () => {
      modalContent.textContent = 'Не удалось загрузить изображение. Проверьте путь к файлу.';
    };

    modalContent.appendChild(img);

    modalIconWrap.style.display = 'none';
    modalWin.classList.add('modal__win--wide');
    modalWin.classList.add('modal__win--image');

  } else {
    modalContent.textContent = content;

    modalIcon.setAttribute(
      'href',
      type === 'error' ? '#i-error' : '#i-info'
    );

    modalIconWrap.style.display = '';

    modalWin.classList.remove('modal__win--wide');
    modalWin.classList.remove('modal__win--image');
  }

  modal.hidden = false;

  const closeButton = modal.querySelector('[data-close]');
  if (closeButton) closeButton.focus();
}

function hideModal() {
  if (!modal) return;

  modal.hidden = true;

  if (modalWin) {
    modalWin.classList.remove('modal__win--image');
    modalWin.classList.remove('modal__win--wide');
  }

  if (lastFocus && typeof lastFocus.focus === 'function') {
    lastFocus.focus();
  }
}

// Закрытие кнопками
if (modal) {
  modal.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', hideModal);
  });

  // Закрытие при нажатии на затемнение
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      hideModal();
    }
  });
}

// Закрытие клавишей Escape
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal && !modal.hidden) {
    hideModal();
  }
});


// ======================================================
// КНОПКИ ОКОН: СВЕРНУТЬ, РАЗВЕРНУТЬ, ЗАКРЫТЬ
// ======================================================

document.querySelectorAll('.windows .win').forEach((win) => {
  win.querySelectorAll('.ctl').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.act;

      if (act === 'min') {
        win.classList.toggle('win--min');

      } else if (act === 'max') {
        win.classList.toggle('win--max');

      } else if (act === 'close') {
        showModal(
          'Ошибка',
          'Это окно закрыть нельзя: без него лабу не зачтут. Можно только свернуть.',
          'error'
        );
      }
    });
  });
});


// ======================================================
// МЕНЮ И КНОПКА «ПУСК»
// ======================================================

const start = document.getElementById('start');
const nav = document.getElementById('nav');

const links = document.querySelectorAll(
  '.nav__link, .icon[href^="#"]'
);

const isPhone = () =>
  window.matchMedia('(max-width: 640px)').matches;

function closeMenu() {
  if (!nav || !start) return;

  nav.classList.remove('open');
  start.setAttribute('aria-expanded', 'false');
}

if (start && nav) {
  start.addEventListener('click', () => {
    if (isPhone()) {
      const opened = nav.classList.toggle('open');

      start.setAttribute('aria-expanded', String(opened));
    } else {
      const home = document.getElementById('home');

      if (home) {
        home.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });

  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target) && !start.contains(event.target)) {
      closeMenu();
    }
  });
}

// Переходы по разделам
links.forEach((link) => {
  link.addEventListener('click', () => {
    const href = link.getAttribute('href');

    if (!href || !href.startsWith('#')) return;

    const target = document.querySelector(href);

    if (target) {
      target.classList.remove('win--min');
    }

    closeMenu();
  });
});


// ======================================================
// ПОДСВЕТКА АКТИВНОГО РАЗДЕЛА
// ======================================================

const navLinks = document.querySelectorAll('.nav__link');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      }
    });
  }, {
    rootMargin: '-45% 0px -50% 0px'
  });

  document.querySelectorAll('.windows .win').forEach((win) => {
    observer.observe(win);
  });
}


// ======================================================
// ГРАФИК: КНОПКА «ПОВТОРИТЬ»
// ======================================================

const plot = document.getElementById('plot');
const replay = document.getElementById('replay');

if (plot && replay) {
  replay.addEventListener('click', () => {
    plot.classList.remove('run');

    void plot.getBoundingClientRect();

    plot.classList.add('run');
  });
}


// ======================================================
// ПРОСМОТР КАРТИНОК ИЗ ПАПКИ «ПРОЕКТЫ»
// ======================================================

const files = document.querySelectorAll('.file');

files.forEach((file) => {
  file.addEventListener('click', (event) => {
    // Запрещаем браузеру переходить по ссылке на картинку
    event.preventDefault();

    const imagePath = file.getAttribute('href');
    const imageTitle = file.dataset.title || 'Изображение';

    if (!imagePath) return;

    // Открываем картинку внутри окна сайта
    showModal(imageTitle, imagePath, 'image');
  });
});

// Количество файлов
const filesCount = document.getElementById('filesCount');

if (filesCount) {
  filesCount.textContent = 'Объектов: ' + files.length;
}


// ======================================================
// ВАЛИДАЦИЯ И ОТПРАВКА ФОРМЫ
// ======================================================

const form = document.getElementById('form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('message');

function setError(input, errorId, text) {
  const errorElement = document.getElementById(errorId);

  if (errorElement) {
    errorElement.textContent = text;
  }

  if (input) {
    input.classList.toggle('invalid', text !== '');
  }
}

if (form && nameInput && emailInput && messageInput) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();

    const problems = [];

    // Проверка имени
    if (name === '') {
      setError(nameInput, 'nameError', 'Введите имя');
      problems.push('не указано имя');
    } else {
      setError(nameInput, 'nameError', '');
    }

    // Проверка email
    if (email === '') {
      setError(emailInput, 'emailError', 'Введите email');
      problems.push('не указан email');

    } else if (!emailInput.validity.valid) {
      setError(emailInput, 'emailError', 'Некорректный email');
      problems.push('неверный адрес почты');

    } else {
      setError(emailInput, 'emailError', '');
    }

    // Проверка сообщения
    if (message === '') {
      setError(messageInput, 'messageError', 'Напишите сообщение');
      problems.push('пустое сообщение');
    } else {
      setError(messageInput, 'messageError', '');
    }

    // Если есть ошибки, прекращаем отправку
    if (problems.length > 0) {
      showModal(
        'Ошибка',
        'Письмо не отправлено: ' + problems.join(', ') + '.',
        'error'
      );

      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');

    if (submitButton) {
      submitButton.disabled = true;
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: {
          'Accept': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Ошибка отправки');
      }

      showModal(
        'Почта',
        `Сообщение успешно отправлено. Спасибо, ${name}!`,
        'info'
      );

      form.reset();

    } catch (error) {
      showModal(
        'Ошибка',
        'Не удалось отправить сообщение. Попробуйте позже.',
        'error'
      );

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
}
