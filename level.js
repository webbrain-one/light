const pageHeader = document.querySelector('.site-header');
const pageAudio = document.querySelector('#page-audio');
const pageSoundButton = document.querySelector('.sound-toggle');
const pageSoundLabel = document.querySelector('.sound-label');
const trackButton = document.querySelector('.track-button');
const copyButtons = document.querySelectorAll('.copy-link');

const updateAudioState = (playing) => {
  if (pageSoundButton) {
    pageSoundButton.classList.toggle('is-playing', playing);
    pageSoundButton.setAttribute('aria-pressed', String(playing));
    pageSoundButton.setAttribute('aria-label', playing ? '暂停本关音乐' : '播放本关音乐');
  }
  if (pageSoundLabel) pageSoundLabel.textContent = playing ? '暂停声音' : '本关声音';
  if (trackButton) trackButton.classList.toggle('is-playing', playing);
};

const togglePageAudio = async () => {
  if (!pageAudio) return;
  if (pageAudio.paused) {
    try {
      pageAudio.volume = 0.55;
      await pageAudio.play();
    } catch (error) {
      updateAudioState(false);
    }
  } else {
    pageAudio.pause();
  }
};

pageSoundButton?.addEventListener('click', togglePageAudio);
trackButton?.addEventListener('click', togglePageAudio);
pageAudio?.addEventListener('play', () => updateAudioState(true));
pageAudio?.addEventListener('pause', () => updateAudioState(false));

const levelReveal = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      levelReveal.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -32px' });

document.querySelectorAll('.reveal').forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 3, 2) * 80}ms`;
  levelReveal.observe(element);
});

window.addEventListener('scroll', () => {
  pageHeader?.classList.toggle('scrolled', window.scrollY > 24);
}, { passive: true });

copyButtons.forEach((button) => {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      const previous = button.textContent;
      button.textContent = '已复制 / COPIED';
      window.setTimeout(() => { button.textContent = previous; }, 1400);
    } catch (error) {
      window.prompt('复制链接', value);
    }
  });
});
