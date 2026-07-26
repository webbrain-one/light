const header = document.querySelector('.site-header');
const introAudio = document.querySelector('#intro-audio');
const soundToggle = document.querySelector('.sound-toggle');
const introButtons = document.querySelectorAll('.js-play-intro');
const soundLabel = document.querySelector('.sound-label');
const cursorGlow = document.querySelector('.cursor-glow');

const setPlaybackUI = (playing) => {
  soundToggle.classList.toggle('is-playing', playing);
  soundToggle.setAttribute('aria-pressed', String(playing));
  soundToggle.setAttribute('aria-label', playing ? '暂停背景音乐' : '播放背景音乐');
  soundLabel.textContent = playing ? '暂停声音' : '开启声音';
  introButtons.forEach((button) => {
    button.classList.toggle('is-playing', playing);
    button.querySelector('span:last-child').textContent = playing ? '暂停序曲' : '聆听序曲';
  });
};

const toggleIntro = async () => {
  if (introAudio.paused) {
    try {
      introAudio.volume = 0.55;
      await introAudio.play();
      setPlaybackUI(true);
    } catch (error) {
      setPlaybackUI(false);
    }
  } else {
    introAudio.pause();
    setPlaybackUI(false);
  }
};

soundToggle.addEventListener('click', toggleIntro);
introButtons.forEach((button) => button.addEventListener('click', toggleIntro));
introAudio.addEventListener('pause', () => setPlaybackUI(false));
introAudio.addEventListener('play', () => setPlaybackUI(true));

document.querySelectorAll('.key').forEach((key) => {
  key.addEventListener('click', () => {
    const note = new Audio(key.dataset.note);
    note.volume = 0.75;
    note.play().catch(() => {});
    key.classList.add('is-active');
    window.setTimeout(() => key.classList.remove('is-active'), 260);
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px' });

document.querySelectorAll('.reveal').forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
  revealObserver.observe(element);
});

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 24);
}, { passive: true });

if (window.matchMedia('(pointer: fine)').matches) {
  window.addEventListener('pointermove', (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }, { passive: true });
} else {
  cursorGlow.remove();
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

window.addEventListener('load', () => {
  if (!window.location.hash) return;
  const target = document.querySelector(window.location.hash);
  if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
});