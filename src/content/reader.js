// Painel de leitura: mostra os blocos extraídos e lê em voz alta.
// Roda como content script injetado pelo popup. Rodar de novo fecha o painel.

(async () => {
  const ID = 'viread-root';
  const aberto = document.getElementById(ID);
  if (aberto) { aberto.fechar(); return; }

  const { idioma, blocos } = vireadExtrair();

  let cfg = { velocidade: 1, fonte: 20, tema: 'claro' };
  try {
    const salvo = await chrome.storage.local.get('viread');
    cfg = { ...cfg, ...(salvo.viread || {}) };
  } catch (e) { /* segue com o padrão */ }
  const salvarCfg = () => { try { chrome.storage.local.set({ viread: cfg }); } catch (e) {} };

  const host = document.createElement('div');
  host.id = ID;
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;';
  const sombra = host.attachShadow({ mode: 'open' });

  sombra.innerHTML = `
    <style>
      :host { all: initial; }
      .tela { position: fixed; inset: 0; display: flex; flex-direction: column;
              font-family: Georgia, 'Times New Roman', serif; }
      .tela.claro { background: #fdfdfb; color: #1c1c1c; --realce: #fff3b0; --barra: #ececea; }
      .tela.escuro { background: #16181d; color: #e8e8e8; --realce: #3b3a12; --barra: #23262d; }
      .barra { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 10px 16px;
               background: var(--barra); font: 14px system-ui, sans-serif; }
      .barra button, .barra select { font: inherit; padding: 6px 10px; border-radius: 6px;
               border: 1px solid #8884; background: inherit; color: inherit; cursor: pointer; }
      .barra button:focus-visible, .barra select:focus-visible, .bloco:focus-visible
               { outline: 3px solid #f5c211; outline-offset: 2px; }
      .barra .sp { flex: 1; }
      .texto { flex: 1; overflow-y: auto; padding: 24px 16px 80px; }
      .col { max-width: 42em; margin: 0 auto; line-height: 1.7; }
      .bloco { padding: 4px 8px; margin: 0 -8px 10px; border-radius: 4px; cursor: pointer; }
      .bloco.atual { background: var(--realce); }
      h1.bloco { font-size: 1.6em; line-height: 1.25; }
      h2.bloco { font-size: 1.35em; }
      h3.bloco, h4.bloco { font-size: 1.15em; }
      li.bloco { list-style: none; padding-left: 1.2em; position: relative; }
      li.bloco::before { content: '•'; position: absolute; left: 0.2em; }
      blockquote.bloco { border-left: 3px solid #8886; padding-left: 14px; font-style: italic; }
      .vazio { text-align: center; padding: 40px 0; font-family: system-ui, sans-serif; }
    </style>
    <div class="tela" role="dialog" aria-label="Leitor ViRead">
      <div class="barra">
        <button data-a="tocar" aria-label="Ler em voz alta">Ler</button>
        <button data-a="ant" aria-label="Bloco anterior">&larr;</button>
        <button data-a="prox" aria-label="Próximo bloco">&rarr;</button>
        <label>Velocidade
          <select data-a="vel">
            <option value="0.75">0,75x</option><option value="1">1x</option>
            <option value="1.25">1,25x</option><option value="1.5">1,5x</option>
            <option value="2">2x</option>
          </select>
        </label>
        <button data-a="menos" aria-label="Diminuir a letra">A-</button>
        <button data-a="mais" aria-label="Aumentar a letra">A+</button>
        <button data-a="tema">Tema</button>
        <span class="sp"></span>
        <button data-a="fechar">Fechar (Esc)</button>
      </div>
      <div class="texto"><div class="col" role="article"></div></div>
    </div>`;

  const tela = sombra.querySelector('.tela');
  const col = sombra.querySelector('.col');
  const texto = sombra.querySelector('.texto');
  const botaoTocar = sombra.querySelector('[data-a=tocar]');
  const selVel = sombra.querySelector('[data-a=vel]');

  const elementos = blocos.map((b, i) => {
    const el = document.createElement(b.tag);
    el.className = 'bloco';
    el.tabIndex = 0;
    el.textContent = b.texto;
    el.addEventListener('click', () => falar(i));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') falar(i); });
    col.appendChild(el);
    return el;
  });

  if (!blocos.length) {
    col.innerHTML = '<p class="vazio">Não achei texto para ler nesta página.</p>';
  }

  // --- voz ---
  let atual = -1;
  let falando = false;
  let ficha = 0; // invalida callbacks de falas antigas

  function marcar() {
    elementos.forEach((el, i) => el.classList.toggle('atual', i === atual));
    if (elementos[atual]) elementos[atual].scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  function atualizarBotao() {
    botaoTocar.textContent = falando ? 'Pausar' : 'Ler';
  }

  function falar(i) {
    if (i < 0 || i >= blocos.length) { pausar(); return; }
    speechSynthesis.cancel();
    const minha = ++ficha;
    atual = i;
    falando = true;
    marcar();
    atualizarBotao();
    const fala = new SpeechSynthesisUtterance(blocos[i].texto);
    fala.lang = idioma;
    fala.rate = cfg.velocidade;
    fala.onend = () => { if (minha === ficha) falar(i + 1); };
    fala.onerror = () => { if (minha === ficha) pausar(); };
    speechSynthesis.speak(fala);
  }

  function pausar() {
    ficha++;
    speechSynthesis.cancel();
    falando = false;
    atualizarBotao();
  }

  function alternar() {
    if (falando) pausar();
    else falar(atual < 0 ? 0 : atual);
  }

  // --- ajustes ---
  function aplicar() {
    tela.className = 'tela ' + cfg.tema;
    col.style.fontSize = cfg.fonte + 'px';
    selVel.value = String(cfg.velocidade);
  }

  function fechar() {
    pausar();
    document.removeEventListener('keydown', teclas, true);
    host.remove();
  }
  host.fechar = fechar;

  function teclas(e) {
    if (e.key === 'Escape') { e.preventDefault(); fechar(); }
    else if (e.key === ' ' && !e.composedPath().some((n) => n.tagName === 'SELECT' || n.tagName === 'BUTTON')) {
      e.preventDefault();
      alternar();
    }
  }

  sombra.addEventListener('click', (e) => {
    const acao = e.target.dataset && e.target.dataset.a;
    if (!acao) return;
    if (acao === 'tocar') alternar();
    else if (acao === 'ant') falar(Math.max(0, atual - 1));
    else if (acao === 'prox') falar(atual + 1);
    else if (acao === 'mais') { cfg.fonte = Math.min(40, cfg.fonte + 2); aplicar(); salvarCfg(); }
    else if (acao === 'menos') { cfg.fonte = Math.max(14, cfg.fonte - 2); aplicar(); salvarCfg(); }
    else if (acao === 'tema') { cfg.tema = cfg.tema === 'claro' ? 'escuro' : 'claro'; aplicar(); salvarCfg(); }
    else if (acao === 'fechar') fechar();
  });

  selVel.addEventListener('change', () => {
    cfg.velocidade = parseFloat(selVel.value);
    salvarCfg();
    if (falando) falar(atual); // recomeça o bloco com a nova velocidade
  });

  document.addEventListener('keydown', teclas, true);
  aplicar();
  document.body.appendChild(host);
  botaoTocar.focus();
})();
