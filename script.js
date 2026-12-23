document.getElementById('year').textContent = new Date().getFullYear();

// Impronta SHA-256 in tempo reale
const msg = document.getElementById('msg');
if (msg) {
  const out = document.getElementById('digest');
  const update = async () => {
    if (!crypto.subtle) { out.textContent = 'Disponibile quando il sito è aperto in HTTPS.'; return; }
    const value = msg.value;
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    if (value === msg.value) out.textContent = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  };
  msg.addEventListener('input', update);
  update();
}

// Repository da GitHub
const grid = document.getElementById('repos');
if (grid) {
  const selected = ['Vault_University-LM', 'Vault_University-LT', 'Scrapy_Pokedex-Project', 'Laboratorio-Data-Mining', 'Progetto-Ingegneria-del-Software', 'ChatAppPro---Progetto-Tesi-di-Laurea'];
  const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });

  fetch('https://api.github.com/users/Mariochiappini1996/repos?per_page=100')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => {
      const repos = data.filter(r => selected.includes(r.name)).sort((a, b) => b.pushed_at.localeCompare(a.pushed_at));
      if (!repos.length) throw new Error('vuoto');
      const cards = repos.map(r => {
        const a = el('a', '');
        Object.assign(a, { className: 'repo', href: r.html_url, target: '_blank', rel: 'noopener' });
        a.dataset.lang = r.language || 'Altro';
        a.append(el('h3', r.name.replace(/[-_]+/g, ' ')), el('p', r.description || 'Codice e dettagli nel repository.'), el('small', a.dataset.lang));
        a.addEventListener('pointermove', e => {
          const b = a.getBoundingClientRect();
          a.style.setProperty('--x', `${e.clientX - b.left}px`);
          a.style.setProperty('--y', `${e.clientY - b.top}px`);
        });
        return a;
      });
      grid.replaceChildren(...cards);

      const filters = document.getElementById('filters');
      ['Tutti', ...new Set(cards.map(c => c.dataset.lang))].forEach((lang, i) => {
        const button = el('button', lang);
        button.type = 'button';
        button.setAttribute('aria-pressed', i === 0);
        button.onclick = () => {
          filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
          cards.forEach(c => c.hidden = i !== 0 && c.dataset.lang !== lang);
        };
        filters.append(button);
      });
    })
    .catch(() => {
      const a = el('a', 'Guarda i repository su GitHub');
      a.href = 'https://github.com/Mariochiappini1996';
      grid.replaceChildren(el('p', 'Non riesco a caricare i repository. '), a);
    });
}
