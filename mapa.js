const porId = id => document.getElementById(id);
const filtro = porId('filtro-personagens');
const personagens = porId('personagens');
const alternarTodos = porId('alternar-todos');
const tempo = porId('tempo');
const mesesTempo = porId('meses-tempo');
const capitulosTempo = porId('capitulos-tempo');
const lista = porId('lista');
const detalhesTempo = porId('detalhes-tempo');
const alternarLinhaDoTempo = porId('alternar-linha-do-tempo');
const controleVelocidade = porId('controle-velocidade');
const alternarVelocidade = porId('alternar-velocidade');
const painelVelocidade = porId('painel-velocidade');
const valorVelocidade = porId('valor-velocidade');
const faixaVelocidade = porId('faixa-velocidade');
const predefinicoesVelocidade = [...painelVelocidade.querySelectorAll('[data-velocidade]')];
const geral = porId('geral');
const reproduzir = porId('reproduzir');
const anterior = porId('anterior');
const proximo = porId('proximo');
const areaMapa = porId('mapa');
const balao = porId('balao');
const abrirRelato = porId('abrir-relato');
const recolherRelato = porId('recolher-relato');
const maisRelato = porId('mais-relato');
const alca = porId('alca-relato');
const corpoRelato = porId('corpo-relato');
const textoRelato = porId('texto-relato');
const extrasRelato = porId('extras-relato');
const mapa = L.map(areaMapa, {
  attributionControl: false,
  scrollWheelZoom: true,
  zoomSnap: .25,
  fadeAnimation: false,
});
const linhas = L.layerGroup().addTo(mapa);
const setas = L.layerGroup().addTo(mapa);
const marcosMapa = L.layerGroup().addTo(mapa);
const gruposMapa = L.layerGroup().addTo(mapa);
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
const telaCompacta = matchMedia('(max-width: 720px), (max-width: 950px) and (max-height: 510px) and (pointer: coarse)');
const atlas = areaMapa.closest('.atlas');
const barra = tempo.closest('.linha-do-tempo');
const aviso = porId('aviso-mapa');
const fundo = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
}).addTo(mapa);

fundo.on('load', () => {
  aviso.hidden = Boolean(fundo.getContainer().querySelector('.leaflet-tile-loaded'));
});
new ResizeObserver(() => {
  atlas.style.setProperty('--altura-tempo', barra.offsetHeight + 'px');
  mapa.invalidateSize({ pan: false });
  if (panorama) enquadrarPanorama();
  else if (quadro && instante >= chegadaANantes) enquadrarNantes(false);
}).observe(atlas);
new ResizeObserver(() => {
  atlas.style.setProperty('--altura-tempo', barra.offsetHeight + 'px');
}).observe(barra);

function exibirLinhaDoTempo(aberta) {
  detalhesTempo.hidden = !aberta;
  ajustarResumoDaBarra();
  const acao = aberta ? 'Recolher linha do tempo' : 'Mostrar linha do tempo';
  alternarLinhaDoTempo.setAttribute('aria-expanded', String(aberta));
  alternarLinhaDoTempo.setAttribute('aria-label', acao);
  alternarLinhaDoTempo.title = acao;
  controleVelocidade.classList.toggle('com-linha-do-tempo', aberta);
  exibirPainelVelocidade(false);
  if (aberta) {
    distribuirRotulosDaEscala();
    rolarAteMarco();
  }
}

let tempoAjustado = false;
alternarLinhaDoTempo.addEventListener('click', () => {
  tempoAjustado = true;
  exibirLinhaDoTempo(detalhesTempo.hidden);
  if (panorama) enquadrarPanorama();
  else if (quadro && instante >= chegadaANantes) enquadrarNantes(false);
});

const velocidadesRapidas = [1, 2, 4, 8];
const formatoVelocidade = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
let velocidade = 1;

function exibirPainelVelocidade(aberto) {
  painelVelocidade.hidden = !aberto;
  if (detalhesTempo.hidden) alternarVelocidade.removeAttribute('aria-expanded');
  else alternarVelocidade.setAttribute('aria-expanded', String(aberto));
  atualizarRotuloVelocidade();
}

function atualizarRotuloVelocidade() {
  const texto = formatoVelocidade.format(velocidade) + '×';
  porId('velocidade-atual').textContent = texto;
  const acao = detalhesTempo.hidden ? 'Alternar velocidade' : painelVelocidade.hidden
    ? 'Abrir controle de velocidade' : 'Recolher controle de velocidade';
  alternarVelocidade.setAttribute('aria-label', acao + ' · ' + texto);
  alternarVelocidade.title = acao + ' · ' + texto;
}

function definirVelocidade(valor, sincronizarFaixa = true) {
  if (Number.isFinite(valor)) velocidade = Math.round(Math.min(8, Math.max(.25, valor)) * 100) / 100;
  valorVelocidade.value = formatoVelocidade.format(velocidade);
  if (sincronizarFaixa) faixaVelocidade.value = Math.log2(velocidade);
  faixaVelocidade.setAttribute('aria-valuetext', valorVelocidade.value + '×');
  for (const botao of predefinicoesVelocidade) {
    botao.setAttribute('aria-pressed', String(Number(botao.dataset.velocidade) === velocidade));
  }
  atualizarRotuloVelocidade();
}

