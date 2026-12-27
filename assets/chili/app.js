'use strict';

document.documentElement.classList.add('js');

const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeMenu() {
  header.classList.remove('menu-is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  menuButton.title = 'Открыть меню';
}

menuButton.hidden = false;
menuButton.addEventListener('click', event => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  header.classList.toggle('menu-is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  menuButton.title = open ? 'Закрыть меню' : 'Открыть меню';
  if (open && event.detail === 0) navigation.querySelector('a').focus();
});
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-is-open')) {
    closeMenu();
    menuButton.focus();
  }
});
window.matchMedia('(max-width: 930px)').addEventListener('change', closeMenu);
document.addEventListener('focusin', event => {
  if (header.classList.contains('menu-is-open') && !header.contains(event.target)) closeMenu();
});

if (document.getElementById('qr-dialog')) {
  const dialog = document.querySelector('#qr-dialog');
  const status = document.querySelector('#copy-status');
  const copyButton = document.querySelector('#copy-bot-link');
  let dialogOpener;

  if (typeof dialog.showModal === 'function') {
    document.querySelectorAll('[data-open-qr]').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        dialogOpener = button;
        status.textContent = '';
        closeMenu();
        dialog.showModal();
        document.body.classList.add('modal-open');
      });
    });
    document.querySelector('[data-close-qr]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      dialogOpener?.focus();
    });
  }

  copyButton.addEventListener('click', async () => {
    copyButton.disabled = true;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(copyButton.dataset.url);
      status.textContent = 'Ссылка скопирована';
    } catch {
      status.textContent = 'Копирование недоступно. Ссылка на бота находится выше.';
    } finally {
      copyButton.disabled = false;
    }
  });
}

// Both menus and the QR dialog are usable without a connection to the account API.
const menuIcon = menuButton.querySelector('use');
const updateIcon = () => menuIcon.setAttribute('href', menuButton.getAttribute('aria-expanded') === 'true' ? '#cross' : '#bars');
new MutationObserver(updateIcon).observe(menuButton, {attributes:true, attributeFilter:['aria-expanded']});
document.addEventListener('click', event => {
  if (header.classList.contains('menu-is-open') && (!header.contains(event.target) || event.target.closest('.brand'))) closeMenu();
});

if (document.getElementById('devices')?.querySelector('[data-os]')) {
  const setup = {
    ios: ['iPhone', 'и перейди в App Store, чтобы установить приложение на iPhone.', 'В Happ нажми «+», добавь ссылку из буфера обмена и разреши добавить конфигурацию VPN. Выбери сервер и подключись.'],
    android: ['Android', 'и выбери Android. Установи приложение для своего смартфона.', 'В Happ нажми «+», добавь ссылку из буфера обмена. Выбери сервер и подтверди запрос Android на VPN-подключение.'],
    windows: ['Windows', 'и скачай установщик для Windows. После установки запусти Happ.', 'В Happ нажми «+» и добавь ссылку из буфера обмена. Выбери сервер и включи VPN.'],
    mac: ['macOS', 'и выбери версию для macOS. Установи Happ на Mac.', 'В Happ добавь ссылку из буфера обмена. Выбери сервер и разреши добавить конфигурацию VPN в macOS.']
  };
  function switcher(kind, initial, render) {
    const selector='[data-'+kind+']';
    const options=[...document.querySelectorAll(selector)];
    function set(key) {
      options.forEach(b => b.setAttribute('aria-pressed',String(b.dataset[kind]===key)));
      render(key);
    }
    options.forEach((b,i) => {
      b.addEventListener('click',()=>set(b.dataset[kind]));
      b.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();
        const next = options[(i+(e.key==='ArrowRight'?1:-1)+options.length)%options.length];
        next.focus();
        set(next.dataset[kind]);
      });
    });
    set(initial);
  }
  const ua = navigator.userAgent;
  const platform = /Android/i.test(ua)?'android':/Windows/i.test(ua)?'windows':/Macintosh/i.test(ua)&&navigator.maxTouchPoints<2?'mac':'ios';
  switcher('os',platform,key=>{
    const [device,info,action] = setup[key];
    document.querySelector('.demo').dataset.device = key;
    document.getElementById('client-title').textContent='Happ для '+device;
    document.getElementById('client-info').textContent=info;
    document.getElementById('client-action').textContent=action;
  });
}
