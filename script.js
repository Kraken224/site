// ===== Часы на панели задач =====
const clock = document.getElementById('clock');

function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  clock.textContent = `${hh}:${mm}`;
}

updateClock();
setInterval(updateClock, 10000);

// ===== Системное окно (ошибки, сообщения, просмотр картинок) =====
const modal = document.getElementById('modal');
const modalWin = modal.querySelector('.modal__win');
const modalTitle = document.getElementById('modalTitle');
const modalIcon = document.getElementById('modalIcon');
const modalIconWrap = document.getElementById('modalIconWrap');
const modalContent = document.getElementById('modalContent');
let lastFocus = null;

// type: 'info' | 'error' | 'image'

function showModal(title, content, type = 'info') {
  lastFocus = document.activeElement;
  modalTitle.textContent = title;
  modalContent.innerHTML = '';

  if (type === 'image') {
    const img = document.createElement('img');
    img.src = content;
    img.alt = title;
    img.className = 'modal-image';

    modalContent.appendChild(img);
    modalIconWrap.style.display = 'none';
    modalWin.classList.add('modal__win--wide');
    modalWin.classList.add('modal__win--image');
  } else {
    modalContent.textContent = content;
    modalIcon.setAttribute('href', type === 'error' ? '#i-error' : '#i-info');
    modalIconWrap.style.display = '';
    modalWin.classList.remove('modal__win--wide');
    modalWin.classList.remove('modal__win--image');
  }

  modal.hidden = false;
  modal.querySelector('.btn').focus();
}


  if (type === 'image') {
    const img = document.createElement('img');
    img.src = content;
    img.alt = title;
    modalContent.appendChild(img);
    modalIconWrap.style.display = 'none';
    modalWin.classList.add('modal__win--wide');
  } else {
    modalContent.textContent = content;
    modalIcon.setAttribute('href', type === 'error' ? '#i-error' : '#i-info');
    modalIconWrap.style.display = '';
    modalWin.classList.remove('modal__win--wide');
  }

  modal.hidden = false;
  modal.querySelector('.btn').focus();
}

function hideModal() {
  modal.hidden = true;
  if (lastFocus) lastFocus.focus();
}

modal.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', hideModal));
modal.addEventListener('click', (e) => {
  if (e.target === modal) hideModal(); // клик по затемнению
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.hidden) hideModal();
});

// ===== Кнопки окон: свернуть, развернуть, закрыть =====
document.querySelectorAll('.windows .win').forEach((win) => {
  win.querySelectorAll('.ctl').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.act;
      if (act === 'min') {
        win.classList.toggle('win--min');
      } else if (act === 'max') {
        win.classList.toggle('win--max');
      } else if (act === 'close') {
        showModal('Ошибка', 'Это окно закрыть нельзя: без него лабу не зачтут. Можно только свернуть.', 'error');
      }
    });
  });
});

// ===== Меню: панель задач и кнопка «Пуск» =====
const start = document.getElementById('start');
const nav = document.getElementById('nav');
const links = document.querySelectorAll('.nav__link, .icon[href^="#"]');
const isPhone = () => window.matchMedia('(max-width: 640px)').matches;

function closeMenu() {
  nav.classList.remove('open');
  start.setAttribute('aria-expanded', 'false');
}

start.addEventListener('click', () => {
  if (isPhone()) {
    const open = nav.classList.toggle('open');
    start.setAttribute('aria-expanded', String(open));
  } else {
    // на компьютере «Пуск» возвращает наверх
    document.getElementById('home').scrollIntoView({ behavior: 'smooth' });
  }
});

document.addEventListener('click', (e) => {
  if (!nav.contains(e.target) && !start.contains(e.target)) closeMenu();
});

// При переходе к разделу разворачиваем окно, если оно было свёрнуто
links.forEach((link) => {
  link.addEventListener('click', () => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) target.classList.remove('win--min');
    closeMenu();
  });
});

// Подсвечиваем на панели задач раздел, который сейчас на экране
const navLinks = document.querySelectorAll('.nav__link');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((l) => {
        l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });

document.querySelectorAll('.windows .win').forEach((win) => observer.observe(win));

// ===== График: кнопка «Повторить» перезапускает анимацию =====
const plot = document.getElementById('plot');
document.getElementById('replay').addEventListener('click', () => {
  plot.classList.remove('run');
  void plot.getBoundingClientRect(); // сброс, чтобы анимация началась заново
  plot.classList.add('run');
});

// ===== Просмотр файлов из папки «Проекты» =====
document.querySelectorAll('.file').forEach((file) => {
  file.addEventListener('click', (e) => {
    e.preventDefault();
    showModal(file.dataset.title, file.getAttribute('href'), 'image');
  });
});

document.getElementById('filesCount').textContent =
  'Объектов: ' + document.querySelectorAll('.file').length;


// ===== Валидация и отправка формы =====
const form = document.getElementById('form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('message');

function setError(input, errorId, text) {
  document.getElementById(errorId).textContent = text;
  input.classList.toggle('invalid', text !== '');
}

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

  if (problems.length > 0) {
    showModal(
      'Ошибка',
      'Письмо не отправлено: ' + problems.join(', ') + '.',
      'error'
    );
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;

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
    submitButton.disabled = false;
  }
});
