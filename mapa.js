const porId = id => document.getElementById(id);
const filtro = porId('filtro-personagens');
const personagens = porId('personagens');
const alternarTodos = porId('alternar-todos');
const tempo = porId('tempo');
const lista = porId('lista');
const geral = porId('geral');
const reproduzir = porId('reproduzir');
const anterior = porId('anterior');
const proximo = porId('proximo');
const areaMapa = porId('mapa');
const balao = porId('balao');
const alca = porId('alca-relato');
const corpoRelato = porId('corpo-relato');
const mapa = L.map(areaMapa, {
  scrollWheelZoom: false,
  zoomSnap: .25,
});
mapa.attributionControl.setPrefix(false);
const linhas = L.layerGroup().addTo(mapa);
const setas = L.layerGroup().addTo(mapa);
const marcosMapa = L.layerGroup().addTo(mapa);
const gruposMapa = L.layerGroup().addTo(mapa);
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
const atlas = areaMapa.closest('.atlas');
const barra = tempo.closest('.linha-do-tempo');
const aviso = porId('aviso-mapa');
const fundo = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(mapa);

fundo.on('tileerror', () => { aviso.hidden = false; });
fundo.on('tileload', () => { aviso.hidden = true; });
new ResizeObserver(() => {
  atlas.style.setProperty('--altura-tempo', barra.offsetHeight + 'px');
  mapa.invalidateSize({ pan: false });
  if (panorama) enquadrarPanorama();
}).observe(atlas);
new ResizeObserver(() => {
  atlas.style.setProperty('--altura-tempo', barra.offsetHeight + 'px');
}).observe(barra);

let posicaoBalao;
let arrasto;

function posicionarBalao(x, y) {
  const margem = 8;
  const espacoLegenda = 80;
  const maxX = areaMapa.clientWidth - balao.offsetWidth - margem;
  const maxY = areaMapa.clientHeight - barra.offsetHeight - balao.offsetHeight - espacoLegenda;
  posicaoBalao = [
    Math.min(Math.max(margem, x), Math.max(margem, maxX)),
    Math.min(Math.max(margem, y), Math.max(margem, maxY)),
  ];
  balao.style.left = posicaoBalao[0] + 'px';
  balao.style.top = posicaoBalao[1] + 'px';
}

const ajustarPosicao = new ResizeObserver(() => {
  if (!balao.hidden && posicaoBalao) posicionarBalao(...posicaoBalao);
});
ajustarPosicao.observe(balao.parentElement);
ajustarPosicao.observe(balao);

alca.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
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
  const direcoes = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const direcao = direcoes[event.key];
  if (!direcao) return;
  event.preventDefault();
  posicionarBalao(balao.offsetLeft + direcao[0] * 20, balao.offsetTop + direcao[1] * 20);
});
function fecharRelato() {
  balao.hidden = true;
  lista.children[passo]?.firstElementChild.focus({ preventScroll: true });
}
porId('fechar-relato').addEventListener('click', fecharRelato);
balao.addEventListener('keydown', event => {
  if (event.key === 'Escape') fecharRelato();
});

const edicao = '../pdf/555713812-000-Une-Famille-de-Brigands.pdf';
const acervoLocal = location.protocol === 'file:';
porId('fonte-local').hidden = !acervoLocal;
let visiveis = eventos;
let passo = 0;
let instante = 0;
let panorama = true;
let quadro = 0;
let ultimoQuadro;
let ultimaCamera = 0;
let zoomDaEtapa;
const duracaoDoMarco = 1630;
let selecionados = new Set(Object.keys(pessoas));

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

function abrir(indice, focarRelato = false) {
  const evento = visiveis[indice];
  if (!evento) return;
  pausar();
  passo = indice;
  instante = evento.indice;
  panorama = false;
  balao.hidden = true;
  atualizar();
  mostrarInstante(performance.now());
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
}

