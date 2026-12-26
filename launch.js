(() => {
  const tabs = Array.from(document.querySelectorAll('[role="tab"][data-device]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  const devices = ['iphone','android','pc'];
  const key = 'street-flow-device';
  const getDevice = () => {
    const ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/i.test(ua) || (/Mac/i.test(ua) && navigator.maxTouchPoints > 1)) return 'iphone';
    if (/Android/i.test(ua)) return 'android';
    return 'pc';
  };
  let saved = null;
  try { saved = localStorage.getItem(key); } catch {}
  const query = new URLSearchParams(location.search).get('device');
  function select(device, focus=false) {
    if (!devices.includes(device)) return;
    tabs.forEach(tab => {
      const current = tab.dataset.device === device;
      tab.classList.toggle('active', current);
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
      if (current && focus) tab.focus();
    });
    panels.forEach(panel => panel.hidden = panel.id !== 'panel-' + device);
    try { localStorage.setItem(key, device); } catch {}
    const status = document.getElementById('copy-status');
    if(status) status.textContent = '';
  }
  select(devices.includes(query) ? query : devices.includes(saved) ? saved : getDevice());
  tabs.forEach(tab => {
    tab.addEventListener('click', () => select(tab.dataset.device));
    tab.addEventListener('keydown', ev => {
      const index = devices.indexOf(tab.dataset.device);
      let next = -1;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (index+1)%devices.length;
      else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (index+devices.length-1)%devices.length;
      else if (ev.key === 'Home') next = 0;
      else if (ev.key === 'End') next = devices.length-1;
      if(next >= 0) {ev.preventDefault();select(devices[next], true);}
    });
  });
  const url = new URL('./play.html',location.href).href;
  document.querySelectorAll('.copy-link').forEach(button => button.addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch {}
    if(!ok) {
      const input=document.createElement('textarea');
      input.value=url;input.readOnly=true;
      input.style.position='fixed';input.style.opacity='0';document.body.appendChild(input);
      input.focus();input.select();
      try {ok=document.execCommand('copy');}catch{}
      input.remove();
      button.focus();
    }
    const status = document.getElementById('copy-status');
    if(ok) {
      status.textContent='Ссылка скопирована';
      button.classList.add('copied');
      const original=button.innerHTML;
      button.innerHTML='<svg class="icon"><use href="#i-check"></use></svg>Скопировано';
      setTimeout(()=>{button.innerHTML=original;button.classList.remove('copied')},1700);
    } else { status.textContent='Скопируйте адрес вручную: '+url; }
  }));
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