alternarVelocidade.addEventListener('click', () => {
  if (!detalhesTempo.hidden) {
    exibirPainelVelocidade(painelVelocidade.hidden);
    return;
  }
  definirVelocidade(velocidadesRapidas.find(valor => valor > velocidade) ?? velocidadesRapidas[0]);
});
faixaVelocidade.addEventListener('input', () => definirVelocidade(2 ** faixaVelocidade.valueAsNumber, false));
for (const botao of predefinicoesVelocidade) {
  botao.addEventListener('click', () => definirVelocidade(Number(botao.dataset.velocidade)));
}
function aplicarValorVelocidade() {
  const texto = valorVelocidade.value.trim().replace(/\s*[×x]$/i, '').replace(',', '.');
  definirVelocidade(texto ? Number(texto) : NaN);
}
valorVelocidade.addEventListener('focus', () => valorVelocidade.select());
valorVelocidade.addEventListener('change', aplicarValorVelocidade);
valorVelocidade.addEventListener('keydown', event => {
  if (event.key !== 'Enter') return;
  event.preventDefault();
  aplicarValorVelocidade();
  valorVelocidade.select();
});
controleVelocidade.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || painelVelocidade.hidden) return;
  definirVelocidade(velocidade);
  exibirPainelVelocidade(false);
  alternarVelocidade.focus({ preventScroll: true });
});

let posicaoBalao;
let arrasto;
let modoRelato = 'automatico';
let temRelato = false;

function exibirExtrasRelato(abertos) {
  maisRelato.setAttribute('aria-expanded', String(abertos));
  maisRelato.setAttribute('aria-label', (abertos ? 'Recolher' : 'Mostrar') + ' personagens, fontes e outros marcos');
  extrasRelato.hidden = telaCompacta.matches && !abertos;
  balao.classList.toggle('com-extras', telaCompacta.matches && abertos);
  for (const detalhe of extrasRelato.children) detalhe.open = telaCompacta.matches && abertos;
}

maisRelato.addEventListener('click', () => {
  const abrir = extrasRelato.hidden;
  exibirExtrasRelato(abrir);
  corpoRelato.scrollTop = abrir
    ? corpoRelato.scrollTop + extrasRelato.getBoundingClientRect().top - corpoRelato.getBoundingClientRect().top
    : 0;
  if (abrir && quadro && instante >= chegadaANantes) enquadrarNantes(false);
});

function sincronizarRelato() {
  const disponivel = temRelato && modoRelato !== 'fechado';
  const recolhido = modoRelato === 'recolhido' || (modoRelato === 'automatico' && telaCompacta.matches);
  balao.hidden = !disponivel || recolhido;
  abrirRelato.hidden = !disponivel || !recolhido;
  if (disponivel && !recolhido && !telaCompacta.matches && posicaoBalao) posicionarBalao(...posicaoBalao);
}

function ocultarRelato() {
  temRelato = false;
  exibirExtrasRelato(false);
  sincronizarRelato();
}

function ajustarTela() {
  if (!tempoAjustado) exibirLinhaDoTempo(!telaCompacta.matches);
  else ajustarResumoDaBarra();
  if (telaCompacta.matches) alca.removeAttribute('aria-describedby');
  else alca.setAttribute('aria-describedby', 'ajuda-relato');
  exibirExtrasRelato(false);
  sincronizarRelato();
}

telaCompacta.addEventListener('change', ajustarTela);

function posicionarBalao(x, y) {
  const margem = 8;
  const espacoLegenda = 80;
  const maxX = areaMapa.clientWidth - balao.offsetWidth - margem;
  const maxY = areaMapa.clientHeight - barra.offsetHeight - balao.offsetHeight - espacoLegenda;
  posicaoBalao = [
    Math.min(Math.max(margem, x), Math.max(margem, maxX)),
    Math.min(Math.max(margem, y), Math.max(margem, maxY)),
  ];
  balao.style.setProperty('--relato-x', posicaoBalao[0] + 'px');
  balao.style.setProperty('--relato-y', posicaoBalao[1] + 'px');
  balao.style.setProperty('--relato-direita', 'auto');
}

const ajustarPosicao = new ResizeObserver(() => {
  if (!telaCompacta.matches && !balao.hidden && posicaoBalao) posicionarBalao(...posicaoBalao);
});
ajustarPosicao.observe(balao.parentElement);
ajustarPosicao.observe(balao);
ajustarPosicao.observe(barra);