function referencia(label, pagina) {
  if (!acervoLocal) return document.createTextNode(label);
  const link = elemento('a', label);
  link.href = edicao + '#page=' + pagina;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

function mostrarRelato(evento, focarRelato) {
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
  corpoRelato.replaceChildren(elemento('p', evento.relato), detalhes);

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
    corpoRelato.append(outros);
  }
  balao.hidden = false;
  corpoRelato.scrollTop = 0;
  if (posicaoBalao) posicionarBalao(...posicaoBalao);
  if (focarRelato) alca.focus({ preventScroll: true });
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
    camada.fracao = fracao;
    camada.cor = cor;
    camada.ativa = ativa;
    mudou = true;
    if (!fracao) {
      linhas.removeLayer(linha);
      continue;
    }

    const { estilo } = viagem;
    linha.setStyle({
      color: cor, weight: ativa ? 3.2 : 2.4,
      opacity: estilo === 'lacuna' ? .46 : estilo === 'inferido' ? .49 : ativa ? .92 : .69,
      dashArray: estilo === 'lacuna' ? '1 7' : estilo === 'inferido' ? '3 4' : null,
    });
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
function atualizarMarcos(evento) {
  const conjunto = panorama ? visiveis : visiveis.slice(0, passo + 1);
  const chave = (panorama ? 'inicio:' : 'marco:') + conjunto.map(marco => marco.indice).join(',');
  if (ultimoConjunto === chave) return;
  ultimoConjunto = chave;
  marcosMapa.clearLayers();

  const locais = new Map();
  for (const marco of conjunto) {
    if (!locais.has(marco.local)) locais.set(marco.local, []);
    locais.get(marco.local).push(marco);
  }
  for (const [id, marcosDoLocal] of locais) {
    const [nome, , , precisao] = lugares[id];
    const ativa = !panorama && evento?.local === id;
    const morte = marcosDoLocal.some(marco => marco.tipo === 'morte');
    const classe = ['marca', precisao && 'aprox', ativa && 'ativa', morte && 'morte'].filter(Boolean).join(' ');
    const marcador = L.marker(coordenadas(id), {
      title: nome,
      alt: nome,
      zIndexOffset: ativa ? 500 : 0,
      icon: L.divIcon({ className: classe, html: '<b></b>', iconSize: [22, 22] }),
    }).addTo(marcosMapa);
    marcador.bindTooltip(nome, { direction: 'top', offset: [0, -8] });

    const marco = ativa ? evento : (panorama ? marcosDoLocal[0] : marcosDoLocal.at(-1));
    marcador.on('click', () => abrir(visiveis.indexOf(marco), true));
  }
}

const marcadoresGrupo = new Map();
function atualizarGrupos(grupos) {
  const presentes = new Set();
  for (const { lider, nome, membros, latlng, lacuna } of grupos) {
    presentes.add(lider);
    const integrantes = membros.map(id => pessoas[id][0]).join(', ');
    const existente = marcadoresGrupo.get(lider);
    if (existente?.integrantes === integrantes && existente.lacuna === lacuna) {
      existente.marcador.setLatLng(latlng);
      continue;
    }
    if (existente) gruposMapa.removeLayer(existente.marcador);

    const simbolo = iconesGrupos[lider] ?? iconesGrupos.pessoa;
    const marcador = L.marker(latlng, {
      icon: L.divIcon({
        className: 'viajante' + (lacuna ? ' via-lacuna' : ''),
        html: '<span class="selo-personagem" style="--cor:' + corDoGrupo(lider) + '"><svg viewBox="0 0 24 24" aria-hidden="true">'
          + simbolo + '</svg></span><span class="rotulo-viajante">' + nome + '</span>',
        iconSize: [32, 32], iconAnchor: [16, 29],
      }),
      zIndexOffset: 800,
    }).addTo(gruposMapa);
    const descricao = [
      nome,
      membros.length > 1 && integrantes,
      lacuna && 'Itinerário em aberto',
    ].filter(Boolean).join(' · ');
    marcador.getElement().setAttribute('aria-label', descricao);
    marcador.bindTooltip(descricao, { direction: 'top', offset: [0, -30] });
    marcadoresGrupo.set(lider, { marcador, integrantes, lacuna });
  }
  for (const [lider, { marcador }] of marcadoresGrupo) {
    if (presentes.has(lider)) continue;
    gruposMapa.removeLayer(marcador);
    marcadoresGrupo.delete(lider);
  }
}

function limitesDaVista() {
  return { paddingTopLeft: [45, 52], paddingBottomRight: [45, barra.offsetHeight + 82] };
}

function enquadrar(pontos, maxZoom, animar = false) {
  mapa.fitBounds(pontos, { ...limitesDaVista(), maxZoom, animate: animar && !movimentoReduzido.matches, duration: .45 });
}

function enquadrarPanorama() {
  const pontos = camadasViagem.filter(camada => camada.fracao > 0).flatMap(camada => camada.viagem.latlngs);
  pontos.push(...visiveis.map(evento => coordenadas(evento.local)));
  enquadrar(pontos.length ? pontos : eventos.map(evento => coordenadas(evento.local)), 12);
}

function enquadrarMarco(evento) {
  const chegada = viagens.find(viagem => viagem.fim === evento.indice && [...viagem.membros].some(id => selecionados.has(id)));
  const pontos = [coordenadas(evento.local), ...(chegada?.latlngs ?? [])];
  enquadrar(pontos, 13, true);
}

function seguirGrupos(grupos, agora) {
  if (!grupos.length || agora - ultimaCamera < 50) return;
  ultimaCamera = agora;
  const pontos = grupos.map(grupo => grupo.latlng);
  if (movimentoReduzido.matches) {
    if (zoomDaEtapa?.passo !== passo) {
      enquadrar(pontos, 11.75);
      zoomDaEtapa = { passo };
    }
    return;
  }

  const { paddingTopLeft, paddingBottomRight } = limitesDaVista();
  const topo = L.point(paddingTopLeft);
  const base = L.point(paddingBottomRight);
  const limites = L.latLngBounds(pontos);
  const zoomIdeal = Math.max(5, Math.min(11.75, mapa.getBoundsZoom(limites, false, topo.add(base))));
  const zoomAtual = mapa.getZoom();
  const zoom = zoomIdeal < zoomAtual || zoomIdeal - zoomAtual >= 1 ? zoomIdeal : zoomAtual;
  const centro = mapa.project(limites.getCenter(), zoom).add(base.subtract(topo).divideBy(2));
  const origem = mapa.project(mapa.getCenter(), zoom);
  const posicao = origem.add(centro.subtract(origem).multiplyBy(.24));
  if (zoom !== zoomAtual || origem.distanceTo(posicao) >= 1) {
    mapa.setView(mapa.unproject(posicao, zoom), zoom, { animate: false });
  }
}

function enquadrarInstante() {
  const pontos = gruposEm(instante, selecionados).map(grupo => grupo.latlng);
  if (!pontos.length && visiveis[passo]) pontos.push(coordenadas(visiveis[passo].local));
  if (pontos.length) enquadrar(pontos, 11.75);
}

function atualizar() {
  const evento = visiveis[passo];
  porId('data-atual').textContent = evento?.data ?? 'Selecione personagens';
  const titulo = porId('titulo-atual');
  titulo.textContent = evento?.titulo ?? '';
  titulo.hidden = panorama || !evento;
  tempo.min = visiveis[0]?.indice ?? 0;
  tempo.max = visiveis.at(-1)?.indice ?? 0;
  tempo.value = instante;
  tempo.disabled = visiveis.length < 2;
  tempo.setAttribute('aria-valuetext', evento ? evento.data + ', ' + evento.titulo : 'Sem marcos');
  geral.setAttribute('aria-pressed', String(panorama));
  reproduzir.disabled = visiveis.length < 2;
  anterior.disabled = passo === 0;
  proximo.disabled = passo >= visiveis.length - 1;

  for (const [indice, item] of Array.from(lista.children).entries()) {
    const botao = item.firstElementChild;
    if (!panorama && indice === passo) botao.setAttribute('aria-current', 'step');
    else botao.removeAttribute('aria-current');
  }
  const atual = lista.children[passo];
  if (atual && (atual.offsetLeft < lista.scrollLeft || atual.offsetLeft + atual.offsetWidth > lista.scrollLeft + lista.clientWidth)) {
    lista.scrollLeft = atual.offsetLeft - (lista.clientWidth - atual.offsetWidth) / 2;
  }
  atualizarMarcos(evento);
}

function mostrarInstante(agora) {
  const indice = Math.max(0, visiveis.findLastIndex(evento => evento.indice <= instante));
  if (indice !== passo) {
    passo = indice;
    atualizar();
  } else tempo.value = instante;

  const posicao = movimentoReduzido.matches && quadro ? visiveis[passo].indice : instante;
  atualizarLinhas(posicao);
  const grupos = gruposEm(posicao, selecionados);
  atualizarGrupos(grupos);
  if (quadro) seguirGrupos(grupos, agora);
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
  const intervalo = Math.min(100, agora - (ultimoQuadro ?? agora));
  if (ultimoQuadro !== undefined && intervalo < 30) {
    quadro = requestAnimationFrame(avancar);
    return;
  }
  ultimoQuadro = agora;
  instante = Math.min(fim, instante + intervalo / duracaoDoMarco);
  mostrarInstante(agora);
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
  balao.hidden = true;
  porId('marco-atual').textContent = '';
  zoomDaEtapa = undefined;
  ultimaCamera = 0;
  reproduzir.classList.add('tocando');
  reproduzir.setAttribute('aria-label', 'Pausar');
  reproduzir.title = 'Pausar';
  atualizar();
  if (reiniciar) {
    atualizarLinhas(instante);
    enquadrar(gruposEm(instante, selecionados).map(grupo => grupo.latlng), 11);
  }
  quadro = requestAnimationFrame(avancar);
}

function voltarAoInicio() {
  pausar();
  panorama = true;
  passo = 0;
  instante = visiveis[0]?.indice ?? 0;
  balao.hidden = true;
  porId('marco-atual').textContent = '';
  atualizar();
  atualizarLinhas(instante);
  enquadrarPanorama();
  atualizarGrupos(gruposEm(instante, selecionados));
}

function atualizarFiltro() {
  const marcoAtual = visiveis[passo];
  const reabrir = !balao.hidden;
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
    abrir(passo);
  } else {
    balao.hidden = true;
    atualizar();
    mostrarInstante(performance.now());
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
  balao.hidden = true;
  if (saiuDoInicio) atualizar();
  const agora = performance.now();
  mostrarInstante(agora);
  if (saiuDoInicio || agora - ultimaCamera >= 80) {
    ultimaCamera = agora;
    enquadrarInstante();
  }
});
tempo.addEventListener('change', () => {
  const indice = visiveis.findIndex(evento => Math.abs(evento.indice - instante) < .07);
  if (indice >= 0) abrir(indice);
  else enquadrarInstante();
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

preencherLista();
voltarAoInicio();
