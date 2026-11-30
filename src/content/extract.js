// Pega o conteúdo principal da página e devolve uma lista de blocos
// (título, subtítulo, parágrafo, item de lista...) na ordem do documento.
// Heurística simples, feita pra páginas de texto. Não resolve tudo.

function vireadExtrair() {
  const SELETOR_BLOCOS = 'h1, h2, h3, h4, p, li, blockquote';
  const IGNORAR = 'nav, aside, footer, form, script, style, noscript, svg, iframe, button, select, ' +
    '[role=navigation], [role=banner], [role=complementary], [aria-hidden=true]';
  const RUIDO = /(^|[\s_-])(ad|ads|advert|banner|cookie|consent|popup|modal|newsletter|share|social|comments?|related|sidebar|promo)([\s_-]|$)/i;

  function escolherRaiz() {
    let melhor = null;
    let max = 0;
    for (const el of document.querySelectorAll('article, main, [role=main]')) {
      const n = el.innerText.length;
      if (n > max) { max = n; melhor = el; }
    }
    if (melhor && max > 500) return melhor;

    // sem article/main: pega o bloco com mais texto em parágrafos diretos
    let raiz = document.body;
    let pontos = 200;
    for (const el of document.querySelectorAll('div, section')) {
      let p = 0;
      for (const filho of el.children) {
        if (filho.tagName === 'P') p += filho.innerText.length;
      }
      if (p > pontos) { pontos = p; raiz = el; }
    }
    return raiz;
  }

  function descartar(el, raiz) {
    if (!el.getClientRects().length) return true;
    for (let n = el; n && n !== raiz; n = n.parentElement) {
      if (n.matches(IGNORAR)) return true;
      if (RUIDO.test(n.className || '') || RUIDO.test(n.id || '')) return true;
    }
    return false;
  }

  const raiz = escolherRaiz();
  const blocos = [];
  let ultimo = '';

  for (const el of raiz.querySelectorAll(SELETOR_BLOCOS)) {
    // blocos que só embrulham outros blocos são pulados; o conteúdo entra pelos filhos
    if (el.querySelector(SELETOR_BLOCOS)) continue;
    if (descartar(el, raiz)) continue;
    const texto = el.innerText.replace(/\s+/g, ' ').trim();
    if (!texto || texto === ultimo) continue;
    ultimo = texto;
    blocos.push({ tag: el.tagName.toLowerCase(), texto });
  }

  const titulo = document.title.trim();
  if (titulo && (!blocos.length || blocos[0].tag !== 'h1')) {
    blocos.unshift({ tag: 'h1', texto: titulo });
  }

  return {
    titulo,
    idioma: document.documentElement.lang || 'pt-BR',
    blocos
  };
}