alca.addEventListener('pointerdown', event => {
  if (telaCompacta.matches || event.button !== 0 || !event.isPrimary) return;
  arrasto = {
    id: event.pointerId,
    x: event.clientX - balao.offsetLeft,
    y: event.clientY - balao.offsetTop,
  };
  alca.setPointerCapture(event.pointerId);
});
alca.addEventListener('pointermove', event => {
  if (arrasto?.id === event.pointerId) posicionarBalao(event.clientX - arrasto.x, event.clientY - arrasto.y);
});
alca.addEventListener('lostpointercapture', () => { arrasto = undefined; });
alca.addEventListener('keydown', event => {
  if (telaCompacta.matches) return;
  const direcoes = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const direcao = direcoes[event.key];
  if (!direcao) return;
  event.preventDefault();
  posicionarBalao(balao.offsetLeft + direcao[0] * 20, balao.offsetTop + direcao[1] * 20);
});
abrirRelato.addEventListener('click', () => {
  modoRelato = 'aberto';
  sincronizarRelato();
  alca.focus({ preventScroll: true });
  if (quadro && instante >= chegadaANantes) enquadrarNantes(false);
});
recolherRelato.addEventListener('click', () => {
  modoRelato = 'recolhido';
  sincronizarRelato();
  abrirRelato.focus({ preventScroll: true });
});
function fecharRelato() {
  modoRelato = 'fechado';
  ocultarRelato();
  const cartao = lista.offsetWidth && lista.children[passo]?.firstElementChild;
  (cartao || areaMapa).focus({ preventScroll: true });
}
porId('fechar-relato').addEventListener('click', fecharRelato);
balao.addEventListener('keydown', event => {
  if (event.key === 'Escape') fecharRelato();
});

const edicao = '../pdf/555713812-000-Une-Famille-de-Brigands.pdf';
const acervoLocal = location.protocol === 'file:';
const chegadaANantes = eventos.find(evento => evento.local === 'bouffay').indice;
const pontosNantes = ['chantenay', 'bouffay', 'entrepot', 'fosse', 'loire'].map(coordenadas);
porId('fonte-local').hidden = !acervoLocal;
let visiveis = eventos;
let passo = 0;
let instante = 0;
let panorama = true;
let quadro = 0;
let ultimoQuadro;
let ultimoPassoDaCamera;
let emZoom = false;
let arrastandoTempo = false;
const duracaoDoMarco = 6520;
let selecionados = new Set(Object.keys(pessoas));

mapa.on('zoomstart', () => { emZoom = true; });
mapa.on('zoomend', () => { emZoom = false; });

for (const id of selecionados) {
  const rotulo = elemento('label', '', 'opcao-personagem');
  const caixa = elemento('input');
  caixa.type = 'checkbox';
  caixa.value = id;
  caixa.checked = true;
  rotulo.append(caixa, nomeColorido(id));
  personagens.append(rotulo);
}
const caixas = Array.from(personagens.querySelectorAll('input'));

function elemento(tag, texto, classe) {
  const node = document.createElement(tag);
  if (texto) node.textContent = texto;
  if (classe) node.className = classe;
  return node;
}

function nomeColorido(id) {
  const [nome, cor] = pessoas[id];
  const rotulo = elemento('span', nome, 'nome-personagem');
  rotulo.style.color = cor;
  return rotulo;
}

function abrir(indice, focarRelato = false, solicitado = true) {
  const evento = visiveis[indice];
  if (!evento) return;
  pausar();
  passo = indice;
  instante = evento.indice;
  panorama = false;
  if (solicitado && modoRelato !== 'recolhido') modoRelato = 'aberto';
  atualizar();
  mostrarInstante();
  enquadrarMarco(evento);
  mostrarRelato(evento, focarRelato);
  porId('marco-atual').textContent = focarRelato ? '' : evento.data + ' · ' + evento.titulo + '. ' + evento.relato;
}

function preencherLista() {
  const itens = visiveis.map((evento, indice) => {
    const item = elemento('li');
    const botao = elemento('button');
    botao.type = 'button';
    botao.append(elemento('small', evento.data), elemento('span', evento.titulo));
    botao.addEventListener('click', () => abrir(indice));
    item.append(botao);
    return item;
  });
  lista.replaceChildren(...itens);
  lista.scrollLeft = 0;
  preencherEscala();
}

function preencherEscala() {
  const meses = new Map();
  for (const evento of visiveis) {
    const mes = evento.data.match(/\b[a-z]{3}\. \d{4}\b/)?.[0];
    if (mes && !meses.has(mes)) meses.set(mes, evento.indice);
  }

  const capitulosPorMarco = new Map();
  for (const cap of Object.keys(capitulos).map(Number)) {
    const evento = visiveis.find(evento => evento.caps[0] === cap)
      ?? visiveis.find(evento => evento.caps.includes(cap));
    if (!evento) continue;
    const caps = capitulosPorMarco.get(evento.indice) ?? [];
    caps.push(cap);
    capitulosPorMarco.set(evento.indice, caps);
  }

  const inicio = visiveis[0]?.indice ?? 0;
  const extensao = (visiveis.at(-1)?.indice ?? 0) - inicio;
  function marca([indice, rotulo]) {
    const item = elemento('span', '', 'marca-tempo');
    item.style.setProperty('--posicao', (extensao ? (indice - inicio) / extensao * 100 : 0) + '%');
    item.append(elemento('span', rotulo, 'rotulo-marca-tempo'));
    return item;
  }

  mesesTempo.replaceChildren(...Array.from(meses, ([mes, indice]) => marca([indice, mes])));
  const marcacoes = [...capitulosPorMarco].sort(([a], [b]) => a - b);
  const marcasCapitulos = marcacoes.map(([indice, caps]) => marca([indice, caps.join('·')]));
  marcasCapitulos[0]?.append(elemento('span', 'capítulo', 'tipo-marca-tempo'));
  capitulosTempo.replaceChildren(...marcasCapitulos);
  distribuirRotulosDaEscala();
}

function distribuirRotulos(regua) {
  const limites = [];
  for (const marca of regua.children) {
    const [rotulo, tipo] = marca.children;
    const largura = rotulo.offsetWidth;
    const larguraTotal = Math.max(largura, tipo?.offsetWidth ?? 0);
    const inicio = Math.max(0, Math.min(marca.offsetLeft - largura / 2, regua.clientWidth - larguraTotal));
    const livre = limites.findIndex(fim => fim + 3 <= inicio);
    const linha = livre < 0 ? limites.length : livre;
    marca.style.setProperty('--linha-rotulo', linha);
    marca.style.setProperty('--recuo-rotulo', (inicio - marca.offsetLeft) + 'px');
    limites[linha] = inicio + largura;
    if (tipo) limites[linha + 1] = inicio + tipo.offsetWidth;
  }
  return limites.length;
}

function distribuirRotulosDaEscala() {
  if (!mesesTempo.clientWidth) return;
  const escala = tempo.parentElement;
  escala.style.setProperty('--linhas-meses', distribuirRotulos(mesesTempo));
  escala.style.setProperty('--linhas-capitulos', distribuirRotulos(capitulosTempo));
}

new ResizeObserver(distribuirRotulosDaEscala).observe(mesesTempo);

function referencia(label, pagina) {
  if (!acervoLocal) return document.createTextNode(label);
  const link = elemento('a', label);
  link.href = edicao + '#page=' + pagina;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

function mostrarRelato(evento, focarRelato) {
  if (modoRelato === 'fechado') return;
  temRelato = true;
  const [local, , , precisao] = lugares[evento.local];
  const elenco = elemento('div', '', 'elenco');
  elenco.setAttribute('aria-label', 'Personagens neste marco');
  for (const id of evento.elenco) elenco.append(nomeColorido(id));

  const fontes = elemento('p', 'Edição de 1920 · ', 'referencias');
  evento.caps.forEach((cap, indice) => {
    if (indice > 0) fontes.append(' · ');
    fontes.append(referencia('Cap. ' + capitulos[cap][0], capitulos[cap][1]));
  });
  if (evento.local === 'luc' || evento.local === 'loire') {
    const paginas = evento.local === 'luc' ? [['p. 271', 275]] : [['p. 380', 382], ['p. 385', 387]];
    for (const [label, pagina] of paginas) fontes.append(' · ', referencia(label, pagina));
  }

  porId('meta-relato').textContent = [evento.data, local, evento.tipo].filter(Boolean).join(' · ');
  porId('titulo-relato').textContent = evento.titulo;
  const detalhes = elemento('details', '', 'detalhes-relato');
  detalhes.append(elemento('summary', 'Personagens e fontes'), elenco, fontes);
  if (precisao) detalhes.append(elemento('p', precisao, 'precisao'));
  textoRelato.textContent = evento.relato;
  extrasRelato.replaceChildren(detalhes);

  const outrosMarcos = visiveis.filter(marco => marco.local === evento.local && marco !== evento);
  if (outrosMarcos.length) {
    const outros = elemento('details', '', 'outros-marcos');
    outros.append(elemento('summary', 'Outros marcos neste local'));
    const itens = elemento('ul');
    for (const marco of outrosMarcos) {
      const item = elemento('li');
      const botao = elemento('button', marco.data + ' · ' + marco.titulo);
      botao.type = 'button';
      botao.addEventListener('click', () => abrir(visiveis.indexOf(marco), true));
      item.append(botao);
      itens.append(item);
    }
    outros.append(itens);
    extrasRelato.append(outros);
  }
  exibirExtrasRelato(maisRelato.getAttribute('aria-expanded') === 'true');
  sincronizarRelato();
  corpoRelato.scrollTop = 0;
  if (focarRelato) (balao.hidden ? abrirRelato : alca).focus({ preventScroll: true });
}

const iconesGrupos = {
  f: '<circle cx="12" cy="7" r="2.5"/><path d="M7 19v-2a5 5 0 0 1 10 0v2M5 8a2 2 0 1 0 0 4m14-4a2 2 0 1 1 0 4M2 18v-1a3 3 0 0 1 3-3m17 4v-1a3 3 0 0 0-3-3"/>',
  ga: '<circle cx="8" cy="8" r="2.5"/><circle cx="16" cy="8" r="2.5"/><path d="M3 19v-1a5 5 0 0 1 9-3m0 0a5 5 0 0 1 9 3v1m-9-4v4"/>',
  s: '<path d="M5 10c3-1 5-4 7-6 2 2 4 5 7 6-4 1-10 1-14 0Zm4 1v2a3 3 0 0 0 6 0v-2M5 21v-1a5 5 0 0 1 5-4l2 3 2-3a5 5 0 0 1 5 4v1"/>',
  q: '<path d="M8 11C5 5 9 4 12 4s7 1 4 7m-8 0c2 0 4-2 5-3 1 2 2 3 3 3a4 4 0 1 1-8 0Zm-3 9a6 6 0 0 1 4-3l3 3 3-3a6 6 0 0 1 4 3"/>',
  a: '<path d="M8 10V8a4 4 0 1 1 8 0v2m-8 0a4 4 0 0 0 8 0m-8 0 6-3m-9 13a6 6 0 0 1 4-4l7 4m3 0a6 6 0 0 0-4-4"/>',
  g: '<path d="M8 10a4 4 0 0 1 8 0v1a4 4 0 0 1-8 0Zm0 0c2 0 3-1 4-3 1 2 2 3 4 3m-8 1-2 4 2 1m8-5 2 4-2 1m-11 4a7 7 0 0 1 14 0"/>',
  pessoa: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
};

const camadasViagem = viagens.map(viagem => ({
  viagem, fracao: -1, cor: '', linha: L.polyline([], { interactive: false, smoothFactor: 0.5 }),
}));

let zoomSetas;
const setasVisiveis = new Map();
function desenharSetas() {
  const zoom = mapa.getZoom();
  if (!Number.isFinite(zoom)) return;
  if (zoom !== zoomSetas) {
    setas.clearLayers();
    setasVisiveis.clear();
    zoomSetas = zoom;
  }
  const escala = mapa.options.crs.scale(zoom) / mapa.options.crs.scale(0);
  const marcadas = new Set();
  for (const { viagem, fracao, cor } of camadasViagem) {
    if (fracao <= 0 || viagem.estilo === 'lacuna') continue;
    for (const [indice, origem] of viagem.rota.slice(0, -1).entries()) {
      const destino = viagem.rota[indice + 1];
      const inicio = viagem.distancias[indice * 24];
      const comprimento = viagem.distancias[(indice + 1) * 24] - inicio;
      const pixels = comprimento * escala;
      if (pixels < 38) continue;
      const total = Math.ceil(pixels / 140);
      for (let seta = 0; seta < total; seta++) {
        const distancia = inicio + comprimento * (seta + .57) / total;
        if (distancia > viagem.distancia * fracao) break;
        const chave = origem + '-' + destino + '-' + seta + '-' + cor;
        if (marcadas.has(chave)) continue;
        marcadas.add(chave);
        if (setasVisiveis.has(chave)) continue;

        const ponta = pontoNaViagem(viagem, distancia).ponto;
        const base = pontoNaViagem(viagem, distancia - 5 / escala).ponto;
        const delta = ponta.subtract(base);
        const lado = L.point(-delta.y, delta.x).multiplyBy(.72);
        const linha = L.polyline([base.add(lado), ponta, base.subtract(lado)].map(noMapa), {
          color: cor, weight: 1.4, opacity: viagem.estilo === 'inferido' ? .52 : .78, interactive: false,
        }).addTo(setas);
        setasVisiveis.set(chave, linha);
      }
    }
  }
  for (const [chave, linha] of setasVisiveis) {
    if (marcadas.has(chave)) continue;
    setas.removeLayer(linha);
    setasVisiveis.delete(chave);
  }
}

mapa.on('zoomend', desenharSetas);

function atualizarLinhas(posicao) {
  let mudou = false;
  for (const camada of camadasViagem) {
    const { viagem, linha } = camada;
    const membros = [...viagem.membros].filter(id => selecionados.has(id));
    const fracao = !membros.length ? 0 : panorama ? 1
      : Math.max(0, Math.min(1, (posicao - viagem.inicio) / (viagem.fim - viagem.inicio)));
    const cor = membros.length ? corDoGrupo(liderDoGrupo(membros)) : '';
    const ativa = !panorama && posicao < viagem.fim;
    if (camada.fracao === fracao && camada.cor === cor && camada.ativa === ativa) continue;
    const novoEstilo = !camada.fracao || camada.cor !== cor || camada.ativa !== ativa;
    camada.fracao = fracao;
    camada.cor = cor;
    camada.ativa = ativa;
    mudou = true;
    if (!fracao) {
      linhas.removeLayer(linha);
      continue;
    }

    if (novoEstilo) {
      const { estilo } = viagem;
      linha.setStyle({
        color: cor, weight: ativa ? 3.2 : 2.4,
        opacity: estilo === 'lacuna' ? .46 : estilo === 'inferido' ? .49 : ativa ? .92 : .69,
        dashArray: estilo === 'lacuna' ? '1 7' : estilo === 'inferido' ? '3 4' : null,
      });
    }
    if (fracao === 1) linha.setLatLngs(viagem.latlngs);
    else {
      const { ponto, indice } = pontoNaViagem(viagem, fracao * viagem.distancia);
      linha.setLatLngs([...viagem.latlngs.slice(0, indice), noMapa(ponto)]);
    }
    linhas.addLayer(linha);
  }
  if (mudou) desenharSetas();
}

let ultimoConjunto;
const marcadoresMarco = new Map();
function atualizarMarcos(evento) {
  const conjunto = panorama ? visiveis : visiveis.slice(0, passo + 1);
  const chave = (panorama ? 'inicio:' : 'marco:') + conjunto.map(marco => marco.indice).join(',');
  if (ultimoConjunto === chave) return;
  ultimoConjunto = chave;

  const locais = new Map();
  for (const marco of conjunto) {
    if (!locais.has(marco.local)) locais.set(marco.local, []);
    locais.get(marco.local).push(marco);
  }
  for (const [id, marcosDoLocal] of locais) {
    const [nome, , , precisao] = lugares[id];
    const ativa = !panorama && evento?.local === id;
    const morte = marcosDoLocal.some(marco => marco.tipo === 'morte');
    let existente = marcadoresMarco.get(id);
    if (!existente) {
      const classe = ['marca', precisao && 'aprox', ativa && 'ativa', morte && 'morte'].filter(Boolean).join(' ');
      const marcador = L.marker(coordenadas(id), {
        title: nome,
        alt: nome,
        icon: L.divIcon({ className: classe, html: '<b></b>', iconSize: [22, 22] }),
      }).addTo(marcosMapa);
      existente = { marcador };
      marcadoresMarco.set(id, existente);
      marcador.bindTooltip(nome, { direction: 'top', offset: [0, -8] });
      marcador.on('click', () => abrir(visiveis.indexOf(existente.evento), true));
    }
    existente.evento = ativa ? evento : (panorama ? marcosDoLocal[0] : marcosDoLocal.at(-1));
    const icone = existente.marcador.getElement();
    icone?.classList.toggle('ativa', ativa);
    icone?.classList.toggle('morte', morte);
    if (existente.ativa !== ativa) {
      existente.ativa = ativa;
      existente.marcador.setZIndexOffset(ativa ? 500 : 0);
    }
  }
  for (const [id, { marcador }] of marcadoresMarco) {
    if (locais.has(id)) continue;
    marcosMapa.removeLayer(marcador);
    marcadoresMarco.delete(id);
  }
}

const marcadoresGrupo = new Map();
function atualizarGrupos(grupos) {
  const presentes = new Set();
  for (const { lider, nome, membros, latlng, lacuna } of grupos) {
    presentes.add(lider);
    const integrantes = membros.map(id => pessoas[id][0]).join(', ');
    const existente = marcadoresGrupo.get(lider);
    const descricao = [
      nome,
      membros.length > 1 && integrantes,
      lacuna && 'Itinerário em aberto',
    ].filter(Boolean).join(' · ');
    if (existente) {
      const { marcador } = existente;
      if (!marcador.getLatLng().equals(latlng, 0)) marcador.setLatLng(latlng);
      if (existente.descricao !== descricao) {
        existente.descricao = descricao;
        marcador.setTooltipContent(descricao);
        marcador.getElement().setAttribute('aria-label', descricao);
        marcador.getElement().classList.toggle('via-lacuna', lacuna);
      }
      continue;
    }

    const simbolo = iconesGrupos[lider] ?? iconesGrupos.pessoa;
    const marcador = L.marker(latlng, {
      icon: L.divIcon({
        className: lacuna ? 'viajante via-lacuna' : 'viajante',
        html: '<span class="selo-personagem" style="--cor:' + corDoGrupo(lider) + '"><svg viewBox="0 0 24 24" aria-hidden="true">'
          + simbolo + '</svg></span><span class="rotulo-viajante">' + nome + '</span>',
        iconSize: [32, 32], iconAnchor: [16, 29],
      }),
      zIndexOffset: 800,
    }).addTo(gruposMapa);
    const icone = marcador.getElement();
    icone.dataset.lider = lider;
    icone.setAttribute('aria-label', descricao);
    marcador.bindTooltip(descricao, { direction: 'top', offset: [0, -30] });
    marcadoresGrupo.set(lider, { marcador, descricao });
  }
  for (const [lider, { marcador }] of marcadoresGrupo) {
    if (presentes.has(lider)) continue;
    gruposMapa.removeLayer(marcador);
    marcadoresGrupo.delete(lider);
  }
}

function limitesDaVista() {
  return { paddingTopLeft: [45, 52], paddingBottomRight: [45, barra.offsetHeight + (telaCompacta.matches ? 65 : 82)] };
}

function enquadrar(pontos, maxZoom, animar = false, limites = limitesDaVista()) {
  mapa.fitBounds(pontos, { ...limites, maxZoom, animate: animar && !movimentoReduzido.matches, duration: .45 });
}

function pontosPanorama() {
  const pontos = viagens
    .filter(viagem => [...viagem.membros].some(id => selecionados.has(id)))
    .flatMap(viagem => viagem.latlngs);
  pontos.push(...visiveis.map(evento => coordenadas(evento.local)));
  return pontos.length ? pontos : eventos.map(evento => coordenadas(evento.local));
}

function enquadrarPanorama() {
  enquadrar(pontosPanorama(), 12);
}

function enquadrarNantes(animar = true) {
  const limites = limitesDaVista();
  if (!telaCompacta.matches || areaMapa.clientWidth >= 600) {
    limites.paddingBottomRight[0] += balao.offsetWidth;
  } else if (!balao.hidden) {
    const alturaUtil = areaMapa.clientHeight - barra.offsetHeight;
    limites.paddingTopLeft[1] = Math.min(balao.offsetHeight + 8, Math.round(alturaUtil * .65));
  }
  enquadrar(pontosNantes, 14.25, animar, limites);
}

function prepararEscalaDoPercurso(animar) {
  const pontos = pontosPanorama();
  const { paddingTopLeft, paddingBottomRight } = limitesDaVista();
  const margem = L.point(paddingTopLeft).add(L.point(paddingBottomRight));
  const zoom = Math.min(12, mapa.getBoundsZoom(pontos, false, margem));
  if (mapa.getZoom() > zoom) enquadrar(pontos, zoom, animar);
}

function enquadrarMarco(evento) {
  const chegada = viagens.find(viagem => viagem.fim === evento.indice && [...viagem.membros].some(id => selecionados.has(id)));
  const pontos = [coordenadas(evento.local), ...(chegada?.latlngs ?? [])];
  enquadrar(pontos, 13, true);
}

function centralizar(pontos, proporcao = 1) {
  if (!pontos.length) return;
  const { paddingTopLeft, paddingBottomRight } = limitesDaVista();
  const recuo = L.point(paddingBottomRight).subtract(L.point(paddingTopLeft)).divideBy(2);
  const centro = mapa.latLngToContainerPoint(L.latLngBounds(pontos).getCenter()).add(recuo);
  const deslocamento = centro.subtract(mapa.getSize().divideBy(2)).multiplyBy(proporcao).round();
  if (deslocamento.x || deslocamento.y) mapa.panBy(deslocamento, { animate: false, noMoveStart: true });
}

function centralizarInstante(grupos) {
  const pontos = grupos.map(grupo => grupo.latlng);
  if (!pontos.length && visiveis[passo]) pontos.push(coordenadas(visiveis[passo].local));
  centralizar(pontos);
}

function ajustarResumoDaBarra() {
  const recolhidaNoDesktop = detalhesTempo.hidden && !telaCompacta.matches;
  barra.classList.toggle('barra-recolhida-desktop', recolhidaNoDesktop);
  porId('titulo-atual').hidden = !visiveis[passo] || (panorama && !recolhidaNoDesktop);
}

function atualizar() {
  const evento = visiveis[passo];
  const data = porId('data-atual');
  data.textContent = evento?.data ?? 'Selecione personagens';
  data.title = data.textContent;
  const titulo = porId('titulo-atual');
  titulo.textContent = evento?.titulo ?? '';
  titulo.title = titulo.textContent;
  ajustarResumoDaBarra();
  tempo.min = visiveis[0]?.indice ?? 0;
  tempo.max = visiveis.at(-1)?.indice ?? 0;
  tempo.value = instante;
  tempo.disabled = visiveis.length < 2;
  const caps = evento?.caps.map(cap => capitulos[cap][0]).join(', ');
  tempo.setAttribute('aria-valuetext', evento ? [evento.data, evento.titulo, 'Cap. ' + caps].join(' · ') : 'Sem marcos');
  geral.setAttribute('aria-pressed', String(panorama));
  reproduzir.disabled = visiveis.length < 2;
  anterior.disabled = passo === 0;
  proximo.disabled = passo >= visiveis.length - 1;

  for (const [indice, item] of Array.from(lista.children).entries()) {
    const botao = item.firstElementChild;
    if (!panorama && indice === passo) botao.setAttribute('aria-current', 'step');
    else botao.removeAttribute('aria-current');
  }
  rolarAteMarco();
  atualizarMarcos(evento);
}

function rolarAteMarco() {
  if (!lista.clientWidth) return;
  const atual = lista.children[passo];
  if (atual && (atual.offsetLeft < lista.scrollLeft || atual.offsetLeft + atual.offsetWidth > lista.scrollLeft + lista.clientWidth)) {
    lista.scrollLeft = atual.offsetLeft - (lista.clientWidth - atual.offsetWidth) / 2;
  }
}

function mostrarInstante(intervalo = 0, iniciando = false) {
  const indice = Math.max(0, visiveis.findLastIndex(evento => evento.indice <= instante));
  if (indice !== passo) {
    passo = indice;
    atualizar();
    if (quadro) mostrarRelato(visiveis[passo]);
  } else tempo.value = instante;

  const passoFixo = movimentoReduzido.matches && Boolean(quadro || iniciando);
  const posicao = passoFixo ? visiveis[passo].indice : instante;
  atualizarLinhas(posicao);
  const grupos = gruposEm(posicao, selecionados);
  atualizarGrupos(grupos);
  if (quadro && instante < chegadaANantes && (!passoFixo || ultimoPassoDaCamera !== passo)) {
    const proporcao = passoFixo ? 1 : 1 - Math.exp(-intervalo / 140);
    centralizar(grupos.map(grupo => grupo.latlng), proporcao);
    ultimoPassoDaCamera = passo;
  }
  return grupos;
}

function pausar() {
  cancelAnimationFrame(quadro);
  quadro = 0;
  ultimoQuadro = undefined;
  reproduzir.classList.remove('tocando');
  reproduzir.setAttribute('aria-label', 'Reproduzir');
  reproduzir.title = 'Reproduzir';
}

function avancar(agora) {
  const fim = visiveis.at(-1).indice;
  // Deixa o Leaflet concluir um zoom explícito antes de mexer nas camadas.
  if (emZoom) {
    ultimoQuadro = undefined;
    quadro = requestAnimationFrame(avancar);
    return;
  }
  const intervalo = Math.min(100, agora - (ultimoQuadro ?? agora));
  ultimoQuadro = agora;
  const instanteAnterior = instante;
  instante = Math.min(fim, instante + intervalo * velocidade / duracaoDoMarco);
  mostrarInstante(intervalo);
  if (instanteAnterior < chegadaANantes && instante >= chegadaANantes) enquadrarNantes();
  if (instante < fim) quadro = requestAnimationFrame(avancar);
  else pausar();
}

function iniciar() {
  const reiniciar = panorama || instante >= visiveis.at(-1).indice;
  if (reiniciar) {
    passo = 0;
    instante = visiveis[0].indice;
  }
  panorama = false;
  porId('marco-atual').textContent = '';
  ultimoPassoDaCamera = undefined;
  reproduzir.classList.add('tocando');
  reproduzir.setAttribute('aria-label', 'Pausar');
  reproduzir.title = 'Pausar';
  atualizar();
  mostrarInstante(0, true);
  mostrarRelato(visiveis[passo]);
  if (instante >= chegadaANantes) enquadrarNantes();
  else prepararEscalaDoPercurso(true);
  quadro = requestAnimationFrame(avancar);
}

function voltarAoInicio() {
  pausar();
  panorama = true;
  passo = 0;
  instante = visiveis[0]?.indice ?? 0;
  ocultarRelato();
  porId('marco-atual').textContent = '';
  atualizar();
  atualizarLinhas(instante);
  enquadrarPanorama();
  atualizarGrupos(gruposEm(instante, selecionados));
}

function atualizarFiltro() {
  const marcoAtual = visiveis[passo];
  const reabrir = temRelato;
  pausar();
  selecionados = new Set(caixas.filter(caixa => caixa.checked).map(caixa => caixa.value));
  const todos = selecionados.size === caixas.length;
  alternarTodos.textContent = todos ? 'Desmarcar todos' : 'Selecionar todos';
  porId('total-selecionados').textContent = todos ? '' : ' · ' + selecionados.size;
  const id = selecionados.size === 1 && selecionados.values().next().value;
  const perfil = porId('perfil');
  perfil.hidden = !id;
  perfil.textContent = id ? pessoas[id][2] : '';
  visiveis = todos ? eventos : eventos.filter(evento => [...evento.elenco].some(id => selecionados.has(id)));
  const primeiro = visiveis[0]?.indice ?? 0;
  const ultimo = visiveis.at(-1)?.indice ?? 0;
  instante = Math.max(primeiro, Math.min(instante, ultimo));
  passo = Math.max(0, visiveis.findLastIndex(evento => evento.indice <= instante));
  preencherLista();
  if (panorama || !visiveis.length) {
    voltarAoInicio();
  } else if (reabrir && visiveis.includes(marcoAtual)) {
    abrir(passo, false, false);
  } else {
    ocultarRelato();
    atualizar();
    mostrarInstante();
    enquadrarMarco(visiveis[passo]);
  }
}

personagens.addEventListener('change', atualizarFiltro);
alternarTodos.addEventListener('click', () => {
  const marcar = selecionados.size !== caixas.length;
  for (const caixa of caixas) caixa.checked = marcar;
  atualizarFiltro();
});
document.addEventListener('click', event => {
  if (filtro.open && !filtro.contains(event.target)) filtro.open = false;
  if (!painelVelocidade.hidden && !controleVelocidade.contains(event.target)) exibirPainelVelocidade(false);
});
filtro.addEventListener('keydown', event => {
  if (event.key === 'Escape' && filtro.open) {
    filtro.open = false;
    filtro.querySelector('summary').focus();
  }
});

tempo.addEventListener('input', () => {
  pausar();
  instante = Number(tempo.value);
  const saiuDoInicio = panorama;
  panorama = false;
  ocultarRelato();
  if (saiuDoInicio) atualizar();
  if (!arrastandoTempo) {
    prepararEscalaDoPercurso(false);
    arrastandoTempo = true;
  }
  centralizarInstante(mostrarInstante());
});
tempo.addEventListener('change', () => {
  arrastandoTempo = false;
  const indice = visiveis.findIndex(evento => Math.abs(evento.indice - instante) < .07);
  if (indice >= 0) abrir(indice);
});
tempo.addEventListener('keydown', event => {
  const destinos = {
    ArrowLeft: passo - 1, ArrowDown: passo - 1, ArrowRight: passo + 1, ArrowUp: passo + 1,
    Home: 0, End: visiveis.length - 1, PageDown: Math.max(0, passo - 5), PageUp: Math.min(passo + 5, visiveis.length - 1),
  };
  if (destinos[event.key] === undefined) return;
  event.preventDefault();
  abrir(destinos[event.key]);
});
anterior.addEventListener('click', () => abrir(passo - 1));
proximo.addEventListener('click', () => abrir(passo + 1));
geral.addEventListener('click', voltarAoInicio);
reproduzir.addEventListener('click', () => quadro ? pausar() : iniciar());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && quadro) pausar();
});
mapa.on('dragstart', pausar);

ajustarTela();
definirVelocidade(1);
preencherLista();
voltarAoInicio();
